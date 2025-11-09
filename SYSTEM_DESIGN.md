# LLM Chatbot System Design - Complete Architecture

## 🎯 System Overview

A production-ready LLM chatbot system that can be embedded in any webpage, interact with your existing database, and provide intelligent responses using Large Language Models.

---

## 🏗️ System Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                         CLIENT LAYER                             │
├─────────────────────────────────────────────────────────────────┤
│                                                                   │
│  ┌──────────────────┐         ┌──────────────────┐             │
│  │  Any Website     │         │  Admin Dashboard │             │
│  │  (Embedded)      │         │  (React/Vue)     │             │
│  └────────┬─────────┘         └────────┬─────────┘             │
│           │                             │                        │
│           └──────────┬──────────────────┘                        │
│                      │                                           │
│              ┌───────▼────────┐                                  │
│              │  Chatbot Widget │                                 │
│              │  (JavaScript)   │                                 │
│              └───────┬─────────┘                                 │
└──────────────────────┼───────────────────────────────────────────┘
                       │ HTTPS/WSS
┌──────────────────────▼───────────────────────────────────────────┐
│                      API GATEWAY / LOAD BALANCER                  │
└──────────────────────┬───────────────────────────────────────────┘
                       │
┌──────────────────────▼───────────────────────────────────────────┐
│                      APPLICATION LAYER                            │
├─────────────────────────────────────────────────────────────────┤
│                                                                   │
│  ┌────────────────────────────────────────────────────────┐     │
│  │          Backend API Server (Node.js/Express)          │     │
│  │                                                         │     │
│  │  ┌─────────────┐  ┌──────────────┐  ┌──────────────┐ │     │
│  │  │   Chat      │  │   Database   │  │    Admin     │ │     │
│  │  │   Service   │  │   Query      │  │    Service   │ │     │
│  │  │             │  │   Service    │  │              │ │     │
│  │  └──────┬──────┘  └──────┬───────┘  └──────┬───────┘ │     │
│  │         │                │                  │          │     │
│  │  ┌──────▼────────────────▼──────────────────▼───────┐ │     │
│  │  │          LLM Integration Layer                   │ │     │
│  │  │  (OpenAI/Anthropic/Local Models)                │ │     │
│  │  └──────────────────────────────────────────────────┘ │     │
│  └────────────────────────────────────────────────────────┘     │
│                                                                   │
│  ┌────────────────────────────────────────────────────────┐     │
│  │          RAG (Retrieval Augmented Generation)          │     │
│  │                                                         │     │
│  │  ┌──────────────┐  ┌──────────────┐  ┌─────────────┐ │     │
│  │  │   Vector DB  │  │  Embedding   │  │  Document   │ │     │
│  │  │  (Pinecone/  │  │   Service    │  │  Processor  │ │     │
│  │  │   ChromaDB)  │  │              │  │             │ │     │
│  │  └──────────────┘  └──────────────┘  └─────────────┘ │     │
│  └────────────────────────────────────────────────────────┘     │
│                                                                   │
└───────────────────────────────────────────────────────────────────┘
                       │
┌──────────────────────▼───────────────────────────────────────────┐
│                      DATA LAYER                                   │
├─────────────────────────────────────────────────────────────────┤
│                                                                   │
│  ┌──────────────────┐         ┌──────────────────┐             │
│  │  PostgreSQL/     │         │  Redis Cache     │             │
│  │  MySQL Database  │         │                  │             │
│  │  (Your Data)     │         │  - Sessions      │             │
│  │                  │         │  - Rate Limiting │             │
│  └──────────────────┘         └──────────────────┘             │
│                                                                   │
└───────────────────────────────────────────────────────────────────┘
```

---

## 📊 Database Schema

### Main Database (PostgreSQL/MySQL)

#### 1. **users** - User management
```sql
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) UNIQUE NOT NULL,
    name VARCHAR(255),
    role VARCHAR(50) DEFAULT 'user', -- 'admin', 'user', 'guest'
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    last_login TIMESTAMP,
    is_active BOOLEAN DEFAULT true,
    metadata JSONB -- Additional user info
);

CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role ON users(role);
```

#### 2. **conversations** - Chat sessions
```sql
CREATE TABLE conversations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    session_id VARCHAR(255) UNIQUE NOT NULL,
    title VARCHAR(500),
    status VARCHAR(50) DEFAULT 'active', -- 'active', 'closed', 'archived'
    context JSONB, -- Conversation context/metadata
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    last_message_at TIMESTAMP,
    message_count INTEGER DEFAULT 0,
    source_page VARCHAR(500), -- Where the chat was initiated
    user_agent TEXT,
    ip_address VARCHAR(45)
);

CREATE INDEX idx_conversations_user_id ON conversations(user_id);
CREATE INDEX idx_conversations_session_id ON conversations(session_id);
CREATE INDEX idx_conversations_created_at ON conversations(created_at);
CREATE INDEX idx_conversations_status ON conversations(status);
```

#### 3. **messages** - Individual chat messages
```sql
CREATE TABLE messages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    conversation_id UUID REFERENCES conversations(id) ON DELETE CASCADE,
    role VARCHAR(50) NOT NULL, -- 'user', 'assistant', 'system'
    content TEXT NOT NULL,
    content_type VARCHAR(50) DEFAULT 'text', -- 'text', 'markdown', 'html'
    tokens_used INTEGER,
    model VARCHAR(100), -- 'gpt-4', 'gpt-3.5-turbo', etc.
    metadata JSONB, -- Additional message info (citations, sources, etc.)
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    response_time_ms INTEGER, -- Time taken to generate response
    parent_message_id UUID REFERENCES messages(id), -- For threaded conversations
    feedback VARCHAR(50), -- 'positive', 'negative', 'neutral'
    feedback_comment TEXT
);

CREATE INDEX idx_messages_conversation_id ON messages(conversation_id);
CREATE INDEX idx_messages_created_at ON messages(created_at);
CREATE INDEX idx_messages_role ON messages(role);
```

#### 4. **knowledge_base** - Documents for RAG
```sql
CREATE TABLE knowledge_base (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title VARCHAR(500) NOT NULL,
    content TEXT NOT NULL,
    content_hash VARCHAR(64) UNIQUE, -- SHA-256 hash to prevent duplicates
    source VARCHAR(500), -- URL, file name, or source identifier
    source_type VARCHAR(50), -- 'webpage', 'pdf', 'database', 'manual'
    metadata JSONB, -- Additional document info
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    last_indexed_at TIMESTAMP,
    view_count INTEGER DEFAULT 0
);

CREATE INDEX idx_knowledge_base_source_type ON knowledge_base(source_type);
CREATE INDEX idx_knowledge_base_is_active ON knowledge_base(is_active);
CREATE INDEX idx_knowledge_base_content_hash ON knowledge_base(content_hash);
```

#### 5. **embeddings** - Vector embeddings for RAG
```sql
CREATE TABLE embeddings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    knowledge_base_id UUID REFERENCES knowledge_base(id) ON DELETE CASCADE,
    chunk_text TEXT NOT NULL,
    chunk_index INTEGER NOT NULL, -- Position in the document
    embedding_vector VECTOR(1536), -- For PostgreSQL with pgvector extension
    -- OR store as JSONB for MySQL: embedding_vector JSONB
    model VARCHAR(100), -- 'text-embedding-ada-002', etc.
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_embeddings_knowledge_base_id ON embeddings(knowledge_base_id);
-- For pgvector: CREATE INDEX idx_embeddings_vector ON embeddings USING ivfflat (embedding_vector vector_cosine_ops);
```

#### 6. **chatbot_config** - Configuration settings
```sql
CREATE TABLE chatbot_config (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    key VARCHAR(255) UNIQUE NOT NULL,
    value JSONB NOT NULL,
    description TEXT,
    category VARCHAR(100), -- 'llm', 'ui', 'security', 'general'
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Insert default configurations
INSERT INTO chatbot_config (key, value, description, category) VALUES
('llm_model', '"gpt-3.5-turbo"', 'Default LLM model to use', 'llm'),
('max_tokens', '2000', 'Maximum tokens per response', 'llm'),
('temperature', '0.7', 'LLM temperature setting', 'llm'),
('system_prompt', '"You are a helpful AI assistant."', 'System prompt for the LLM', 'llm'),
('widget_theme', '{"primaryColor": "#007bff", "position": "bottom-right"}', 'Widget appearance settings', 'ui'),
('rate_limit', '{"messages_per_hour": 50}', 'Rate limiting configuration', 'security');
```

#### 7. **analytics** - Usage tracking
```sql
CREATE TABLE analytics (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    event_type VARCHAR(100) NOT NULL, -- 'chat_started', 'message_sent', 'feedback_given'
    conversation_id UUID REFERENCES conversations(id) ON DELETE SET NULL,
    user_id UUID REFERENCES users(id) ON DELETE SET NULL,
    event_data JSONB,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    session_id VARCHAR(255),
    page_url VARCHAR(500)
);

CREATE INDEX idx_analytics_event_type ON analytics(event_type);
CREATE INDEX idx_analytics_created_at ON analytics(created_at);
CREATE INDEX idx_analytics_conversation_id ON analytics(conversation_id);
```

#### 8. **api_keys** - API key management
```sql
CREATE TABLE api_keys (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    key_hash VARCHAR(255) UNIQUE NOT NULL, -- Hashed API key
    key_prefix VARCHAR(20), -- First few characters for identification
    name VARCHAR(255) NOT NULL,
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    permissions JSONB, -- Array of allowed endpoints/actions
    rate_limit INTEGER DEFAULT 1000, -- Requests per hour
    is_active BOOLEAN DEFAULT true,
    expires_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    last_used_at TIMESTAMP
);

CREATE INDEX idx_api_keys_key_hash ON api_keys(key_hash);
CREATE INDEX idx_api_keys_user_id ON api_keys(user_id);
```

---

## 🔌 API Endpoints

### Chat Endpoints

#### `POST /api/chat/message`
Send a message and get AI response
```json
Request:
{
  "sessionId": "uuid",
  "message": "What is your return policy?",
  "context": {
    "page": "https://example.com/products",
    "userId": "uuid"
  }
}

Response:
{
  "conversationId": "uuid",
  "message": {
    "id": "uuid",
    "content": "Our return policy allows...",
    "role": "assistant",
    "timestamp": "2025-11-09T10:30:00Z"
  },
  "sources": [
    {
      "title": "Return Policy",
      "url": "/policies/returns",
      "relevance": 0.95
    }
  ]
}
```

#### `GET /api/chat/history/:sessionId`
Get conversation history
```json
Response:
{
  "conversationId": "uuid",
  "messages": [
    {
      "id": "uuid",
      "role": "user",
      "content": "Hello",
      "timestamp": "2025-11-09T10:29:00Z"
    },
    {
      "id": "uuid",
      "role": "assistant",
      "content": "Hi! How can I help you?",
      "timestamp": "2025-11-09T10:29:05Z"
    }
  ]
}
```

#### `POST /api/chat/feedback`
Submit feedback on a message
```json
Request:
{
  "messageId": "uuid",
  "feedback": "positive",
  "comment": "Very helpful!"
}
```

### Database Query Endpoints

#### `POST /api/query/natural`
Query your database using natural language
```json
Request:
{
  "query": "Show me all orders from last month",
  "sessionId": "uuid"
}

Response:
{
  "sqlQuery": "SELECT * FROM orders WHERE created_at >= '2024-10-01'",
  "results": [...],
  "explanation": "Here are all orders from October 2024"
}
```

### Knowledge Base Endpoints

#### `POST /api/knowledge/upload`
Upload documents to knowledge base
```json
Request (multipart/form-data):
{
  "file": File,
  "title": "Product Documentation",
  "sourceType": "pdf",
  "metadata": {...}
}
```

#### `GET /api/knowledge/search`
Search knowledge base
```json
Request:
{
  "query": "shipping information",
  "limit": 5
}

Response:
{
  "results": [
    {
      "id": "uuid",
      "title": "Shipping Policy",
      "content": "...",
      "relevance": 0.92
    }
  ]
}
```

### Admin Endpoints

#### `GET /api/admin/conversations`
List all conversations with filtering
```json
Query params: ?status=active&from=2025-11-01&limit=50

Response:
{
  "conversations": [...],
  "total": 150,
  "page": 1
}
```

#### `GET /api/admin/analytics`
Get usage analytics
```json
Response:
{
  "totalConversations": 1500,
  "totalMessages": 8500,
  "averageResponseTime": 850,
  "topQueries": [...],
  "userSatisfaction": 4.5
}
```

#### `PUT /api/admin/config`
Update chatbot configuration
```json
Request:
{
  "key": "system_prompt",
  "value": "You are a helpful shopping assistant..."
}
```

---

## 🚀 Technology Stack

### Backend
- **Runtime**: Node.js (v18+)
- **Framework**: Express.js
- **Language**: TypeScript
- **API Documentation**: Swagger/OpenAPI

### Database
- **Primary DB**: PostgreSQL 15+ (with pgvector extension)
  - Alternative: MySQL 8.0+ (with JSON support)
- **Cache**: Redis 7+
- **Vector DB**: Pinecone / ChromaDB / Weaviate
  - Alternative: PostgreSQL with pgvector

### LLM Integration
- **Primary**: OpenAI API (GPT-4, GPT-3.5-turbo)
- **Alternatives**: 
  - Anthropic Claude
  - Google PaLM
  - Local models (Llama 2, Mistral)
- **Embeddings**: OpenAI text-embedding-ada-002

### Frontend (Chatbot Widget)
- **Core**: Vanilla JavaScript (no dependencies)
- **Styling**: CSS3 with CSS Variables
- **Build**: Webpack/Rollup for bundling
- **Size**: < 50KB minified

### Frontend (Admin Dashboard)
- **Framework**: React 18+ or Vue 3
- **UI Library**: Material-UI / Ant Design / Tailwind CSS
- **State Management**: Redux Toolkit / Zustand
- **Charts**: Recharts / Chart.js

### DevOps
- **Containerization**: Docker + Docker Compose
- **Orchestration**: Kubernetes (optional)
- **CI/CD**: GitHub Actions / GitLab CI
- **Monitoring**: Prometheus + Grafana
- **Logging**: Winston + ELK Stack

---

## 🔐 Security Features

1. **Authentication & Authorization**
   - JWT tokens for API authentication
   - API key authentication for widget
   - Role-based access control (RBAC)

2. **Rate Limiting**
   - Per-IP rate limiting
   - Per-user rate limiting
   - Token bucket algorithm

3. **Data Protection**
   - Encryption at rest (database)
   - Encryption in transit (TLS/SSL)
   - PII data masking
   - GDPR compliance features

4. **Input Validation**
   - SQL injection prevention
   - XSS protection
   - CSRF tokens
   - Content security policy

---

## 📦 Deployment Architecture

### Production Setup
```
┌─────────────────────────────────────────────────┐
│                  CloudFlare CDN                  │
│              (Static Assets + DDoS)              │
└───────────────────┬─────────────────────────────┘
                    │
┌───────────────────▼─────────────────────────────┐
│              Load Balancer (Nginx)               │
│            (SSL Termination + Routing)           │
└───────┬──────────────────────────┬───────────────┘
        │                          │
┌───────▼────────┐        ┌────────▼───────┐
│  API Server 1  │        │  API Server 2  │
│   (Node.js)    │        │   (Node.js)    │
└───────┬────────┘        └────────┬───────┘
        │                          │
        └────────┬──────────────────┘
                 │
    ┌────────────┼────────────┐
    │            │            │
┌───▼───┐  ┌────▼────┐  ┌───▼────┐
│ Postgre│  │  Redis  │  │ Vector │
│  SQL   │  │  Cache  │  │   DB   │
└────────┘  └─────────┘  └────────┘
```

---

## 🎨 Chatbot Widget Features

### Core Features
1. **Minimalist Interface**
   - Collapsible chat bubble
   - Smooth animations
   - Responsive design
   - Customizable colors/branding

2. **Rich Interactions**
   - Typing indicators
   - Message timestamps
   - File attachments
   - Quick reply buttons
   - Conversation history

3. **Smart Features**
   - Auto-save conversations
   - Offline mode (queue messages)
   - Multi-language support
   - Accessibility (WCAG 2.1)

4. **Analytics Integration**
   - Track user interactions
   - Measure satisfaction
   - Monitor performance

### Embedding Code
```html
<!-- Add to any webpage -->
<script>
  window.chatbotConfig = {
    apiKey: 'your-api-key',
    apiUrl: 'https://api.yourdomain.com',
    theme: {
      primaryColor: '#007bff',
      position: 'bottom-right'
    }
  };
</script>
<script src="https://cdn.yourdomain.com/chatbot-widget.min.js"></script>
```

---

## 🔄 RAG (Retrieval Augmented Generation) Flow

```
User Query → 
  ↓
1. Generate Query Embedding
  ↓
2. Search Vector Database (similarity search)
  ↓
3. Retrieve Top K Relevant Documents
  ↓
4. Combine Query + Retrieved Context
  ↓
5. Send to LLM with System Prompt
  ↓
6. Generate Response
  ↓
7. Return Response + Citations
```

---

## 📈 Scalability Considerations

1. **Horizontal Scaling**
   - Stateless API servers
   - Session storage in Redis
   - Database read replicas

2. **Caching Strategy**
   - Cache frequent queries
   - Cache LLM responses (similar queries)
   - CDN for static assets

3. **Database Optimization**
   - Proper indexing
   - Query optimization
   - Connection pooling
   - Partitioning (for large datasets)

4. **Queue System**
   - Background jobs for embeddings
   - Async processing for analytics
   - Message queue (Bull/RabbitMQ)

---

## 🧪 Testing Strategy

1. **Unit Tests**: Jest/Mocha for business logic
2. **Integration Tests**: Supertest for API endpoints
3. **E2E Tests**: Playwright/Cypress for widget
4. **Load Tests**: k6/Artillery for performance
5. **Security Tests**: OWASP ZAP for vulnerabilities

---

## 📋 Implementation Phases

### Phase 1: Core Infrastructure (Week 1-2)
- Setup database schema
- Build basic API server
- Implement authentication
- Create simple chat endpoint

### Phase 2: LLM Integration (Week 2-3)
- Integrate OpenAI API
- Implement RAG system
- Setup vector database
- Add knowledge base management

### Phase 3: Chatbot Widget (Week 3-4)
- Build embeddable widget
- Implement real-time chat
- Add customization options
- Optimize bundle size

### Phase 4: Admin Dashboard (Week 4-5)
- Create admin interface
- Add analytics dashboard
- Implement configuration UI
- Add conversation monitoring

### Phase 5: Testing & Optimization (Week 5-6)
- Comprehensive testing
- Performance optimization
- Security hardening
- Documentation

### Phase 6: Deployment (Week 6)
- Setup CI/CD pipeline
- Deploy to production
- Monitor and iterate

---

## 💰 Cost Estimation

### OpenAI API Costs (Monthly)
- 100K messages/month
- Avg 50 tokens per query, 200 tokens per response
- GPT-3.5-turbo: ~$50-75/month
- GPT-4: ~$250-400/month

### Infrastructure Costs (Monthly)
- VPS/Cloud Server: $20-100
- Database: $25-50
- Vector DB: $0-70 (depends on volume)
- CDN: $0-20
- **Total: $95-240/month for GPT-3.5**

---

## 🎯 Success Metrics

1. **User Engagement**
   - Conversations per day
   - Messages per conversation
   - Return user rate

2. **Performance**
   - Average response time < 1s
   - 99.9% uptime
   - Widget load time < 200ms

3. **Quality**
   - User satisfaction score > 4.0/5
   - Positive feedback rate > 80%
   - Query resolution rate > 75%

4. **Business Impact**
   - Support ticket reduction
   - Conversion rate improvement
   - Customer satisfaction increase

---

This is a complete, production-ready system design. Let me know which component you'd like me to implement first!
