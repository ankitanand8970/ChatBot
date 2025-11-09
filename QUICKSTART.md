# 🚀 Quick Start Guide - 5 Minutes to Launch

Get your LLM chatbot running in 5 minutes!

## Prerequisites Check

Before starting, make sure you have:
- [ ] Node.js 18+ installed (`node --version`)
- [ ] PostgreSQL 15+ installed (`psql --version`)
- [ ] Redis installed (`redis-cli --version`)
- [ ] OpenAI API key (get from https://platform.openai.com)

## Step 1: Setup Database (2 minutes)

```bash
# Create database
createdb chatbot_db

# Import schema
cd "d:\System Design\ChatBot"
psql chatbot_db < database_schema.sql

# Verify
psql chatbot_db -c "\dt"
```

## Step 2: Setup Backend (1 minute)

```bash
cd backend

# Install dependencies
npm install

# Create environment file
copy .env.example .env

# Edit .env and add your OpenAI API key
notepad .env
```

**Required in .env:**
```env
OPENAI_API_KEY=sk-your-key-here
DB_PASSWORD=your-postgres-password
JWT_SECRET=generate-random-secret
```

## Step 3: Start Services (1 minute)

```bash
# Terminal 1 - Start Redis
redis-server

# Terminal 2 - Start Backend
cd backend
npm run dev

# Terminal 3 - Test Widget
cd widget
# Open demo.html in your browser
```

## Step 4: Test It! (1 minute)

Open `widget/demo.html` in your browser and click the chat button!

## Next Steps

- [ ] Customize the widget theme in `demo.html`
- [ ] Add documents to knowledge base via API
- [ ] Setup admin dashboard: `cd admin && npm install && npm run dev`
- [ ] Deploy to production (see README.md)

## Troubleshooting

**Database connection error?**
```bash
# Check if PostgreSQL is running
psql -U postgres -c "SELECT version();"
```

**Redis connection error?**
```bash
# Check if Redis is running
redis-cli ping
# Should return: PONG
```

**OpenAI API error?**
- Verify your API key at https://platform.openai.com/api-keys
- Ensure you have API credits

## Example API Test

```bash
# Test health endpoint
curl http://localhost:3000/health

# Create a chat session
curl -X POST http://localhost:3000/api/chat/session \
  -H "Content-Type: application/json" \
  -d '{"page": "test"}'

# Send a message (use the sessionId from above)
curl -X POST http://localhost:3000/api/chat/message \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer demo-key" \
  -d '{
    "sessionId": "your-session-id",
    "message": "Hello, how can you help me?"
  }'
```

## Docker Quick Start (Alternative)

```bash
# Create .env file first
cp backend/.env.example backend/.env
# Add your OPENAI_API_KEY to backend/.env

# Start everything with Docker
docker-compose up -d

# View logs
docker-compose logs -f

# Stop
docker-compose down
```

---

**Need help?** Check README.md or SYSTEM_DESIGN.md for detailed documentation.
