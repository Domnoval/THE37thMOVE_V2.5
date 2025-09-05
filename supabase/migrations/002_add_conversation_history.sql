-- Migration: Add conversation_history table
-- Purpose: Store user conversations with artwork personalities for context and continuity
-- Integration: Links users to specific artwork conversations
-- Author: Dev Agent (Story 1.1)
-- Date: 2025-08-29

-- Create conversation_history table
CREATE TABLE conversation_history (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL, -- Nullable for anonymous users
  artwork_personality_id uuid NOT NULL REFERENCES artwork_personalities(id) ON DELETE CASCADE,
  conversation_thread_id uuid NOT NULL, -- Groups related conversation messages
  message_content text NOT NULL, -- User or AI message content
  message_type text NOT NULL CHECK (message_type IN ('user', 'ai')), -- Message sender type
  created_at timestamp with time zone DEFAULT now()
);

-- Add table and column comments
COMMENT ON TABLE conversation_history IS 'User conversations with artwork personalities for contextual AI interactions';
COMMENT ON COLUMN conversation_history.user_id IS 'Foreign key to auth.users - nullable for anonymous conversations';
COMMENT ON COLUMN conversation_history.artwork_personality_id IS 'Foreign key to artwork_personalities table';
COMMENT ON COLUMN conversation_history.conversation_thread_id IS 'UUID grouping related messages in a conversation thread';
COMMENT ON COLUMN conversation_history.message_type IS 'Enum: user or ai - identifies message sender';

-- Create performance indexes for conversation retrieval
CREATE INDEX idx_conversation_history_thread ON conversation_history(conversation_thread_id);
CREATE INDEX idx_conversation_history_user ON conversation_history(user_id) WHERE user_id IS NOT NULL;
CREATE INDEX idx_conversation_history_artwork ON conversation_history(artwork_personality_id);
CREATE INDEX idx_conversation_history_created ON conversation_history(created_at);

-- Create composite index for efficient thread + time ordering
CREATE INDEX idx_conversation_history_thread_time ON conversation_history(conversation_thread_id, created_at);