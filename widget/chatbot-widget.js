/**
 * LLM Chatbot Widget - Embeddable Chat Interface
 * Version: 1.0.0
 * 
 * Usage:
 * <script>
 *   window.chatbotConfig = {
 *     apiKey: 'your-api-key',
 *     apiUrl: 'https://api.yourdomain.com',
 *     theme: { primaryColor: '#007bff' }
 *   };
 * </script>
 * <script src="chatbot-widget.js"></script>
 */

(function() {
  'use strict';
  
  // Default configuration
  const defaultConfig = {
    apiUrl: 'http://localhost:3000',
    apiKey: '',
    theme: {
      primaryColor: '#007bff',
      secondaryColor: '#6c757d',
      backgroundColor: '#ffffff',
      textColor: '#333333',
      position: 'bottom-right', // 'bottom-right', 'bottom-left'
      borderRadius: '12px',
      fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
    },
    ui: {
      title: 'Chat with us',
      subtitle: 'We typically reply instantly',
      placeholder: 'Type your message...',
      sendButtonText: 'Send',
      welcomeMessage: 'Hello! How can I help you today?'
    },
    behavior: {
      autoOpen: false,
      showOnLoad: true,
      persistSession: true,
      enableSounds: false
    }
  };
  
  class ChatbotWidget {
    constructor(config) {
      this.config = { ...defaultConfig, ...config };
      this.config.theme = { ...defaultConfig.theme, ...config.theme };
      this.config.ui = { ...defaultConfig.ui, ...config.ui };
      this.config.behavior = { ...defaultConfig.behavior, ...config.behavior };
      
      this.isOpen = false;
      this.sessionId = this.getOrCreateSession();
      this.messages = [];
      this.socket = null;
      
      this.init();
    }
    
    init() {
      this.injectStyles();
      this.createWidget();
      this.attachEventListeners();
      this.connectWebSocket();
      
      if (this.config.behavior.autoOpen) {
        setTimeout(() => this.open(), 1000);
      }
    }
    
    getOrCreateSession() {
      if (this.config.behavior.persistSession) {
        let sessionId = localStorage.getItem('chatbot_session_id');
        if (!sessionId) {
          sessionId = this.generateUUID();
          localStorage.setItem('chatbot_session_id', sessionId);
        }
        return sessionId;
      }
      return this.generateUUID();
    }
    
    generateUUID() {
      return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
        const r = Math.random() * 16 | 0;
        const v = c === 'x' ? r : (r & 0x3 | 0x8);
        return v.toString(16);
      });
    }
    
    injectStyles() {
      const style = document.createElement('style');
      style.textContent = `
        .chatbot-widget {
          position: fixed;
          ${this.config.theme.position === 'bottom-right' ? 'right: 20px;' : 'left: 20px;'}
          bottom: 20px;
          z-index: 999999;
          font-family: ${this.config.theme.fontFamily};
        }
        
        .chatbot-button {
          width: 60px;
          height: 60px;
          border-radius: 50%;
          background: ${this.config.theme.primaryColor};
          border: none;
          cursor: pointer;
          box-shadow: 0 4px 12px rgba(0,0,0,0.15);
          display: flex;
          align-items: center;
          justify-content: center;
          transition: transform 0.2s, box-shadow 0.2s;
        }
        
        .chatbot-button:hover {
          transform: scale(1.05);
          box-shadow: 0 6px 16px rgba(0,0,0,0.2);
        }
        
        .chatbot-button svg {
          width: 28px;
          height: 28px;
          fill: white;
        }
        
        .chatbot-window {
          position: absolute;
          bottom: 80px;
          ${this.config.theme.position === 'bottom-right' ? 'right: 0;' : 'left: 0;'}
          width: 380px;
          height: 600px;
          max-height: calc(100vh - 120px);
          background: ${this.config.theme.backgroundColor};
          border-radius: ${this.config.theme.borderRadius};
          box-shadow: 0 8px 32px rgba(0,0,0,0.12);
          display: none;
          flex-direction: column;
          overflow: hidden;
          animation: slideUp 0.3s ease-out;
        }
        
        @keyframes slideUp {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        
        .chatbot-window.open {
          display: flex;
        }
        
        .chatbot-header {
          background: ${this.config.theme.primaryColor};
          color: white;
          padding: 16px 20px;
          display: flex;
          justify-content: space-between;
          align-items: center;
        }
        
        .chatbot-header-info {
          flex: 1;
        }
        
        .chatbot-title {
          font-size: 18px;
          font-weight: 600;
          margin: 0 0 4px 0;
        }
        
        .chatbot-subtitle {
          font-size: 13px;
          opacity: 0.9;
          margin: 0;
        }
        
        .chatbot-close {
          background: transparent;
          border: none;
          color: white;
          cursor: pointer;
          padding: 4px;
          font-size: 24px;
          line-height: 1;
        }
        
        .chatbot-messages {
          flex: 1;
          overflow-y: auto;
          padding: 20px;
          display: flex;
          flex-direction: column;
          gap: 16px;
          background: #f8f9fa;
        }
        
        .chatbot-message {
          display: flex;
          gap: 8px;
          animation: fadeIn 0.3s ease-out;
        }
        
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        
        .chatbot-message.user {
          flex-direction: row-reverse;
        }
        
        .chatbot-message-avatar {
          width: 32px;
          height: 32px;
          border-radius: 50%;
          flex-shrink: 0;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 14px;
          font-weight: 600;
          color: white;
        }
        
        .chatbot-message.assistant .chatbot-message-avatar {
          background: ${this.config.theme.primaryColor};
        }
        
        .chatbot-message.user .chatbot-message-avatar {
          background: ${this.config.theme.secondaryColor};
        }
        
        .chatbot-message-content {
          max-width: 70%;
          padding: 12px 16px;
          border-radius: 12px;
          line-height: 1.5;
          font-size: 14px;
          word-wrap: break-word;
        }
        
        .chatbot-message.assistant .chatbot-message-content {
          background: white;
          color: ${this.config.theme.textColor};
          border-bottom-left-radius: 4px;
        }
        
        .chatbot-message.user .chatbot-message-content {
          background: ${this.config.theme.primaryColor};
          color: white;
          border-bottom-right-radius: 4px;
        }
        
        .chatbot-message-time {
          font-size: 11px;
          opacity: 0.6;
          margin-top: 4px;
        }
        
        .chatbot-typing {
          display: flex;
          gap: 4px;
          padding: 12px 16px;
          background: white;
          border-radius: 12px;
          width: fit-content;
        }
        
        .chatbot-typing span {
          width: 8px;
          height: 8px;
          border-radius: 50%;
          background: ${this.config.theme.secondaryColor};
          animation: bounce 1.4s infinite;
        }
        
        .chatbot-typing span:nth-child(2) {
          animation-delay: 0.2s;
        }
        
        .chatbot-typing span:nth-child(3) {
          animation-delay: 0.4s;
        }
        
        @keyframes bounce {
          0%, 60%, 100% { transform: translateY(0); }
          30% { transform: translateY(-10px); }
        }
        
        .chatbot-input-area {
          padding: 16px 20px;
          border-top: 1px solid #e0e0e0;
          background: white;
          display: flex;
          gap: 12px;
        }
        
        .chatbot-input {
          flex: 1;
          border: 1px solid #e0e0e0;
          border-radius: 24px;
          padding: 12px 16px;
          font-size: 14px;
          font-family: inherit;
          outline: none;
          resize: none;
          max-height: 100px;
        }
        
        .chatbot-input:focus {
          border-color: ${this.config.theme.primaryColor};
        }
        
        .chatbot-send {
          width: 40px;
          height: 40px;
          border-radius: 50%;
          background: ${this.config.theme.primaryColor};
          border: none;
          color: white;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: transform 0.2s;
        }
        
        .chatbot-send:hover:not(:disabled) {
          transform: scale(1.05);
        }
        
        .chatbot-send:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }
        
        .chatbot-send svg {
          width: 20px;
          height: 20px;
          fill: white;
        }
        
        @media (max-width: 480px) {
          .chatbot-window {
            width: calc(100vw - 40px);
            height: calc(100vh - 100px);
            bottom: 80px;
            right: 20px !important;
            left: 20px !important;
          }
        }
      `;
      document.head.appendChild(style);
    }
    
    createWidget() {
      const widget = document.createElement('div');
      widget.className = 'chatbot-widget';
      widget.innerHTML = `
        <button class="chatbot-button" id="chatbot-toggle">
          <svg viewBox="0 0 24 24">
            <path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm0 14H6l-2 2V4h16v12z"/>
          </svg>
        </button>
        
        <div class="chatbot-window" id="chatbot-window">
          <div class="chatbot-header">
            <div class="chatbot-header-info">
              <h3 class="chatbot-title">${this.config.ui.title}</h3>
              <p class="chatbot-subtitle">${this.config.ui.subtitle}</p>
            </div>
            <button class="chatbot-close" id="chatbot-close">&times;</button>
          </div>
          
          <div class="chatbot-messages" id="chatbot-messages"></div>
          
          <div class="chatbot-input-area">
            <textarea 
              class="chatbot-input" 
              id="chatbot-input" 
              placeholder="${this.config.ui.placeholder}"
              rows="1"
            ></textarea>
            <button class="chatbot-send" id="chatbot-send">
              <svg viewBox="0 0 24 24">
                <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"/>
              </svg>
            </button>
          </div>
        </div>
      `;
      
      document.body.appendChild(widget);
      
      this.elements = {
        toggle: document.getElementById('chatbot-toggle'),
        window: document.getElementById('chatbot-window'),
        close: document.getElementById('chatbot-close'),
        messages: document.getElementById('chatbot-messages'),
        input: document.getElementById('chatbot-input'),
        send: document.getElementById('chatbot-send')
      };
      
      // Show welcome message
      if (this.config.ui.welcomeMessage) {
        this.addMessage('assistant', this.config.ui.welcomeMessage);
      }
    }
    
    attachEventListeners() {
      this.elements.toggle.addEventListener('click', () => this.toggle());
      this.elements.close.addEventListener('click', () => this.close());
      this.elements.send.addEventListener('click', () => this.sendMessage());
      
      this.elements.input.addEventListener('keypress', (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
          e.preventDefault();
          this.sendMessage();
        }
      });
      
      // Auto-resize textarea
      this.elements.input.addEventListener('input', (e) => {
        e.target.style.height = 'auto';
        e.target.style.height = e.target.scrollHeight + 'px';
      });
    }
    
    toggle() {
      this.isOpen ? this.close() : this.open();
    }
    
    open() {
      this.isOpen = true;
      this.elements.window.classList.add('open');
      this.elements.input.focus();
      this.scrollToBottom();
    }
    
    close() {
      this.isOpen = false;
      this.elements.window.classList.remove('open');
    }
    
    async sendMessage() {
      const message = this.elements.input.value.trim();
      if (!message) return;
      
      // Add user message to UI
      this.addMessage('user', message);
      this.elements.input.value = '';
      this.elements.input.style.height = 'auto';
      
      // Disable send button
      this.elements.send.disabled = true;
      
      // Show typing indicator
      this.showTyping();
      
      try {
        const response = await fetch(`${this.config.apiUrl}/api/chat/message`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${this.config.apiKey}`
          },
          body: JSON.stringify({
            sessionId: this.sessionId,
            message: message,
            context: {
              page: window.location.href,
              referrer: document.referrer
            }
          })
        });
        
        if (!response.ok) {
          throw new Error('Failed to send message');
        }
        
        const data = await response.json();
        
        // Remove typing indicator
        this.hideTyping();
        
        // Add assistant message
        this.addMessage('assistant', data.message.content, data.message.sources);
        
      } catch (error) {
        console.error('Error sending message:', error);
        this.hideTyping();
        this.addMessage('assistant', 'Sorry, I encountered an error. Please try again.');
      } finally {
        this.elements.send.disabled = false;
      }
    }
    
    addMessage(role, content, sources = []) {
      const messageDiv = document.createElement('div');
      messageDiv.className = `chatbot-message ${role}`;
      
      const avatar = role === 'assistant' ? '🤖' : '👤';
      const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      
      let sourcesHTML = '';
      if (sources && sources.length > 0) {
        sourcesHTML = `<div style="margin-top: 8px; font-size: 12px; opacity: 0.8;">
          <strong>Sources:</strong> ${sources.map(s => s.title).join(', ')}
        </div>`;
      }
      
      messageDiv.innerHTML = `
        <div class="chatbot-message-avatar">${avatar}</div>
        <div>
          <div class="chatbot-message-content">${this.escapeHtml(content)}${sourcesHTML}</div>
          <div class="chatbot-message-time">${time}</div>
        </div>
      `;
      
      this.elements.messages.appendChild(messageDiv);
      this.scrollToBottom();
      
      this.messages.push({ role, content, timestamp: new Date() });
    }
    
    showTyping() {
      const typing = document.createElement('div');
      typing.id = 'chatbot-typing-indicator';
      typing.className = 'chatbot-message assistant';
      typing.innerHTML = `
        <div class="chatbot-message-avatar">🤖</div>
        <div class="chatbot-typing">
          <span></span>
          <span></span>
          <span></span>
        </div>
      `;
      this.elements.messages.appendChild(typing);
      this.scrollToBottom();
    }
    
    hideTyping() {
      const typing = document.getElementById('chatbot-typing-indicator');
      if (typing) {
        typing.remove();
      }
    }
    
    scrollToBottom() {
      setTimeout(() => {
        this.elements.messages.scrollTop = this.elements.messages.scrollHeight;
      }, 100);
    }
    
    escapeHtml(text) {
      const div = document.createElement('div');
      div.textContent = text;
      return div.innerHTML;
    }
    
    connectWebSocket() {
      // WebSocket connection for real-time updates
      try {
        const wsUrl = this.config.apiUrl.replace('http', 'ws');
        this.socket = new WebSocket(wsUrl);
        
        this.socket.onopen = () => {
          console.log('WebSocket connected');
          this.socket.send(JSON.stringify({ type: 'join', sessionId: this.sessionId }));
        };
        
        this.socket.onmessage = (event) => {
          const data = JSON.parse(event.data);
          if (data.type === 'message') {
            this.hideTyping();
            this.addMessage('assistant', data.content);
          }
        };
        
        this.socket.onerror = (error) => {
          console.error('WebSocket error:', error);
        };
      } catch (error) {
        console.log('WebSocket not available, using HTTP polling');
      }
    }
  }
  
  // Initialize widget when DOM is ready
  function initChatbot() {
    const config = window.chatbotConfig || {};
    window.chatbot = new ChatbotWidget(config);
  }
  
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initChatbot);
  } else {
    initChatbot();
  }
})();
