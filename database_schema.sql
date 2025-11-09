-- ============================================
-- LLM CHATBOT DATABASE SCHEMA
-- Database: PostgreSQL 15+ (with pgvector)
-- ============================================

-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";
CREATE EXTENSION IF NOT EXISTS "vector"; -- For embeddings

-- ============================================
-- 1. USERS TABLE
-- ============================================
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) UNIQUE NOT NULL,
    name VARCHAR(255),
    password_hash VARCHAR(255), -- For optional user accounts
    role VARCHAR(50) DEFAULT 'user', -- 'admin', 'user', 'guest'
    avatar_url VARCHAR(500),
    preferences JSONB DEFAULT '{}', -- User preferences
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    last_login TIMESTAMP,
    is_active BOOLEAN DEFAULT true,
    metadata JSONB DEFAULT '{}' -- Additional user info
);

CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role ON users(role);
CREATE INDEX idx_users_is_active ON users(is_active);
CREATE INDEX idx_users_created_at ON users(created_at);

-- ============================================
-- 2. CONVERSATIONS TABLE
-- ============================================
CREATE TABLE conversations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    session_id VARCHAR(255) UNIQUE NOT NULL,
    title VARCHAR(500),
    status VARCHAR(50) DEFAULT 'active', -- 'active', 'closed', 'archived'
    context JSONB DEFAULT '{}', -- Conversation context/metadata
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    last_message_at TIMESTAMP,
    message_count INTEGER DEFAULT 0,
    source_page VARCHAR(500), -- Where the chat was initiated
    user_agent TEXT,
    ip_address VARCHAR(45),
    language VARCHAR(10) DEFAULT 'en',
    rating INTEGER CHECK (rating BETWEEN 1 AND 5), -- Overall conversation rating
    tags TEXT[] -- Array of tags for categorization
);

CREATE INDEX idx_conversations_user_id ON conversations(user_id);
CREATE INDEX idx_conversations_session_id ON conversations(session_id);
CREATE INDEX idx_conversations_created_at ON conversations(created_at);
CREATE INDEX idx_conversations_status ON conversations(status);
CREATE INDEX idx_conversations_last_message_at ON conversations(last_message_at);

-- ============================================
-- 3. MESSAGES TABLE
-- ============================================
CREATE TABLE messages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    conversation_id UUID REFERENCES conversations(id) ON DELETE CASCADE,
    role VARCHAR(50) NOT NULL, -- 'user', 'assistant', 'system'
    content TEXT NOT NULL,
    content_type VARCHAR(50) DEFAULT 'text', -- 'text', 'markdown', 'html', 'code'
    tokens_used INTEGER,
    model VARCHAR(100), -- 'gpt-4', 'gpt-3.5-turbo', 'claude-2', etc.
    metadata JSONB DEFAULT '{}', -- Additional message info (citations, sources, etc.)
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    response_time_ms INTEGER, -- Time taken to generate response
    parent_message_id UUID REFERENCES messages(id), -- For threaded conversations
    feedback VARCHAR(50), -- 'positive', 'negative', 'neutral'
    feedback_comment TEXT,
    feedback_timestamp TIMESTAMP,
    is_edited BOOLEAN DEFAULT false,
    edited_at TIMESTAMP
);

CREATE INDEX idx_messages_conversation_id ON messages(conversation_id);
CREATE INDEX idx_messages_created_at ON messages(created_at);
CREATE INDEX idx_messages_role ON messages(role);
CREATE INDEX idx_messages_parent_message_id ON messages(parent_message_id);

-- ============================================
-- 4. KNOWLEDGE BASE TABLE
-- ============================================
CREATE TABLE knowledge_base (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title VARCHAR(500) NOT NULL,
    content TEXT NOT NULL,
    content_hash VARCHAR(64) UNIQUE, -- SHA-256 hash to prevent duplicates
    source VARCHAR(500), -- URL, file name, or source identifier
    source_type VARCHAR(50), -- 'webpage', 'pdf', 'database', 'manual', 'api'
    category VARCHAR(100), -- Category for organization
    metadata JSONB DEFAULT '{}', -- Additional document info
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    last_indexed_at TIMESTAMP,
    view_count INTEGER DEFAULT 0,
    language VARCHAR(10) DEFAULT 'en',
    author VARCHAR(255),
    tags TEXT[] -- Array of tags
);

CREATE INDEX idx_knowledge_base_source_type ON knowledge_base(source_type);
CREATE INDEX idx_knowledge_base_is_active ON knowledge_base(is_active);
CREATE INDEX idx_knowledge_base_content_hash ON knowledge_base(content_hash);
CREATE INDEX idx_knowledge_base_category ON knowledge_base(category);
CREATE INDEX idx_knowledge_base_tags ON knowledge_base USING GIN(tags);

-- Full text search index
CREATE INDEX idx_knowledge_base_content_search ON knowledge_base USING GIN(to_tsvector('english', content));
CREATE INDEX idx_knowledge_base_title_search ON knowledge_base USING GIN(to_tsvector('english', title));

-- ============================================
-- 5. EMBEDDINGS TABLE
-- ============================================
CREATE TABLE embeddings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    knowledge_base_id UUID REFERENCES knowledge_base(id) ON DELETE CASCADE,
    chunk_text TEXT NOT NULL,
    chunk_index INTEGER NOT NULL, -- Position in the document
    chunk_size INTEGER, -- Number of characters
    embedding_vector VECTOR(1536), -- OpenAI ada-002 embeddings (1536 dimensions)
    model VARCHAR(100) DEFAULT 'text-embedding-ada-002',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    token_count INTEGER
);

CREATE INDEX idx_embeddings_knowledge_base_id ON embeddings(knowledge_base_id);
-- Vector similarity search index (using IVFFlat for better performance)
CREATE INDEX idx_embeddings_vector ON embeddings USING ivfflat (embedding_vector vector_cosine_ops) WITH (lists = 100);

-- ============================================
-- 6. CHATBOT CONFIG TABLE
-- ============================================
CREATE TABLE chatbot_config (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    key VARCHAR(255) UNIQUE NOT NULL,
    value JSONB NOT NULL,
    description TEXT,
    category VARCHAR(100), -- 'llm', 'ui', 'security', 'general', 'rag'
    is_active BOOLEAN DEFAULT true,
    is_public BOOLEAN DEFAULT false, -- Can be accessed by frontend
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    created_by UUID REFERENCES users(id)
);

CREATE INDEX idx_chatbot_config_key ON chatbot_config(key);
CREATE INDEX idx_chatbot_config_category ON chatbot_config(category);
CREATE INDEX idx_chatbot_config_is_active ON chatbot_config(is_active);

-- ============================================
-- 7. ANALYTICS TABLE
-- ============================================
CREATE TABLE analytics (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    event_type VARCHAR(100) NOT NULL, -- 'chat_started', 'message_sent', 'feedback_given', etc.
    conversation_id UUID REFERENCES conversations(id) ON DELETE SET NULL,
    user_id UUID REFERENCES users(id) ON DELETE SET NULL,
    event_data JSONB DEFAULT '{}',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    session_id VARCHAR(255),
    page_url VARCHAR(500),
    referrer VARCHAR(500),
    device_type VARCHAR(50), -- 'desktop', 'mobile', 'tablet'
    browser VARCHAR(100),
    os VARCHAR(100)
);

CREATE INDEX idx_analytics_event_type ON analytics(event_type);
CREATE INDEX idx_analytics_created_at ON analytics(created_at);
CREATE INDEX idx_analytics_conversation_id ON analytics(conversation_id);
CREATE INDEX idx_analytics_user_id ON analytics(user_id);
CREATE INDEX idx_analytics_session_id ON analytics(session_id);

-- Partition by month for better performance (optional)
-- CREATE TABLE analytics_2025_11 PARTITION OF analytics
-- FOR VALUES FROM ('2025-11-01') TO ('2025-12-01');

-- ============================================
-- 8. API KEYS TABLE
-- ============================================
CREATE TABLE api_keys (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    key_hash VARCHAR(255) UNIQUE NOT NULL, -- Hashed API key (bcrypt/sha256)
    key_prefix VARCHAR(20), -- First few characters for identification (e.g., "sk_live_abc")
    name VARCHAR(255) NOT NULL,
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    permissions JSONB DEFAULT '[]', -- Array of allowed endpoints/actions
    rate_limit INTEGER DEFAULT 1000, -- Requests per hour
    is_active BOOLEAN DEFAULT true,
    expires_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    last_used_at TIMESTAMP,
    usage_count INTEGER DEFAULT 0
);

CREATE INDEX idx_api_keys_key_hash ON api_keys(key_hash);
CREATE INDEX idx_api_keys_user_id ON api_keys(user_id);
CREATE INDEX idx_api_keys_is_active ON api_keys(is_active);
CREATE INDEX idx_api_keys_key_prefix ON api_keys(key_prefix);

-- ============================================
-- 9. RATE LIMITS TABLE
-- ============================================
CREATE TABLE rate_limits (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    identifier VARCHAR(255) NOT NULL, -- IP address, user ID, or API key
    identifier_type VARCHAR(50) NOT NULL, -- 'ip', 'user', 'api_key'
    endpoint VARCHAR(255),
    request_count INTEGER DEFAULT 1,
    window_start TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    window_duration_seconds INTEGER DEFAULT 3600, -- 1 hour
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_rate_limits_identifier ON rate_limits(identifier, identifier_type);
CREATE INDEX idx_rate_limits_window_start ON rate_limits(window_start);

-- ============================================
-- 10. CONVERSATION SHARING TABLE
-- ============================================
CREATE TABLE conversation_shares (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    conversation_id UUID REFERENCES conversations(id) ON DELETE CASCADE,
    share_token VARCHAR(255) UNIQUE NOT NULL,
    created_by UUID REFERENCES users(id) ON DELETE SET NULL,
    is_public BOOLEAN DEFAULT false,
    expires_at TIMESTAMP,
    view_count INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_conversation_shares_share_token ON conversation_shares(share_token);
CREATE INDEX idx_conversation_shares_conversation_id ON conversation_shares(conversation_id);

-- ============================================
-- 11. TRAINING DATA TABLE (for fine-tuning)
-- ============================================
CREATE TABLE training_data (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    conversation_id UUID REFERENCES conversations(id) ON DELETE SET NULL,
    message_id UUID REFERENCES messages(id) ON DELETE CASCADE,
    prompt TEXT NOT NULL,
    completion TEXT NOT NULL,
    quality_score DECIMAL(3,2), -- 0.00 to 1.00
    is_approved BOOLEAN DEFAULT false,
    approved_by UUID REFERENCES users(id),
    approved_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    metadata JSONB DEFAULT '{}'
);

CREATE INDEX idx_training_data_is_approved ON training_data(is_approved);
CREATE INDEX idx_training_data_quality_score ON training_data(quality_score);

-- ============================================
-- 12. INTENT DETECTION TABLE
-- ============================================
CREATE TABLE intents (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) UNIQUE NOT NULL,
    description TEXT,
    examples TEXT[], -- Array of example phrases
    action VARCHAR(255), -- Handler function or endpoint
    confidence_threshold DECIMAL(3,2) DEFAULT 0.75,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_intents_name ON intents(name);
CREATE INDEX idx_intents_is_active ON intents(is_active);

-- ============================================
-- 13. MESSAGE INTENTS (detected intents)
-- ============================================
CREATE TABLE message_intents (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    message_id UUID REFERENCES messages(id) ON DELETE CASCADE,
    intent_id UUID REFERENCES intents(id) ON DELETE CASCADE,
    confidence DECIMAL(3,2), -- 0.00 to 1.00
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_message_intents_message_id ON message_intents(message_id);
CREATE INDEX idx_message_intents_intent_id ON message_intents(intent_id);

-- ============================================
-- DEFAULT CONFIGURATION DATA
-- ============================================

INSERT INTO chatbot_config (key, value, description, category, is_public) VALUES
-- LLM Configuration
('llm_model', '"gpt-3.5-turbo"', 'Default LLM model to use', 'llm', false),
('llm_fallback_model', '"gpt-3.5-turbo"', 'Fallback model if primary fails', 'llm', false),
('max_tokens', '2000', 'Maximum tokens per response', 'llm', false),
('temperature', '0.7', 'LLM temperature setting (0.0-2.0)', 'llm', false),
('top_p', '1.0', 'Nucleus sampling parameter', 'llm', false),
('frequency_penalty', '0.0', 'Frequency penalty (-2.0 to 2.0)', 'llm', false),
('presence_penalty', '0.0', 'Presence penalty (-2.0 to 2.0)', 'llm', false),

-- System Prompts
('system_prompt', '"You are a helpful AI assistant with access to the company knowledge base. Provide accurate, concise, and friendly responses. Always cite your sources when referencing company documentation."', 'System prompt for the LLM', 'llm', false),
('greeting_message', '"Hello! How can I help you today?"', 'Initial greeting message', 'ui', true),
('offline_message', '"Sorry, I am currently offline. Please try again later."', 'Message shown when offline', 'ui', true),

-- RAG Configuration
('rag_enabled', 'true', 'Enable Retrieval Augmented Generation', 'rag', false),
('rag_top_k', '5', 'Number of documents to retrieve', 'rag', false),
('rag_similarity_threshold', '0.7', 'Minimum similarity score (0.0-1.0)', 'rag', false),
('chunk_size', '1000', 'Size of text chunks for embedding', 'rag', false),
('chunk_overlap', '200', 'Overlap between chunks', 'rag', false),

-- UI Configuration
('widget_theme', '{"primaryColor": "#007bff", "secondaryColor": "#6c757d", "position": "bottom-right", "borderRadius": "8px", "fontFamily": "Arial, sans-serif"}', 'Widget appearance settings', 'ui', true),
('widget_title', '"Chat with us"', 'Widget header title', 'ui', true),
('widget_subtitle', '"We typically reply in a few minutes"', 'Widget header subtitle', 'ui', true),
('show_branding', 'true', 'Show "Powered by" branding', 'ui', true),
('enable_file_upload', 'false', 'Allow users to upload files', 'ui', false),
('enable_voice_input', 'false', 'Enable voice input', 'ui', false),
('max_message_length', '2000', 'Maximum characters per message', 'ui', true),

-- Security Configuration
('rate_limit_messages_per_hour', '50', 'Messages per hour per user', 'security', false),
('rate_limit_messages_per_minute', '10', 'Messages per minute per user', 'security', false),
('enable_profanity_filter', 'true', 'Filter profanity in messages', 'security', false),
('enable_spam_detection', 'true', 'Detect and block spam', 'security', false),
('allowed_origins', '["*"]', 'CORS allowed origins (array)', 'security', false),
('session_timeout_minutes', '30', 'Session timeout in minutes', 'security', false),

-- Analytics
('enable_analytics', 'true', 'Enable analytics tracking', 'general', false),
('track_ip_addresses', 'false', 'Store IP addresses (GDPR consideration)', 'general', false),

-- Conversation Management
('auto_archive_days', '90', 'Auto-archive conversations after X days', 'general', false),
('conversation_history_limit', '100', 'Maximum messages to return in history', 'general', false),
('enable_conversation_branching', 'false', 'Allow conversation branching', 'general', false);

-- ============================================
-- DEFAULT INTENTS
-- ============================================

INSERT INTO intents (name, description, examples, action, confidence_threshold) VALUES
('greeting', 'User is greeting', ARRAY['hello', 'hi', 'hey', 'good morning', 'good afternoon'], 'handle_greeting', 0.80),
('farewell', 'User is saying goodbye', ARRAY['bye', 'goodbye', 'see you', 'talk later'], 'handle_farewell', 0.80),
('help', 'User needs help', ARRAY['help', 'i need help', 'can you help me', 'assist me'], 'handle_help', 0.75),
('product_inquiry', 'Product related question', ARRAY['tell me about', 'what is', 'product info', 'features'], 'handle_product_inquiry', 0.70),
('pricing', 'Pricing related question', ARRAY['how much', 'price', 'cost', 'pricing'], 'handle_pricing', 0.75),
('support', 'Technical support request', ARRAY['not working', 'error', 'problem', 'issue', 'broken'], 'handle_support', 0.70);

-- ============================================
-- TRIGGER FUNCTIONS
-- ============================================

-- Update updated_at timestamp automatically
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply to tables
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_conversations_updated_at BEFORE UPDATE ON conversations
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_knowledge_base_updated_at BEFORE UPDATE ON knowledge_base
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_chatbot_config_updated_at BEFORE UPDATE ON chatbot_config
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Update conversation message count and last_message_at
CREATE OR REPLACE FUNCTION update_conversation_stats()
RETURNS TRIGGER AS $$
BEGIN
    IF TG_OP = 'INSERT' THEN
        UPDATE conversations 
        SET message_count = message_count + 1,
            last_message_at = NEW.created_at,
            updated_at = CURRENT_TIMESTAMP
        WHERE id = NEW.conversation_id;
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_conversation_stats_trigger AFTER INSERT ON messages
    FOR EACH ROW EXECUTE FUNCTION update_conversation_stats();

-- ============================================
-- USEFUL VIEWS
-- ============================================

-- Active conversations with latest message
CREATE VIEW active_conversations_summary AS
SELECT 
    c.id,
    c.session_id,
    c.title,
    c.created_at,
    c.last_message_at,
    c.message_count,
    c.rating,
    u.email as user_email,
    u.name as user_name,
    (SELECT content FROM messages WHERE conversation_id = c.id ORDER BY created_at DESC LIMIT 1) as last_message
FROM conversations c
LEFT JOIN users u ON c.user_id = u.id
WHERE c.status = 'active'
ORDER BY c.last_message_at DESC;

-- Daily analytics summary
CREATE VIEW daily_analytics AS
SELECT 
    DATE(created_at) as date,
    event_type,
    COUNT(*) as event_count,
    COUNT(DISTINCT session_id) as unique_sessions,
    COUNT(DISTINCT user_id) as unique_users
FROM analytics
GROUP BY DATE(created_at), event_type
ORDER BY date DESC, event_count DESC;

-- Popular knowledge base articles
CREATE VIEW popular_knowledge_articles AS
SELECT 
    id,
    title,
    category,
    view_count,
    created_at,
    (SELECT COUNT(*) FROM embeddings WHERE knowledge_base_id = knowledge_base.id) as chunk_count
FROM knowledge_base
WHERE is_active = true
ORDER BY view_count DESC;

-- ============================================
-- PERFORMANCE INDEXES FOR COMMON QUERIES
-- ============================================

-- Composite index for conversation listing
CREATE INDEX idx_conversations_user_status_date ON conversations(user_id, status, created_at DESC);

-- Composite index for message retrieval
CREATE INDEX idx_messages_conv_created ON messages(conversation_id, created_at ASC);

-- Index for analytics queries
CREATE INDEX idx_analytics_date_type ON analytics(DATE(created_at), event_type);

-- ============================================
-- DATABASE FUNCTIONS FOR COMMON OPERATIONS
-- ============================================

-- Function to search knowledge base with full-text search
CREATE OR REPLACE FUNCTION search_knowledge_base(search_query TEXT, result_limit INTEGER DEFAULT 10)
RETURNS TABLE (
    id UUID,
    title VARCHAR,
    content TEXT,
    source VARCHAR,
    rank REAL
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        kb.id,
        kb.title,
        kb.content,
        kb.source,
        ts_rank(to_tsvector('english', kb.content), plainto_tsquery('english', search_query)) as rank
    FROM knowledge_base kb
    WHERE kb.is_active = true
    AND to_tsvector('english', kb.content) @@ plainto_tsquery('english', search_query)
    ORDER BY rank DESC
    LIMIT result_limit;
END;
$$ LANGUAGE plpgsql;

-- Function to get conversation with messages
CREATE OR REPLACE FUNCTION get_conversation_with_messages(conv_id UUID)
RETURNS JSON AS $$
DECLARE
    result JSON;
BEGIN
    SELECT json_build_object(
        'conversation', row_to_json(c.*),
        'messages', (
            SELECT json_agg(row_to_json(m.*) ORDER BY m.created_at ASC)
            FROM messages m
            WHERE m.conversation_id = conv_id
        )
    ) INTO result
    FROM conversations c
    WHERE c.id = conv_id;
    
    RETURN result;
END;
$$ LANGUAGE plpgsql;

-- ============================================
-- CLEANUP PROCEDURES
-- ============================================

-- Archive old conversations
CREATE OR REPLACE FUNCTION archive_old_conversations(days_old INTEGER DEFAULT 90)
RETURNS INTEGER AS $$
DECLARE
    archived_count INTEGER;
BEGIN
    UPDATE conversations
    SET status = 'archived'
    WHERE status = 'closed'
    AND updated_at < CURRENT_TIMESTAMP - (days_old || ' days')::INTERVAL;
    
    GET DIAGNOSTICS archived_count = ROW_COUNT;
    RETURN archived_count;
END;
$$ LANGUAGE plpgsql;

-- Delete old analytics data
CREATE OR REPLACE FUNCTION cleanup_old_analytics(days_old INTEGER DEFAULT 365)
RETURNS INTEGER AS $$
DECLARE
    deleted_count INTEGER;
BEGIN
    DELETE FROM analytics
    WHERE created_at < CURRENT_TIMESTAMP - (days_old || ' days')::INTERVAL;
    
    GET DIAGNOSTICS deleted_count = ROW_COUNT;
    RETURN deleted_count;
END;
$$ LANGUAGE plpgsql;

-- ============================================
-- GRANTS (Adjust based on your needs)
-- ============================================

-- Create application user (run as admin)
-- CREATE USER chatbot_app WITH PASSWORD 'your_secure_password';
-- GRANT CONNECT ON DATABASE your_database TO chatbot_app;
-- GRANT USAGE ON SCHEMA public TO chatbot_app;
-- GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO chatbot_app;
-- GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO chatbot_app;

-- ============================================
-- VACUUM AND MAINTENANCE
-- ============================================

-- Run periodically for optimization
-- VACUUM ANALYZE;
-- REINDEX DATABASE your_database;

-- ============================================
-- END OF SCHEMA
-- ============================================
