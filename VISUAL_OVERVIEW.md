# 🎨 Visual System Overview

## System Architecture Flowchart

```
┌─────────────────────────────────────────────────────────────────────────┐
│                          END USER INTERACTION                            │
└─────────────────────────────────────────────────────────────────────────┘
                                    │
                    ┌───────────────┼───────────────┐
                    │               │               │
            ┌───────▼────────┐ ┌───▼────────┐ ┌───▼────────┐
            │   E-commerce   │ │   SaaS     │ │  Any Other │
            │    Website     │ │  Platform  │ │   Website  │
            └───────┬────────┘ └───┬────────┘ └───┬────────┘
                    │              │              │
                    └──────────────┼──────────────┘
                                   │
                    ┌──────────────▼──────────────┐
                    │   Chatbot Widget (JS)       │
                    │   - Vanilla JavaScript       │
                    │   - < 50KB                  │
                    │   - Customizable Theme      │
                    └──────────────┬──────────────┘
                                   │
                                   │ HTTPS/WSS
                                   │
┌──────────────────────────────────▼──────────────────────────────────────┐
│                         API GATEWAY / NGINX                              │
│                    (Load Balancing + SSL/TLS)                            │
└──────────────────────────────────┬──────────────────────────────────────┘
                                   │
                    ┌──────────────▼──────────────┐
                    │   Backend API Server        │
                    │   Node.js + Express         │
                    │                             │
                    │  ┌──────────────────────┐  │
                    │  │  Chat Controller     │  │
                    │  │  - Message handling  │  │
                    │  │  - Session mgmt      │  │
                    │  └──────────┬───────────┘  │
                    │             │              │
                    │  ┌──────────▼───────────┐  │
                    │  │  LLM Service         │  │
                    │  │  - OpenAI GPT-4/3.5  │  │
                    │  │  - Prompt engineering│  │
                    │  └──────────┬───────────┘  │
                    │             │              │
                    │  ┌──────────▼───────────┐  │
                    │  │  RAG Engine          │  │
                    │  │  - Vector search     │  │
                    │  │  - Context retrieval │  │
                    │  └──────────┬───────────┘  │
                    └─────────────┼──────────────┘
                                  │
                    ┌─────────────┼─────────────┐
                    │             │             │
            ┌───────▼──────┐ ┌───▼─────┐ ┌────▼──────┐
            │  PostgreSQL  │ │  Redis  │ │ Vector DB │
            │  + pgvector  │ │  Cache  │ │ (Pinecone)│
            └──────────────┘ └─────────┘ └───────────┘
```

## Data Flow Diagram

### User Message Flow
```
1. USER TYPES MESSAGE
   │
   ▼
2. WIDGET CAPTURES INPUT
   │
   ├─► Validate input
   ├─► Show typing indicator
   └─► Send to API
       │
       ▼
3. BACKEND RECEIVES MESSAGE
   │
   ├─► Authenticate request
   ├─► Check rate limits
   ├─► Validate input
   └─► Store in database
       │
       ▼
4. RAG SEARCH (if enabled)
   │
   ├─► Generate query embedding
   ├─► Search vector database
   ├─► Retrieve top K documents
   └─► Build context
       │
       ▼
5. LLM PROCESSING
   │
   ├─► Build prompt with:
   │   ├─ System instructions
   │   ├─ Conversation history
   │   ├─ Retrieved context
   │   └─ User message
   │
   ├─► Call OpenAI API
   └─► Receive response
       │
       ▼
6. PROCESS RESPONSE
   │
   ├─► Save to database
   ├─► Track analytics
   ├─► Extract sources
   └─► Send to client
       │
       ▼
7. WIDGET DISPLAYS RESPONSE
   │
   ├─► Hide typing indicator
   ├─► Render message
   ├─► Show sources (if any)
   └─► Enable input
```

## Component Interaction Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                        FRONTEND LAYER                            │
│                                                                  │
│  ┌────────────────┐                    ┌────────────────┐      │
│  │  Chat Widget   │◄──────────────────►│  Admin Panel   │      │
│  │  (JavaScript)  │     REST API       │     (React)    │      │
│  └────────┬───────┘                    └────────┬───────┘      │
│           │                                     │               │
└───────────┼─────────────────────────────────────┼───────────────┘
            │                                     │
            │         ┌─────────────┐            │
            └────────►│   API       │◄───────────┘
                      │  Gateway    │
                      └──────┬──────┘
                             │
┌────────────────────────────┼────────────────────────────────────┐
│                    BACKEND LAYER                                 │
│                            │                                     │
│    ┌───────────────────────┼───────────────────────┐           │
│    │                       │                       │           │
│    ▼                       ▼                       ▼           │
│  ┌─────────┐          ┌─────────┐           ┌──────────┐      │
│  │  Chat   │          │  Admin  │           │Knowledge │      │
│  │ Service │◄────────►│ Service │◄─────────►│  Base    │      │
│  └────┬────┘          └────┬────┘           │ Service  │      │
│       │                    │                └────┬─────┘      │
│       │                    │                     │             │
│       │    ┌───────────────┼─────────────────────┘             │
│       │    │               │                                   │
│       ▼    ▼               ▼                                   │
│  ┌─────────────────────────────────┐                           │
│  │      LLM Service (OpenAI)       │                           │
│  └────────────┬────────────────────┘                           │
│               │                                                 │
│               ▼                                                 │
│  ┌─────────────────────────────────┐                           │
│  │         RAG Engine              │                           │
│  │  ┌──────────┐  ┌─────────────┐ │                           │
│  │  │Embedding │  │   Vector    │ │                           │
│  │  │Generator │  │   Search    │ │                           │
│  │  └──────────┘  └─────────────┘ │                           │
│  └─────────────┬───────────────────┘                           │
└────────────────┼───────────────────────────────────────────────┘
                 │
┌────────────────┼───────────────────────────────────────────────┐
│            DATA LAYER                                            │
│                │                                                 │
│    ┌───────────┼──────────────────┐                            │
│    │           │                  │                            │
│    ▼           ▼                  ▼                            │
│  ┌──────┐  ┌──────┐          ┌─────────┐                      │
│  │Postgre│  │Redis │          │ Vector  │                      │
│  │  SQL  │  │Cache │          │   DB    │                      │
│  └───┬───┘  └──────┘          └─────────┘                      │
│      │                                                          │
│  ┌───▼────────────────────────────────┐                        │
│  │         TABLES                     │                        │
│  │  • users                           │                        │
│  │  • conversations                   │                        │
│  │  • messages                        │                        │
│  │  • knowledge_base                  │                        │
│  │  • embeddings                      │                        │
│  │  • analytics                       │                        │
│  │  • chatbot_config                  │                        │
│  └────────────────────────────────────┘                        │
└──────────────────────────────────────────────────────────────────┘
```

## RAG (Retrieval Augmented Generation) Flow

```
┌────────────────────────────────────────────────────────────────┐
│                    RAG PROCESS FLOW                             │
└────────────────────────────────────────────────────────────────┘

1. DOCUMENT INGESTION
   ┌─────────────────────────┐
   │ Admin uploads document  │
   └────────────┬────────────┘
                │
                ▼
   ┌─────────────────────────┐
   │  Extract text content   │
   │  - PDF parsing          │
   │  - HTML cleaning        │
   │  - Format normalization │
   └────────────┬────────────┘
                │
                ▼
   ┌─────────────────────────┐
   │   Chunk into segments   │
   │   - 1000 chars/chunk    │
   │   - 200 chars overlap   │
   │   - Preserve context    │
   └────────────┬────────────┘
                │
                ▼
   ┌─────────────────────────┐
   │  Generate embeddings    │
   │  - OpenAI ada-002       │
   │  - 1536 dimensions      │
   │  - Vector representation│
   └────────────┬────────────┘
                │
                ▼
   ┌─────────────────────────┐
   │  Store in vector DB     │
   │  - PostgreSQL pgvector  │
   │  - Indexed for search   │
   └─────────────────────────┘


2. QUERY PROCESSING
   ┌─────────────────────────┐
   │  User sends question    │
   └────────────┬────────────┘
                │
                ▼
   ┌─────────────────────────┐
   │  Generate query vector  │
   │  - Same embedding model │
   │  - 1536 dimensions      │
   └────────────┬────────────┘
                │
                ▼
   ┌─────────────────────────┐
   │   Similarity search     │
   │   - Cosine similarity   │
   │   - Top K results (5)   │
   │   - Threshold 0.7       │
   └────────────┬────────────┘
                │
                ▼
   ┌─────────────────────────┐
   │  Retrieve documents     │
   │  - Get full text        │
   │  - Include metadata     │
   │  - Sort by relevance    │
   └────────────┬────────────┘
                │
                ▼
   ┌─────────────────────────┐
   │   Build context         │
   │   - Combine docs        │
   │   - Add to prompt       │
   │   - Include citations   │
   └────────────┬────────────┘
                │
                ▼
   ┌─────────────────────────┐
   │    Send to LLM          │
   │    - With context       │
   │    - Generate answer    │
   │    - Include sources    │
   └─────────────────────────┘
```

## Security Architecture

```
┌────────────────────────────────────────────────────────────────┐
│                    SECURITY LAYERS                              │
└────────────────────────────────────────────────────────────────┘

LAYER 1: NETWORK SECURITY
┌─────────────────────────┐
│  CloudFlare / CDN       │  ← DDoS Protection
│  - WAF rules            │  ← Web Application Firewall
│  - Rate limiting        │  ← Basic throttling
└────────────┬────────────┘
             │
             ▼
┌─────────────────────────┐
│  Nginx / Load Balancer  │  ← SSL/TLS Termination
│  - HTTPS only           │  ← Certificate management
│  - Header security      │  ← Security headers
└────────────┬────────────┘

LAYER 2: API SECURITY
             │
             ▼
┌─────────────────────────┐
│  Authentication         │
│  ├─ JWT validation      │  ← Token verification
│  ├─ API key check       │  ← Key authentication
│  └─ Session validation  │  ← Session management
└────────────┬────────────┘
             │
             ▼
┌─────────────────────────┐
│  Rate Limiting          │
│  ├─ Per IP: 100/hr      │  ← IP-based limits
│  ├─ Per User: 50/hr     │  ← User-based limits
│  └─ Per Endpoint        │  ← Endpoint-specific
└────────────┬────────────┘
             │
             ▼
┌─────────────────────────┐
│  Input Validation       │
│  ├─ XSS prevention      │  ← Sanitize HTML
│  ├─ SQL injection       │  ← Parameterized queries
│  ├─ CSRF protection     │  ← Token validation
│  └─ File upload check   │  ← Type/size validation
└────────────┬────────────┘

LAYER 3: DATA SECURITY
             │
             ▼
┌─────────────────────────┐
│  Encryption             │
│  ├─ In transit (TLS)    │  ← HTTPS/WSS
│  ├─ At rest (DB)        │  ← Encrypted storage
│  └─ Sensitive data      │  ← PII encryption
└────────────┬────────────┘
             │
             ▼
┌─────────────────────────┐
│  Database Access        │
│  ├─ Connection pool     │  ← Limited connections
│  ├─ Prepared statements │  ← SQL injection prevention
│  ├─ Row-level security  │  ← Access control
│  └─ Audit logging       │  ← Track all changes
└─────────────────────────┘

LAYER 4: APPLICATION SECURITY
┌─────────────────────────┐
│  Authorization          │
│  ├─ RBAC (roles)        │  ← Role-based access
│  ├─ Permissions check   │  ← Fine-grained control
│  └─ Resource ownership  │  ← User can only access own data
└─────────────────────────┘
```

## Deployment Workflow

```
┌────────────────────────────────────────────────────────────────┐
│                    DEPLOYMENT PIPELINE                          │
└────────────────────────────────────────────────────────────────┘

DEVELOPMENT
┌─────────────┐
│   Git Push  │
└──────┬──────┘
       │
       ▼
┌─────────────────────┐
│  GitHub Actions     │
│  - Lint code        │
│  - Run tests        │
│  - Build artifacts  │
└──────┬──────────────┘
       │
       ▼
STAGING
┌─────────────────────┐
│  Deploy to Staging  │
│  - Test environment │
│  - Integration tests│
│  - Manual QA        │
└──────┬──────────────┘
       │
       │ Approve?
       ▼
PRODUCTION
┌─────────────────────┐
│  Build Docker       │
│  - Backend image    │
│  - Admin image      │
│  - Push to registry │
└──────┬──────────────┘
       │
       ▼
┌─────────────────────┐
│  Deploy to Prod     │
│  - Rolling update   │
│  - Health checks    │
│  - Zero downtime    │
└──────┬──────────────┘
       │
       ▼
┌─────────────────────┐
│  Post-Deploy        │
│  - Run smoke tests  │
│  - Monitor metrics  │
│  - Alert on errors  │
└─────────────────────┘
```

## Monitoring & Observability

```
┌────────────────────────────────────────────────────────────────┐
│                    MONITORING STACK                             │
└────────────────────────────────────────────────────────────────┘

APPLICATION METRICS
┌──────────────────┐
│   Application    │
│   Logs           │
│   (Winston)      │
└────────┬─────────┘
         │
         ▼
┌──────────────────┐     ┌──────────────────┐
│  Elasticsearch   │────►│    Kibana        │
│  (Log storage)   │     │  (Visualization) │
└──────────────────┘     └──────────────────┘

PERFORMANCE METRICS
┌──────────────────┐
│   Prometheus     │
│   - API latency  │
│   - DB queries   │
│   - Cache hits   │
└────────┬─────────┘
         │
         ▼
┌──────────────────┐
│    Grafana       │
│  - Dashboards    │
│  - Alerts        │
│  - Reports       │
└──────────────────┘

ERROR TRACKING
┌──────────────────┐
│     Sentry       │
│  - Exceptions    │
│  - Stack traces  │
│  - User context  │
└──────────────────┘

UPTIME MONITORING
┌──────────────────┐
│   Pingdom /      │
│   UptimeRobot    │
│  - Availability  │
│  - Response time │
└──────────────────┘
```

---

This visual overview provides a comprehensive understanding of the entire system architecture, data flow, security layers, and deployment process!
