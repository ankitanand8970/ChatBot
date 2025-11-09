const { OpenAI } = require('openai');
const logger = require('../utils/logger');
const db = require('../database/connection');

class LLMService {
  constructor() {
    this.openai = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY
    });
    this.model = process.env.OPENAI_MODEL || 'gpt-3.5-turbo';
    this.maxTokens = parseInt(process.env.OPENAI_MAX_TOKENS) || 2000;
    this.temperature = parseFloat(process.env.OPENAI_TEMPERATURE) || 0.7;
  }
  
  /**
   * Get system prompt from configuration
   */
  async getSystemPrompt() {
    try {
      const config = await db.query(
        "SELECT value FROM chatbot_config WHERE key = 'system_prompt' AND is_active = true"
      );
      
      if (config.rows.length > 0) {
        return JSON.parse(config.rows[0].value);
      }
      
      return "You are a helpful AI assistant. Provide accurate and concise responses.";
    } catch (error) {
      logger.error('Error getting system prompt:', error);
      return "You are a helpful AI assistant.";
    }
  }
  
  /**
   * Generate a response using OpenAI
   */
  async generateResponse({ message, history = [], context = [] }) {
    try {
      const systemPrompt = await this.getSystemPrompt();
      
      // Build context from RAG documents
      let contextText = '';
      if (context.length > 0) {
        contextText = '\n\nRelevant information from knowledge base:\n';
        context.forEach((doc, idx) => {
          contextText += `\n[${idx + 1}] ${doc.title}\n${doc.content}\n`;
        });
        contextText += '\nPlease use this information to answer the user\'s question. Cite sources when applicable.';
      }
      
      // Build messages array
      const messages = [
        { role: 'system', content: systemPrompt + contextText }
      ];
      
      // Add conversation history (last 10 messages)
      const recentHistory = history.slice(-10);
      recentHistory.forEach(msg => {
        messages.push({
          role: msg.role,
          content: msg.content
        });
      });
      
      // Add current message if not already in history
      if (!recentHistory.length || recentHistory[recentHistory.length - 1].content !== message) {
        messages.push({
          role: 'user',
          content: message
        });
      }
      
      // Call OpenAI API
      logger.info('Calling OpenAI API', { model: this.model, messageCount: messages.length });
      
      const completion = await this.openai.chat.completions.create({
        model: this.model,
        messages: messages,
        max_tokens: this.maxTokens,
        temperature: this.temperature,
        top_p: 1,
        frequency_penalty: 0,
        presence_penalty: 0
      });
      
      const response = completion.choices[0].message.content;
      const tokensUsed = completion.usage.total_tokens;
      
      logger.info('OpenAI API response received', { 
        tokensUsed, 
        model: completion.model 
      });
      
      // Extract sources if referenced
      const sources = context.map((doc, idx) => ({
        id: doc.id,
        title: doc.title,
        source: doc.source,
        relevance: doc.relevance || 0,
        reference: `[${idx + 1}]`
      }));
      
      return {
        content: response,
        model: completion.model,
        tokensUsed,
        sources
      };
      
    } catch (error) {
      logger.error('Error in generateResponse:', error);
      
      // Handle rate limits
      if (error.status === 429) {
        throw new Error('API rate limit exceeded. Please try again later.');
      }
      
      // Handle invalid API key
      if (error.status === 401) {
        throw new Error('Invalid API key configuration.');
      }
      
      throw new Error('Failed to generate response. Please try again.');
    }
  }
  
  /**
   * Stream response using OpenAI streaming
   */
  async streamResponse({ message, conversationId, onChunk, onComplete }) {
    try {
      const systemPrompt = await this.getSystemPrompt();
      const history = await db.query(
        `SELECT role, content FROM messages 
         WHERE conversation_id = $1 
         ORDER BY created_at ASC 
         LIMIT 20`,
        [conversationId]
      );
      
      const messages = [
        { role: 'system', content: systemPrompt }
      ];
      
      history.rows.forEach(msg => {
        messages.push({
          role: msg.role,
          content: msg.content
        });
      });
      
      messages.push({
        role: 'user',
        content: message
      });
      
      const stream = await this.openai.chat.completions.create({
        model: this.model,
        messages: messages,
        max_tokens: this.maxTokens,
        temperature: this.temperature,
        stream: true
      });
      
      let fullResponse = '';
      
      for await (const chunk of stream) {
        const content = chunk.choices[0]?.delta?.content || '';
        if (content) {
          fullResponse += content;
          onChunk(content);
        }
      }
      
      // Save to database
      await db.query(
        `INSERT INTO messages (conversation_id, role, content, model, created_at)
         VALUES ($1, 'assistant', $2, $3, NOW())`,
        [conversationId, fullResponse, this.model]
      );
      
      onComplete(fullResponse);
      
    } catch (error) {
      logger.error('Error in streamResponse:', error);
      throw error;
    }
  }
  
  /**
   * Generate embeddings for text
   */
  async generateEmbedding(text) {
    try {
      const response = await this.openai.embeddings.create({
        model: process.env.OPENAI_EMBEDDING_MODEL || 'text-embedding-ada-002',
        input: text
      });
      
      return response.data[0].embedding;
    } catch (error) {
      logger.error('Error generating embedding:', error);
      throw error;
    }
  }
  
  /**
   * Moderate content for safety
   */
  async moderateContent(text) {
    try {
      const moderation = await this.openai.moderations.create({
        input: text
      });
      
      const result = moderation.results[0];
      
      return {
        flagged: result.flagged,
        categories: result.categories,
        scores: result.category_scores
      };
    } catch (error) {
      logger.error('Error moderating content:', error);
      return { flagged: false };
    }
  }
}

module.exports = new LLMService();
