# Database Entity Relationship Diagram

## Visual Database Schema

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                         LLM CHATBOT DATABASE SCHEMA                          │
└─────────────────────────────────────────────────────────────────────────────┘

┌──────────────────────┐
│       USERS          │
├──────────────────────┤
│ PK id (UUID)         │
│    email (VARCHAR)   │◄─────────┐
│    name (VARCHAR)    │          │
│    password_hash     │          │
│    role (VARCHAR)    │          │
│    is_active (BOOL)  │          │
│    created_at        │          │
│    updated_at        │          │
│    metadata (JSONB)  │          │
└──────────────────────┘          │
                                  │
                                  │ FK user_id
                                  │
┌──────────────────────────────┐  │
│     CONVERSATIONS            │  │
├──────────────────────────────┤  │
│ PK id (UUID)                 │  │
│ UK session_id (VARCHAR)      │  │
│ FK user_id (UUID)            ├──┘
│    title (VARCHAR)           │
│    status (VARCHAR)          │
│    context (JSONB)           │
│    message_count (INT)       │
│    source_page (VARCHAR)     │
│    last_message_at (TIMESTAMP)│
│    created_at (TIMESTAMP)    │
│    rating (INT)              │◄─────────────┐
│    tags (TEXT[])             │              │
└──────────────────────────────┘              │
         │                                    │
         │ FK conversation_id                │
         │                                    │
         ▼                                    │
┌──────────────────────────────┐              │
│        MESSAGES              │              │
├──────────────────────────────┤              │
│ PK id (UUID)                 │              │
│ FK conversation_id (UUID)    │              │
│ FK parent_message_id (UUID)  │  (self-ref) │
│    role (VARCHAR)            │              │
│    content (TEXT)            │              │
│    content_type (VARCHAR)    │              │
│    tokens_used (INT)         │              │
│    model (VARCHAR)           │              │
│    response_time_ms (INT)    │              │
│    feedback (VARCHAR)        │              │
│    feedback_comment (TEXT)   │              │
│    created_at (TIMESTAMP)    │              │
│    metadata (JSONB)          │              │
└──────────────────────────────┘              │
         │                                    │
         │ FK message_id                      │
         │                                    │
         ▼                                    │
┌──────────────────────────────┐              │
│    MESSAGE_INTENTS           │              │
├──────────────────────────────┤              │
│ PK id (UUID)                 │              │
│ FK message_id (UUID)         │              │
│ FK intent_id (UUID)          ├──┐           │
│    confidence (DECIMAL)      │  │           │
└──────────────────────────────┘  │           │
                                  │           │
                                  │           │
┌──────────────────────────────┐  │           │
│        INTENTS               │  │           │
├──────────────────────────────┤  │           │
│ PK id (UUID)                 │◄─┘           │
│ UK name (VARCHAR)            │              │
│    description (TEXT)        │              │
│    examples (TEXT[])         │              │
│    action (VARCHAR)          │              │
│    confidence_threshold      │              │
│    is_active (BOOL)          │              │
└──────────────────────────────┘              │
                                              │
┌──────────────────────────────┐              │
│     KNOWLEDGE_BASE           │              │
├──────────────────────────────┤              │
│ PK id (UUID)                 │              │
│ UK content_hash (VARCHAR)    │              │
│    title (VARCHAR)           │              │
│    content (TEXT)            │              │
│    source (VARCHAR)          │              │
│    source_type (VARCHAR)     │              │
│    category (VARCHAR)        │              │
│    is_active (BOOL)          │              │
│    created_at (TIMESTAMP)    │              │
│    last_indexed_at (TS)      │◄────────┐    │
│    tags (TEXT[])             │         │    │
│    metadata (JSONB)          │         │    │
└──────────────────────────────┘         │    │
         │                               │    │
         │ FK knowledge_base_id          │    │
         │                               │    │
         ▼                               │    │
┌──────────────────────────────┐         │    │
│       EMBEDDINGS             │         │    │
├──────────────────────────────┤         │    │
│ PK id (UUID)                 │         │    │
│ FK knowledge_base_id (UUID)  ├─────────┘    │
│    chunk_text (TEXT)         │              │
│    chunk_index (INT)         │              │
│    embedding_vector          │              │
│      VECTOR(1536)            │              │
│    model (VARCHAR)           │              │
│    token_count (INT)         │              │
│    created_at (TIMESTAMP)    │              │
└──────────────────────────────┘              │
                                              │
┌──────────────────────────────┐              │
│     CHATBOT_CONFIG           │              │
├──────────────────────────────┤              │
│ PK id (UUID)                 │              │
│ UK key (VARCHAR)             │              │
│    value (JSONB)             │              │
│    description (TEXT)        │              │
│    category (VARCHAR)        │              │
│    is_active (BOOL)          │              │
│    is_public (BOOL)          │              │
│    created_at (TIMESTAMP)    │              │
└──────────────────────────────┘              │
                                              │
┌──────────────────────────────┐              │
│        ANALYTICS             │              │
├──────────────────────────────┤              │
│ PK id (UUID)                 │              │
│ FK conversation_id (UUID)    ├──────────────┘
│ FK user_id (UUID)            │
│    event_type (VARCHAR)      │
│    event_data (JSONB)        │
│    session_id (VARCHAR)      │
│    page_url (VARCHAR)        │
│    device_type (VARCHAR)     │
│    created_at (TIMESTAMP)    │
└──────────────────────────────┘

┌──────────────────────────────┐
│        API_KEYS              │
├──────────────────────────────┤
│ PK id (UUID)                 │
│ UK key_hash (VARCHAR)        │
│ FK user_id (UUID)            │
│    key_prefix (VARCHAR)      │
│    name (VARCHAR)            │
│    permissions (JSONB)       │
│    rate_limit (INT)          │
│    is_active (BOOL)          │
│    expires_at (TIMESTAMP)    │
│    last_used_at (TIMESTAMP)  │
└──────────────────────────────┘

┌──────────────────────────────┐
│    CONVERSATION_SHARES       │
├──────────────────────────────┤
│ PK id (UUID)                 │
│ FK conversation_id (UUID)    │
│ UK share_token (VARCHAR)     │
│ FK created_by (UUID)         │
│    is_public (BOOL)          │
│    expires_at (TIMESTAMP)    │
│    view_count (INT)          │
└──────────────────────────────┘

┌──────────────────────────────┐
│     TRAINING_DATA            │
├──────────────────────────────┤
│ PK id (UUID)                 │
│ FK conversation_id (UUID)    │
│ FK message_id (UUID)         │
│    prompt (TEXT)             │
│    completion (TEXT)         │
│    quality_score (DECIMAL)   │
│    is_approved (BOOL)        │
│    approved_by (UUID)        │
│    approved_at (TIMESTAMP)   │
└──────────────────────────────┘

┌──────────────────────────────┐
│       RATE_LIMITS            │
├──────────────────────────────┤
│ PK id (UUID)                 │
│    identifier (VARCHAR)      │
│    identifier_type (VARCHAR) │
│    endpoint (VARCHAR)        │
│    request_count (INT)       │
│    window_start (TIMESTAMP)  │
│    window_duration_seconds   │
└──────────────────────────────┘
```

## Key Relationships

1. **users → conversations** (1:N)
   - One user can have multiple conversations
   
2. **conversations → messages** (1:N)
   - One conversation contains multiple messages
   
3. **messages → message_intents** (1:N)
   - One message can match multiple intents
   
4. **intents → message_intents** (1:N)
   - One intent can be detected in multiple messages
   
5. **knowledge_base → embeddings** (1:N)
   - One document is split into multiple embedded chunks
   
6. **conversations → analytics** (1:N)
   - Multiple analytics events per conversation
   
7. **messages → messages** (self-referential)
   - For threaded/branching conversations

## Indexes for Performance

### Primary Indexes (automatically created on PK/UK)
- All `id` columns (UUID primary keys)
- `users.email`, `conversations.session_id`
- `knowledge_base.content_hash`, `api_keys.key_hash`

### Secondary Indexes (for common queries)
```sql
-- Conversation queries
CREATE INDEX idx_conversations_user_status_date 
  ON conversations(user_id, status, created_at DESC);

-- Message retrieval
CREATE INDEX idx_messages_conv_created 
  ON messages(conversation_id, created_at ASC);

-- Full-text search on knowledge base
CREATE INDEX idx_knowledge_base_content_search 
  ON knowledge_base USING GIN(to_tsvector('english', content));

-- Vector similarity search
CREATE INDEX idx_embeddings_vector 
  ON embeddings USING ivfflat (embedding_vector vector_cosine_ops);

-- Analytics queries
CREATE INDEX idx_analytics_date_type 
  ON analytics(DATE(created_at), event_type);
```

## Data Flow Examples

### 1. User Sends Message
```
1. Client sends message → Backend API
2. API validates session → conversations table
3. Insert user message → messages table
4. Perform RAG search → embeddings table (vector search)
5. Retrieve context → knowledge_base table
6. Call OpenAI API with context
7. Insert assistant response → messages table
8. Track analytics → analytics table
9. Return response to client
```

### 2. Knowledge Base Upload
```
1. Admin uploads document → Backend API
2. Process document (PDF/text extraction)
3. Insert document → knowledge_base table
4. Split into chunks (1000 chars with 200 overlap)
5. Generate embeddings (OpenAI API)
6. Insert embeddings → embeddings table
7. Create vector index for fast search
```

### 3. Analytics Query
```
1. Admin dashboard requests stats
2. Aggregate from analytics table
3. Join with conversations table
4. Join with messages table
5. Calculate metrics (avg response time, satisfaction)
6. Return formatted data
```

## Storage Estimates

### For 10,000 conversations/month:

| Table | Rows | Size/Row | Total |
|-------|------|----------|-------|
| conversations | 10,000 | ~2 KB | 20 MB |
| messages | 100,000 | ~1 KB | 100 MB |
| embeddings | 50,000 | ~6 KB | 300 MB |
| analytics | 200,000 | ~0.5 KB | 100 MB |
| **Total** | | | **~520 MB/month** |

**Annual growth:** ~6 GB per year (with compression and archiving)

## Maintenance Procedures

### Regular Tasks

```sql
-- Archive old conversations (run monthly)
SELECT archive_old_conversations(90); -- 90 days old

-- Clean up analytics (run quarterly)
SELECT cleanup_old_analytics(365); -- 1 year old

-- Vacuum and analyze (run weekly)
VACUUM ANALYZE;

-- Reindex for performance (run monthly)
REINDEX DATABASE chatbot_db;
```

### Backup Strategy

```bash
# Daily backup
pg_dump chatbot_db > backup_$(date +%Y%m%d).sql

# Weekly full backup with compression
pg_dump -Fc chatbot_db > backup_$(date +%Y%m%d).dump

# Restore from backup
pg_restore -d chatbot_db backup_20251109.dump
```

## Security Best Practices

1. **Never store plain passwords** - Always use bcrypt hashing
2. **Hash API keys** - Store only hashed versions in api_keys table
3. **Encrypt sensitive data** - Use PGP for PII if required
4. **Regular backups** - Automated daily backups with offsite storage
5. **Access control** - Use row-level security (RLS) for multi-tenancy
6. **Audit logging** - Track all admin actions in analytics table
7. **Rate limiting** - Enforce limits via rate_limits table

## Scaling Considerations

### Read Replicas
- Create read replicas for analytics queries
- Route dashboard queries to replicas
- Keep write operations on primary

### Partitioning
```sql
-- Partition analytics by month for better performance
CREATE TABLE analytics_2025_11 PARTITION OF analytics
FOR VALUES FROM ('2025-11-01') TO ('2025-12-01');
```

### Connection Pooling
- Use PgBouncer for connection pooling
- Recommended: 25-50 connections per backend instance

### Caching
- Cache frequent queries in Redis
- Cache TTL: 5 minutes for analytics, 1 hour for configs
