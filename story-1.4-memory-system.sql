-- Story 1.4: Advanced AI Features - Conversation Memory System
-- THE37thMOVE Enhanced Database Schema

-- User Session Memory (tracks anonymous and authenticated users)
CREATE TABLE user_sessions (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE, -- null for anonymous
    session_token text UNIQUE NOT NULL, -- for anonymous users
    first_visit timestamp with time zone DEFAULT now(),
    last_active timestamp with time zone DEFAULT now(),
    total_conversations integer DEFAULT 0,
    preferred_topics text[] DEFAULT '{}',
    conversation_style jsonb DEFAULT '{}', -- stores user's preferred interaction style
    created_at timestamp with time zone DEFAULT now()
);

-- Enhanced Conversation History with Memory Context
CREATE TABLE conversation_memory (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    session_id uuid REFERENCES user_sessions(id) ON DELETE CASCADE,
    artwork_id uuid REFERENCES gallery_items(id) ON DELETE CASCADE,
    conversation_id uuid NOT NULL, -- groups related messages
    message_content text NOT NULL,
    message_type text NOT NULL CHECK (message_type IN ('user', 'ai')),
    emotional_tone text, -- detected emotion: happy, curious, contemplative, etc.
    topics_discussed text[] DEFAULT '{}', -- extracted topics from message
    personality_response jsonb, -- AI's personality state during response
    memory_references text[], -- references to previous conversations
    timestamp timestamp with time zone DEFAULT now(),
    
    UNIQUE(conversation_id, timestamp)
);

-- Artwork Personality Evolution (how personalities change over time)
CREATE TABLE personality_evolution (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    artwork_id uuid REFERENCES gallery_items(id) ON DELETE CASCADE,
    personality_version integer NOT NULL DEFAULT 1,
    learned_traits jsonb NOT NULL, -- new traits learned from conversations
    conversation_patterns jsonb NOT NULL, -- patterns observed in user interactions
    topic_expertise jsonb DEFAULT '{}', -- topics the AI has become more knowledgeable about
    interaction_stats jsonb DEFAULT '{}', -- stats about user engagement
    created_at timestamp with time zone DEFAULT now(),
    is_active boolean DEFAULT true,
    
    UNIQUE(artwork_id, personality_version)
);

-- Memory Associations (connections between topics, emotions, users)
CREATE TABLE memory_associations (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    session_id uuid REFERENCES user_sessions(id) ON DELETE CASCADE,
    artwork_id uuid REFERENCES gallery_items(id) ON DELETE CASCADE,
    association_type text NOT NULL, -- 'topic_emotion', 'user_preference', 'context_memory'
    primary_concept text NOT NULL, -- main concept (e.g., 'color_theory')
    secondary_concept text, -- related concept (e.g., 'emotional_response')
    strength_score decimal(3,2) DEFAULT 0.5, -- how strong the association is (0.0-1.0)
    context_data jsonb DEFAULT '{}', -- additional context information
    created_at timestamp with time zone DEFAULT now(),
    last_reinforced timestamp with time zone DEFAULT now()
);

-- Conversation Context Cache (for faster AI response generation)
CREATE TABLE conversation_context (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    session_id uuid REFERENCES user_sessions(id) ON DELETE CASCADE,
    artwork_id uuid REFERENCES gallery_items(id) ON DELETE CASCADE,
    context_summary text NOT NULL, -- summarized conversation context
    key_topics text[] DEFAULT '{}',
    emotional_journey text[] DEFAULT '{}', -- how emotions evolved during conversation
    user_interests jsonb DEFAULT '{}',
    last_updated timestamp with time zone DEFAULT now(),
    expires_at timestamp with time zone DEFAULT (now() + interval '7 days'), -- context expires after 7 days
    
    UNIQUE(session_id, artwork_id)
);

-- Indexes for performance
CREATE INDEX idx_user_sessions_token ON user_sessions(session_token);
CREATE INDEX idx_user_sessions_active ON user_sessions(last_active DESC);
CREATE INDEX idx_conversation_memory_session ON conversation_memory(session_id, timestamp DESC);
CREATE INDEX idx_conversation_memory_artwork ON conversation_memory(artwork_id, timestamp DESC);
CREATE INDEX idx_conversation_memory_topics ON conversation_memory USING gin(topics_discussed);
CREATE INDEX idx_personality_evolution_artwork ON personality_evolution(artwork_id, personality_version DESC);
CREATE INDEX idx_memory_associations_concepts ON memory_associations(primary_concept, secondary_concept);
CREATE INDEX idx_conversation_context_session ON conversation_context(session_id, artwork_id);
CREATE INDEX idx_conversation_context_expires ON conversation_context(expires_at);

-- RLS Policies for Memory System

-- User Sessions - users can only access their own sessions
ALTER TABLE user_sessions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage their own sessions" ON user_sessions
    USING (
        (auth.uid() = user_id) OR 
        (auth.uid() IS NULL AND session_token = current_setting('request.jwt.claims', true)::json->>'session_token')
    );

-- Conversation Memory - users can only access their conversation history
ALTER TABLE conversation_memory ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their conversation memory" ON conversation_memory
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM user_sessions 
            WHERE user_sessions.id = conversation_memory.session_id
            AND (
                (auth.uid() = user_sessions.user_id) OR 
                (auth.uid() IS NULL AND user_sessions.session_token = current_setting('request.jwt.claims', true)::json->>'session_token')
            )
        )
    );

CREATE POLICY "System can insert conversation memory" ON conversation_memory
    FOR INSERT WITH CHECK (true); -- Edge functions can insert with service role

-- Personality Evolution - public read, admin write
ALTER TABLE personality_evolution ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view personality evolution" ON personality_evolution
    FOR SELECT USING (true);

CREATE POLICY "Admin can manage personality evolution" ON personality_evolution
    USING ((auth.jwt() ->> 'email') = 'the37thmover@gmail.com');

-- Memory Associations - user-specific access
ALTER TABLE memory_associations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their memory associations" ON memory_associations
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM user_sessions 
            WHERE user_sessions.id = memory_associations.session_id
            AND (
                (auth.uid() = user_sessions.user_id) OR 
                (auth.uid() IS NULL AND user_sessions.session_token = current_setting('request.jwt.claims', true)::json->>'session_token')
            )
        )
    );

CREATE POLICY "System can manage memory associations" ON memory_associations
    USING (true); -- Edge functions manage with service role

-- Conversation Context - session-based access
ALTER TABLE conversation_context ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can access their conversation context" ON conversation_context
    USING (
        EXISTS (
            SELECT 1 FROM user_sessions 
            WHERE user_sessions.id = conversation_context.session_id
            AND (
                (auth.uid() = user_sessions.user_id) OR 
                (auth.uid() IS NULL AND user_sessions.session_token = current_setting('request.jwt.claims', true)::json->>'session_token')
            )
        )
    );

-- Functions for Memory Management

-- Function to get or create user session
CREATE OR REPLACE FUNCTION get_or_create_user_session(
    p_user_id uuid DEFAULT NULL,
    p_session_token text DEFAULT NULL
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    v_session_id uuid;
BEGIN
    -- Try to find existing session
    IF p_user_id IS NOT NULL THEN
        SELECT id INTO v_session_id 
        FROM user_sessions 
        WHERE user_id = p_user_id 
        ORDER BY last_active DESC 
        LIMIT 1;
    ELSIF p_session_token IS NOT NULL THEN
        SELECT id INTO v_session_id 
        FROM user_sessions 
        WHERE session_token = p_session_token;
    END IF;
    
    -- Create new session if none found
    IF v_session_id IS NULL THEN
        INSERT INTO user_sessions (user_id, session_token, session_token)
        VALUES (p_user_id, COALESCE(p_session_token, gen_random_uuid()::text))
        RETURNING id INTO v_session_id;
    ELSE
        -- Update last active
        UPDATE user_sessions 
        SET last_active = now() 
        WHERE id = v_session_id;
    END IF;
    
    RETURN v_session_id;
END;
$$;

-- Function to clean up expired context
CREATE OR REPLACE FUNCTION cleanup_expired_context()
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    deleted_count integer;
BEGIN
    DELETE FROM conversation_context 
    WHERE expires_at < now();
    
    GET DIAGNOSTICS deleted_count = ROW_COUNT;
    RETURN deleted_count;
END;
$$;

-- Scheduled cleanup (run this periodically)
-- SELECT cron.schedule('cleanup-expired-context', '0 2 * * *', 'SELECT cleanup_expired_context();');

COMMENT ON TABLE user_sessions IS 'Tracks user sessions for conversation memory, supporting both authenticated and anonymous users';
COMMENT ON TABLE conversation_memory IS 'Stores detailed conversation history with emotional context and topic tracking';
COMMENT ON TABLE personality_evolution IS 'Tracks how artwork personalities evolve based on user interactions';
COMMENT ON TABLE memory_associations IS 'Stores learned associations between concepts, emotions, and user preferences';
COMMENT ON TABLE conversation_context IS 'Cached conversation summaries for faster AI response generation';

-- Grant permissions for edge functions
GRANT ALL ON user_sessions TO service_role;
GRANT ALL ON conversation_memory TO service_role;
GRANT ALL ON personality_evolution TO service_role;
GRANT ALL ON memory_associations TO service_role;
GRANT ALL ON conversation_context TO service_role;