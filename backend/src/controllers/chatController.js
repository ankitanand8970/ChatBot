const { v4: uuidv4 } = require('uuid');
const db = require('../database/connection');
const llmService = require('../services/llm');
const ragService = require('../services/rag');
const analyticsService = require('../services/analytics');
const logger = require('../utils/logger');

class ChatController {
  /**
   * Send a message and get AI response
   */
  async sendMessage(req, res, next) {
    try {
      const { sessionId, message, context = {} } = req.body;
      const io = req.app.get('io');
      
      // Track analytics
      await analyticsService.track('message_sent', {
        sessionId,
        userAgent: req.headers['user-agent'],
        ip: req.ip
      });
      
      // Get or create conversation
      let conversation = await db.query(
        'SELECT * FROM conversations WHERE session_id = $1',
        [sessionId]
      );
      
      let conversationId;
      if (conversation.rows.length === 0) {
        const newConv = await db.query(
          `INSERT INTO conversations (session_id, source_page, user_agent, ip_address, context)
           VALUES ($1, $2, $3, $4, $5) RETURNING id`,
          [sessionId, context.page, req.headers['user-agent'], req.ip, JSON.stringify(context)]
        );
        conversationId = newConv.rows[0].id;
      } else {
        conversationId = conversation.rows[0].id;
      }
      
      // Save user message
      const userMessage = await db.query(
        `INSERT INTO messages (conversation_id, role, content, created_at)
         VALUES ($1, 'user', $2, NOW()) RETURNING *`,
        [conversationId, message]
      );
      
      // Emit typing indicator via WebSocket
      io.to(sessionId).emit('typing', true);
      
      // Get conversation history
      const history = await db.query(
        `SELECT role, content FROM messages 
         WHERE conversation_id = $1 
         ORDER BY created_at ASC 
         LIMIT 20`,
        [conversationId]
      );
      
      // Perform RAG if enabled
      let context_documents = [];
      if (process.env.RAG_ENABLED === 'true') {
        context_documents = await ragService.retrieveRelevantDocs(message);
      }
      
      // Generate AI response
      const startTime = Date.now();
      const aiResponse = await llmService.generateResponse({
        message,
        history: history.rows,
        context: context_documents
      });
      const responseTime = Date.now() - startTime;
      
      // Save assistant message
      const assistantMessage = await db.query(
        `INSERT INTO messages (conversation_id, role, content, model, tokens_used, response_time_ms, metadata, created_at)
         VALUES ($1, 'assistant', $2, $3, $4, $5, $6, NOW()) RETURNING *`,
        [
          conversationId,
          aiResponse.content,
          aiResponse.model,
          aiResponse.tokensUsed,
          responseTime,
          JSON.stringify({ sources: aiResponse.sources || [] })
        ]
      );
      
      // Emit response via WebSocket
      io.to(sessionId).emit('typing', false);
      io.to(sessionId).emit('message', {
        id: assistantMessage.rows[0].id,
        role: 'assistant',
        content: aiResponse.content,
        timestamp: assistantMessage.rows[0].created_at
      });
      
      // Track response analytics
      await analyticsService.track('message_received', {
        conversationId,
        responseTime,
        tokensUsed: aiResponse.tokensUsed
      });
      
      res.json({
        conversationId,
        message: {
          id: assistantMessage.rows[0].id,
          content: aiResponse.content,
          role: 'assistant',
          timestamp: assistantMessage.rows[0].created_at,
          sources: aiResponse.sources || []
        }
      });
      
    } catch (error) {
      logger.error('Error in sendMessage:', error);
      next(error);
    }
  }
  
  /**
   * Get conversation history
   */
  async getHistory(req, res, next) {
    try {
      const { sessionId } = req.params;
      const { limit = 100 } = req.query;
      
      const conversation = await db.query(
        'SELECT id FROM conversations WHERE session_id = $1',
        [sessionId]
      );
      
      if (conversation.rows.length === 0) {
        return res.json({ messages: [] });
      }
      
      const messages = await db.query(
        `SELECT id, role, content, created_at, metadata, feedback
         FROM messages
         WHERE conversation_id = $1
         ORDER BY created_at ASC
         LIMIT $2`,
        [conversation.rows[0].id, parseInt(limit)]
      );
      
      res.json({
        conversationId: conversation.rows[0].id,
        sessionId,
        messages: messages.rows
      });
      
    } catch (error) {
      logger.error('Error in getHistory:', error);
      next(error);
    }
  }
  
  /**
   * Submit feedback on a message
   */
  async submitFeedback(req, res, next) {
    try {
      const { messageId, feedback, comment = '' } = req.body;
      
      await db.query(
        `UPDATE messages 
         SET feedback = $1, feedback_comment = $2, feedback_timestamp = NOW()
         WHERE id = $3`,
        [feedback, comment, messageId]
      );
      
      await analyticsService.track('feedback_given', {
        messageId,
        feedback
      });
      
      res.json({ success: true, message: 'Feedback submitted' });
      
    } catch (error) {
      logger.error('Error in submitFeedback:', error);
      next(error);
    }
  }
  
  /**
   * Create a new chat session
   */
  async createSession(req, res, next) {
    try {
      const sessionId = uuidv4();
      const { userId, page, context = {} } = req.body;
      
      const conversation = await db.query(
        `INSERT INTO conversations (session_id, user_id, source_page, user_agent, ip_address, context)
         VALUES ($1, $2, $3, $4, $5, $6) RETURNING id, session_id`,
        [sessionId, userId, page, req.headers['user-agent'], req.ip, JSON.stringify(context)]
      );
      
      await analyticsService.track('chat_started', {
        sessionId,
        page
      });
      
      res.json({
        sessionId: conversation.rows[0].session_id,
        conversationId: conversation.rows[0].id
      });
      
    } catch (error) {
      logger.error('Error in createSession:', error);
      next(error);
    }
  }
  
  /**
   * Close a chat session
   */
  async closeSession(req, res, next) {
    try {
      const { sessionId } = req.params;
      
      await db.query(
        `UPDATE conversations 
         SET status = 'closed', updated_at = NOW()
         WHERE session_id = $1`,
        [sessionId]
      );
      
      await analyticsService.track('chat_closed', { sessionId });
      
      res.json({ success: true, message: 'Session closed' });
      
    } catch (error) {
      logger.error('Error in closeSession:', error);
      next(error);
    }
  }
  
  /**
   * Stream chat responses using Server-Sent Events
   */
  async streamMessage(req, res, next) {
    try {
      const { sessionId, message } = req.body;
      
      res.setHeader('Content-Type', 'text/event-stream');
      res.setHeader('Cache-Control', 'no-cache');
      res.setHeader('Connection', 'keep-alive');
      
      // Get conversation
      let conversation = await db.query(
        'SELECT id FROM conversations WHERE session_id = $1',
        [sessionId]
      );
      
      const conversationId = conversation.rows[0]?.id;
      
      // Stream response
      await llmService.streamResponse({
        message,
        conversationId,
        onChunk: (chunk) => {
          res.write(`data: ${JSON.stringify({ chunk })}\n\n`);
        },
        onComplete: (fullResponse) => {
          res.write(`data: ${JSON.stringify({ done: true, fullResponse })}\n\n`);
          res.end();
        }
      });
      
    } catch (error) {
      logger.error('Error in streamMessage:', error);
      res.write(`data: ${JSON.stringify({ error: error.message })}\n\n`);
      res.end();
    }
  }
}

module.exports = new ChatController();
