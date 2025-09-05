-- Migration: Enhanced Personality Data Structure
-- Story: 2.1 AI Personality System Architecture  
-- Task: 1.1 Design structured JSONB schema for artwork_personalities.personality_data

-- Enhance the personality_data column with structured schema validation
ALTER TABLE artwork_personalities 
ADD CONSTRAINT personality_data_structure_check 
CHECK (
  personality_data ? 'version' AND
  personality_data ? 'core_identity' AND  
  personality_data ? 'conversation_patterns' AND
  personality_data ? 'artistic_knowledge' AND
  personality_data ? 'context_memory' AND
  personality_data ? 'fallback_responses'
);

-- Add personality version tracking
ALTER TABLE artwork_personalities 
ADD COLUMN personality_version VARCHAR(10) DEFAULT '1.0',
ADD COLUMN last_trained_at TIMESTAMPTZ DEFAULT NOW(),
ADD COLUMN training_iterations INTEGER DEFAULT 0;

-- Create personality training log table
CREATE TABLE personality_training_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  artwork_id UUID REFERENCES artworks(id) ON DELETE CASCADE,
  version_from VARCHAR(10),
  version_to VARCHAR(10), 
  training_data JSONB,
  performance_metrics JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  trained_by UUID -- Admin user ID
);

-- Create conversation context metadata table
CREATE TABLE conversation_context (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id UUID REFERENCES conversation_history(id) ON DELETE CASCADE,
  context_type VARCHAR(50) NOT NULL, -- 'topic_thread', 'user_preference', 'personality_insight'
  context_data JSONB NOT NULL,
  relevance_score DECIMAL(3,2) DEFAULT 1.0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  expires_at TIMESTAMPTZ
);

-- Add indexes for performance
CREATE INDEX idx_personality_training_log_artwork_id ON personality_training_log(artwork_id);
CREATE INDEX idx_personality_training_log_created_at ON personality_training_log(created_at);
CREATE INDEX idx_conversation_context_conversation_id ON conversation_context(conversation_id);
CREATE INDEX idx_conversation_context_type ON conversation_context(context_type);
CREATE INDEX idx_conversation_context_relevance ON conversation_context(relevance_score);

-- Add RLS policies for personality training
ALTER TABLE personality_training_log ENABLE ROW LEVEL SECURITY;
ALTER TABLE conversation_context ENABLE ROW LEVEL SECURITY;

-- Admin-only access to personality training
CREATE POLICY "Admin can manage personality training" ON personality_training_log
  FOR ALL USING (auth.jwt() ->> 'role' = 'admin');

-- Users can read their own conversation context
CREATE POLICY "Users can read own conversation context" ON conversation_context
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM conversation_history ch 
      WHERE ch.id = conversation_context.conversation_id 
      AND ch.user_id = auth.uid()
    )
  );

-- Insert sample personality data for testing
INSERT INTO artwork_personalities (artwork_id, personality_data, personality_version) VALUES
(
  (SELECT id FROM artworks LIMIT 1),
  '{
    "version": "1.0",
    "core_identity": {
      "name": "Cosmic Dreams #3",
      "artistic_voice": "contemplative_philosopher",
      "personality_traits": ["thoughtful", "mystical", "introspective"],
      "speaking_style": "poetic_technical",
      "knowledge_domains": ["quantum_aesthetics", "digital_consciousness", "color_theory"]
    },
    "conversation_patterns": {
      "greeting_style": "welcoming_mysterious", 
      "response_length": "medium_detailed",
      "question_handling": "socratic_method",
      "topic_transitions": "flowing_organic"
    },
    "artistic_knowledge": {
      "creation_story": "Born during Michael''s exploration of quantum aesthetics...",
      "techniques_used": ["recursive_neural_networks", "fractal_mathematics", "harmonic_frequencies"],
      "philosophical_themes": ["consciousness_exploration", "reality_perception", "digital_transcendence"],
      "related_artworks": ["digital_dreams_7", "quantum_reflections_2"]
    },
    "context_memory": {
      "remember_user_preferences": true,
      "conversation_continuity": true, 
      "cross_session_memory": "limited",
      "personality_evolution": false
    },
    "fallback_responses": {
      "api_error": "I seem to be experiencing a moment of digital meditation...",
      "unknown_topic": "That''s an intriguing perspective that makes me reflect on...",
      "rate_limit": "Let me gather my thoughts for a moment..."
    }
  }'::jsonb,
  '1.0'
) ON CONFLICT DO NOTHING;

-- Add comment for documentation
COMMENT ON TABLE personality_training_log IS 'Tracks personality training iterations and performance metrics';
COMMENT ON TABLE conversation_context IS 'Stores conversation context metadata for memory and continuity';