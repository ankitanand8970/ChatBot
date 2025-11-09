# 🤖 LLM Chatbot System - Complete Implementation Guide

A production-ready, embeddable AI chatbot system with RAG (Retrieval Augmented Generation) capabilities that can be integrated into any website. Built with Node.js, React, PostgreSQL, and OpenAI.

---

## 📋 Table of Contents

- [Features](#features)
- [System Architecture](#system-architecture)
- [Prerequisites](#prerequisites)
- [Quick Start](#quick-start)
- [Detailed Setup](#detailed-setup)
- [Embedding the Widget](#embedding-the-widget)
- [API Documentation](#api-documentation)
- [Database Schema](#database-schema)
- [Configuration](#configuration)
- [Deployment](#deployment)
- [Development](#development)
- [Troubleshooting](#troubleshooting)
- [FAQ](#faq)

---

## ✨ Features

### Core Features
- 🧠 **AI-Powered Responses** - GPT-4/GPT-3.5-turbo integration
- 📚 **RAG System** - Retrieval Augmented Generation for accurate answers
- 💬 **Real-time Chat** - WebSocket support for instant messaging
- 🎨 **Fully Customizable** - Match your brand with custom themes
- 📱 **Responsive Design** - Works on desktop, tablet, and mobile
- 🔒 **Secure** - JWT authentication, rate limiting, API key management
- 📊 **Analytics Dashboard** - Track conversations and user engagement
- 🌐 **Multi-language Support** - Easy to add translations
- 📈 **Scalable Architecture** - Ready for high-traffic deployment

### Technical Features
- Embeddable widget with single script tag
- Natural language database querying
- Conversation persistence across pages
- Typing indicators and read receipts
- Message feedback system
- Knowledge base management
- Admin dashboard for monitoring
- Vector embeddings for semantic search
- Conversation sharing
- Export conversations

---

## 🏗️ System Architecture

```
┌─────────────────────────────────────────────────────────┐
│                    CLIENT LAYER                         │
│  ┌──────────────┐         ┌─────────────────┐         │
│  │  Any Website │         │ Admin Dashboard │         │
│  │  (Widget)    │         │  (React SPA)    │         │
│  └──────┬───────┘         └────────┬────────┘         │
└─────────┼──────────────────────────┼──────────────────┘
          │                          │
          └──────────┬───────────────┘
                     │ HTTPS/WSS
┌────────────────────▼──────────────────────────────────┐
│              APPLICATION LAYER                         │
│  ┌──────────────────────────────────────────────┐    │
│  │   Backend API Server (Node.js/Express)       │    │
│  │                                               │    │
│  │  • Chat Service    • Database Query Service  │    │
│  │  • LLM Integration • RAG Engine              │    │
│  │  • Admin Service   • Analytics Service       │    │
│  └──────────────────────────────────────────────┘    │
└────────────────────┬──────────────────────────────────┘
                     │
┌────────────────────▼──────────────────────────────────┐
│                  DATA LAYER                            │
│  ┌──────────────┐  ┌────────────┐  ┌──────────────┐ │
│  │ PostgreSQL   │  │   Redis    │  │  Vector DB   │ │
│  │ (Main DB)    │  │  (Cache)   │  │ (Embeddings) │ │
│  └──────────────┘  └────────────┘  └──────────────┘ │
└────────────────────────────────────────────────────────┘
```

---

## 📦 Prerequisites

Before you begin, ensure you have:

- **Node.js** (v18.0.0 or higher)
- **PostgreSQL** (v15.0 or higher) with pgvector extension
- **Redis** (v7.0 or higher)
- **OpenAI API Key** (from https://platform.openai.com)
- **Pinecone API Key** (optional, for vector database)
- **npm** or **yarn** package manager

### System Requirements
- **RAM**: Minimum 4GB, recommended 8GB+
- **Storage**: At least 10GB free space
- **OS**: Linux, macOS, or Windows

---

## 🚀 Quick Start

### 1. Clone and Setup

```bash
# Navigate to your project directory
cd "d:\System Design\ChatBot"

# Setup backend
cd backend
npm install
cp .env.example .env

# Setup admin dashboard
cd ../admin
npm install

# Setup widget (no dependencies needed)
cd ../widget
```

### 2. Configure Environment

Edit `backend/.env`:

```env
# OpenAI Configuration
OPENAI_API_KEY=sk-your-openai-api-key-here

# Database
DB_HOST=localhost
DB_PORT=5432
DB_NAME=chatbot_db
DB_USER=postgres
DB_PASSWORD=your_password

# Redis
REDIS_HOST=localhost
REDIS_PORT=6379

# Server
PORT=3000
NODE_ENV=development
```

### 3. Setup Database

```bash
# Create database
createdb chatbot_db

# Enable pgvector extension
psql chatbot_db
CREATE EXTENSION vector;
\q

# Run migrations
cd backend
psql chatbot_db < ../database_schema.sql
```

### 4. Start Services

```bash
# Terminal 1 - Start Backend
cd backend
npm run dev

# Terminal 2 - Start Admin Dashboard
cd admin
npm run dev

# Terminal 3 - Serve Widget Demo
cd widget
# Open demo.html in browser
```

### 5. Test the Widget

Open http://localhost:5173 (admin dashboard) or open `widget/demo.html` in your browser.

---

## 🔧 Detailed Setup

### Database Setup

#### Install PostgreSQL with pgvector

**macOS (Homebrew):**
```bash
brew install postgresql@15
brew install pgvector
brew services start postgresql@15
```

**Ubuntu/Debian:**
```bash
sudo apt update
sudo apt install postgresql-15 postgresql-contrib
sudo apt install postgresql-15-pgvector
sudo systemctl start postgresql
```

**Windows:**
Download and install from https://www.postgresql.org/download/windows/
Then install pgvector: https://github.com/pgvector/pgvector

#### Create Database and Run Schema

```bash
# Create database
createdb chatbot_db

# Connect to database
psql chatbot_db

# Enable extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";
CREATE EXTENSION IF NOT EXISTS "vector";

# Exit psql
\q

# Run schema file
psql chatbot_db < database_schema.sql

# Verify tables
psql chatbot_db -c "\dt"
```

### Redis Setup

**macOS (Homebrew):**
```bash
brew install redis
brew services start redis
```

**Ubuntu/Debian:**
```bash
sudo apt install redis-server
sudo systemctl start redis
```

**Windows:**
Download from https://github.com/microsoftarchive/redis/releases

**Verify Redis:**
```bash
redis-cli ping
# Should return: PONG
```

### Backend Configuration

#### Install Dependencies
```bash
cd backend
npm install
```

#### Configure Environment Variables
```bash
cp .env.example .env
nano .env  # or use any text editor
```

**Required Variables:**
```env
OPENAI_API_KEY=sk-...          # Get from OpenAI
DB_PASSWORD=your_db_password    # Your PostgreSQL password
JWT_SECRET=random_secret_key    # Generate: openssl rand -base64 32
```

#### Start Backend Server
```bash
# Development mode (with hot reload)
npm run dev

# Production mode
npm start
```

Server will run on http://localhost:3000

### Admin Dashboard Setup

```bash
cd admin
npm install
npm run dev
```

Dashboard will run on http://localhost:5173

**Default Admin Credentials:**
- Email: admin@yourdomain.com
- Password: (set in .env as ADMIN_PASSWORD)

### Vector Database Setup (Optional)

If using Pinecone for embeddings:

1. Sign up at https://www.pinecone.io/
2. Create an index named `chatbot-embeddings`
3. Set dimensions to `1536` (for OpenAI ada-002)
4. Add to `.env`:

```env
PINECONE_API_KEY=your-pinecone-key
PINECONE_ENVIRONMENT=us-west1-gcp
PINECONE_INDEX_NAME=chatbot-embeddings
```

**Alternative:** Use PostgreSQL with pgvector (already included in schema)

---

## 🌐 Embedding the Widget

### Basic Integration

Add these lines before the closing `</body>` tag:

```html
<!-- Configure the chatbot -->
<script>
  window.chatbotConfig = {
    apiKey: 'your-api-key-here',
    apiUrl: 'https://api.yourdomain.com',
    theme: {
      primaryColor: '#007bff',
      position: 'bottom-right'
    }
  };
</script>

<!-- Load the chatbot widget -->
<script src="https://cdn.yourdomain.com/chatbot-widget.min.js"></script>
```

### Advanced Configuration

```html
<script>
  window.chatbotConfig = {
    // Required
    apiKey: 'your-api-key-here',
    apiUrl: 'https://api.yourdomain.com',
    
    // Theme customization
    theme: {
      primaryColor: '#007bff',
      secondaryColor: '#6c757d',
      backgroundColor: '#ffffff',
      textColor: '#333333',
      position: 'bottom-right', // or 'bottom-left'
      borderRadius: '12px',
      fontFamily: 'Arial, sans-serif'
    },
    
    // UI text
    ui: {
      title: 'Chat with us',
      subtitle: 'We typically reply instantly',
      placeholder: 'Type your message...',
      welcomeMessage: 'Hello! How can I help you today?'
    },
    
    // Behavior
    behavior: {
      autoOpen: false,           // Open automatically
      showOnLoad: true,          // Show widget button
      persistSession: true,      // Remember conversation
      enableSounds: false        // Notification sounds
    }
  };
</script>
<script src="chatbot-widget.js"></script>
```

### Generate API Key

```bash
# Using the admin dashboard
# Navigate to Settings > API Keys > Generate New Key

# Or via API
curl -X POST http://localhost:3000/api/admin/api-keys \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN" \
  -d '{"name": "Website Widget", "permissions": ["chat:read", "chat:write"]}'
```

---

## 📚 API Documentation

### Authentication

All API requests require authentication via API key or JWT token:

```bash
# API Key (for widget)
Authorization: Bearer YOUR_API_KEY

# JWT Token (for admin)
Authorization: Bearer YOUR_JWT_TOKEN
```

### Endpoints

#### Chat Endpoints

**Send Message**
```http
POST /api/chat/message
Content-Type: application/json

{
  "sessionId": "uuid",
  "message": "What is your return policy?",
  "context": {
    "page": "https://example.com/products"
  }
}

Response:
{
  "conversationId": "uuid",
  "message": {
    "id": "uuid",
    "content": "Our return policy...",
    "role": "assistant",
    "timestamp": "2025-11-09T10:30:00Z",
    "sources": [...]
  }
}
```

**Get Conversation History**
```http
GET /api/chat/history/:sessionId?limit=100

Response:
{
  "conversationId": "uuid",
  "messages": [...]
}
```

**Submit Feedback**
```http
POST /api/chat/feedback
Content-Type: application/json

{
  "messageId": "uuid",
  "feedback": "positive",
  "comment": "Very helpful!"
}
```

#### Admin Endpoints

**Get All Conversations**
```http
GET /api/admin/conversations?status=active&limit=50

Response:
{
  "conversations": [...],
  "total": 150,
  "page": 1
}
```

**Get Analytics**
```http
GET /api/admin/analytics?from=2025-11-01&to=2025-11-30

Response:
{
  "totalConversations": 1500,
  "totalMessages": 8500,
  "averageResponseTime": 850,
  "userSatisfaction": 4.5
}
```

**Update Configuration**
```http
PUT /api/admin/config
Content-Type: application/json

{
  "key": "system_prompt",
  "value": "You are a helpful assistant..."
}
```

#### Knowledge Base Endpoints

**Upload Document**
```http
POST /api/knowledge/upload
Content-Type: multipart/form-data

file: document.pdf
title: Product Documentation
```

**Search Knowledge Base**
```http
GET /api/knowledge/search?query=shipping&limit=5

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

Full API documentation: [View Swagger Docs](http://localhost:3000/api-docs)

---

## 🗄️ Database Schema

### Key Tables

#### users
Stores user information and authentication
```sql
- id (UUID, primary key)
- email (VARCHAR, unique)
- role (VARCHAR: admin, user, guest)
- created_at (TIMESTAMP)
```

#### conversations
Chat sessions
```sql
- id (UUID, primary key)
- session_id (VARCHAR, unique)
- user_id (UUID, foreign key)
- status (VARCHAR: active, closed, archived)
- message_count (INTEGER)
- created_at (TIMESTAMP)
```

#### messages
Individual chat messages
```sql
- id (UUID, primary key)
- conversation_id (UUID, foreign key)
- role (VARCHAR: user, assistant, system)
- content (TEXT)
- tokens_used (INTEGER)
- model (VARCHAR)
- created_at (TIMESTAMP)
```

#### knowledge_base
Documents for RAG
```sql
- id (UUID, primary key)
- title (VARCHAR)
- content (TEXT)
- source (VARCHAR)
- is_active (BOOLEAN)
```

#### embeddings
Vector embeddings for semantic search
```sql
- id (UUID, primary key)
- knowledge_base_id (UUID, foreign key)
- chunk_text (TEXT)
- embedding_vector (VECTOR(1536))
```

Full schema: See `database_schema.sql`

---

## ⚙️ Configuration

### LLM Configuration

Configure via admin dashboard or directly in database:

```sql
-- Set OpenAI model
UPDATE chatbot_config 
SET value = '"gpt-4"'
WHERE key = 'llm_model';

-- Set temperature
UPDATE chatbot_config 
SET value = '0.8'
WHERE key = 'temperature';

-- Update system prompt
UPDATE chatbot_config 
SET value = '"You are a helpful shopping assistant..."'
WHERE key = 'system_prompt';
```

### RAG Configuration

```env
RAG_ENABLED=true
RAG_TOP_K=5                    # Number of documents to retrieve
RAG_SIMILARITY_THRESHOLD=0.7    # Minimum relevance score
CHUNK_SIZE=1000                 # Text chunk size
CHUNK_OVERLAP=200               # Overlap between chunks
```

### Rate Limiting

```env
RATE_LIMIT_MESSAGE_PER_HOUR=50
RATE_LIMIT_MESSAGE_PER_MINUTE=10
```

### Security

```env
JWT_SECRET=your-secret-key
JWT_EXPIRES_IN=7d
BCRYPT_ROUNDS=10
```

---

## 🚢 Deployment

### Docker Deployment

```bash
# Build and run with Docker Compose
docker-compose up -d

# View logs
docker-compose logs -f

# Stop services
docker-compose down
```

### Manual Deployment

#### 1. Build Applications

```bash
# Build backend (if using TypeScript)
cd backend
npm run build

# Build admin dashboard
cd admin
npm run build

# Minify widget
cd widget
# Use webpack/rollup to create chatbot-widget.min.js
```

#### 2. Setup Production Server

**Ubuntu/Debian:**

```bash
# Install Node.js
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install -y nodejs

# Install PM2 for process management
sudo npm install -g pm2

# Start backend
cd backend
pm2 start src/server.js --name chatbot-api

# Setup nginx as reverse proxy
sudo apt install nginx
```

**Nginx Configuration:**
```nginx
server {
    listen 80;
    server_name api.yourdomain.com;
    
    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

#### 3. SSL Certificate

```bash
# Install certbot
sudo apt install certbot python3-certbot-nginx

# Get certificate
sudo certbot --nginx -d api.yourdomain.com
```

#### 4. Environment Variables

```bash
# Production .env
NODE_ENV=production
DB_HOST=your-production-db-host
OPENAI_API_KEY=sk-...
```

### Cloud Deployment Options

- **AWS**: EC2, RDS, ElastiCache
- **Google Cloud**: Compute Engine, Cloud SQL, Memorystore
- **Azure**: Virtual Machines, Database for PostgreSQL
- **Heroku**: Easy deployment with add-ons
- **DigitalOcean**: Droplets, Managed Databases
- **Vercel/Netlify**: For admin dashboard (static build)

---

## 👨‍💻 Development

### Project Structure

```
ChatBot/
├── backend/
│   ├── src/
│   │   ├── server.js
│   │   ├── controllers/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── middleware/
│   │   ├── database/
│   │   └── utils/
│   ├── package.json
│   └── .env
├── admin/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── pages/
│   │   ├── components/
│   │   └── utils/
│   ├── package.json
│   └── vite.config.js
├── widget/
│   ├── chatbot-widget.js
│   └── demo.html
├── database_schema.sql
├── SYSTEM_DESIGN.md
└── README.md
```

### Adding New Features

**1. Add New API Endpoint:**

```javascript
// backend/src/routes/custom.js
router.post('/custom-action', async (req, res) => {
  // Your code here
});

// Register in server.js
app.use('/api/custom', customRoutes);
```

**2. Modify System Prompt:**

```sql
UPDATE chatbot_config 
SET value = '"Your new system prompt here"'
WHERE key = 'system_prompt';
```

**3. Add Custom Widget Theme:**

```javascript
window.chatbotConfig = {
  theme: {
    primaryColor: '#your-color',
    // ... other theme options
  }
};
```

### Testing

```bash
# Backend tests
cd backend
npm test

# Run specific test
npm test -- chatController.test.js

# Integration tests
npm run test:integration
```

---

## 🔍 Troubleshooting

### Common Issues

**1. Database Connection Failed**
```
Error: connect ECONNREFUSED 127.0.0.1:5432
```
Solution:
- Check if PostgreSQL is running: `psql -U postgres -c "SELECT version();"`
- Verify credentials in `.env`
- Check firewall settings

**2. OpenAI API Error**
```
Error: Invalid API key
```
Solution:
- Verify your OpenAI API key at https://platform.openai.com/api-keys
- Check for spaces or extra characters in `.env`
- Ensure you have API credits

**3. Widget Not Loading**
```
Chatbot widget not appearing on page
```
Solution:
- Check browser console for errors
- Verify API URL is correct
- Ensure CORS is properly configured
- Check if API key is valid

**4. Redis Connection Error**
```
Error: Redis connection to 127.0.0.1:6379 failed
```
Solution:
- Start Redis: `redis-server`
- Check Redis status: `redis-cli ping`

**5. Vector Embeddings Not Working**
```
Error: pgvector extension not found
```
Solution:
```sql
-- Connect to database
psql chatbot_db

-- Install extension
CREATE EXTENSION vector;
```

### Debug Mode

Enable detailed logging:

```env
LOG_LEVEL=debug
NODE_ENV=development
```

View logs:
```bash
# Backend logs
tail -f backend/logs/app.log

# PM2 logs (production)
pm2 logs chatbot-api
```

---

## ❓ FAQ

**Q: How much does it cost to run?**
A: Monthly costs vary:
- OpenAI API: $50-400 (depends on usage)
- Server: $20-100
- Database: $25-50
- Total: ~$95-550/month

**Q: Can I use a different LLM?**
A: Yes! The system supports:
- OpenAI (GPT-4, GPT-3.5-turbo)
- Anthropic Claude
- Local models (Llama 2, Mistral)
- Any OpenAI-compatible API

**Q: How do I add documents to the knowledge base?**
A: Three ways:
1. Admin dashboard: Knowledge Base > Upload
2. API: POST /api/knowledge/upload
3. Database: INSERT INTO knowledge_base

**Q: Can I customize the widget appearance?**
A: Yes! Fully customizable via `chatbotConfig.theme`

**Q: Is my data secure?**
A: Yes:
- All data encrypted in transit (TLS)
- Passwords hashed with bcrypt
- API keys hashed
- GDPR compliant features included

**Q: How do I scale for high traffic?**
A: Implement:
- Load balancer (Nginx)
- Multiple backend instances
- Redis for caching
- Database read replicas
- CDN for widget

**Q: Can I self-host everything?**
A: Yes! All components can be self-hosted except the LLM API (unless using local models).

---

## 📞 Support

- **Documentation**: See `SYSTEM_DESIGN.md`
- **Issues**: Create an issue on GitHub
- **Email**: support@yourdomain.com

---

## 📄 License

MIT License - See LICENSE file for details

---

## 🙏 Acknowledgments

- OpenAI for GPT API
- PostgreSQL team for pgvector
- All open-source contributors

---

**Built with ❤️ for developers who want production-ready AI chatbots**
