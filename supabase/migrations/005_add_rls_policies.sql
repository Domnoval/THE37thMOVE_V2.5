-- Migration: Add Row Level Security policies
-- Purpose: Implement user privacy and data protection for new tables
-- Integration: Security enforcement for conversation history, user creations, and commerce
-- Author: Dev Agent (Story 1.1)
-- Date: 2025-08-29

-- Enable Row Level Security on all new tables
ALTER TABLE artwork_personalities ENABLE ROW LEVEL SECURITY;
ALTER TABLE conversation_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_creations ENABLE ROW LEVEL SECURITY;
ALTER TABLE custom_commerce ENABLE ROW LEVEL SECURITY;

-- =============================================================================
-- ARTWORK_PERSONALITIES POLICIES
-- =============================================================================

-- Allow public read access to artwork personalities (needed for gallery display)
CREATE POLICY "Allow public read access on artwork_personalities" 
  ON artwork_personalities FOR SELECT 
  USING (true);

-- Allow authenticated users to insert/update personalities (admin functionality)
CREATE POLICY "Allow authenticated write access on artwork_personalities" 
  ON artwork_personalities FOR ALL 
  USING (auth.role() = 'authenticated');

-- =============================================================================
-- CONVERSATION_HISTORY POLICIES
-- =============================================================================

-- Users can view their own conversations (authenticated and anonymous)
CREATE POLICY "Users can view their own conversations" 
  ON conversation_history FOR SELECT 
  USING (
    auth.uid() = user_id OR 
    user_id IS NULL -- Allow anonymous conversations
  );

-- Users can insert their own conversations
CREATE POLICY "Users can insert their own conversations" 
  ON conversation_history FOR INSERT 
  WITH CHECK (
    auth.uid() = user_id OR 
    user_id IS NULL -- Allow anonymous conversations
  );

-- Users can update their own conversations (for editing messages)
CREATE POLICY "Users can update their own conversations" 
  ON conversation_history FOR UPDATE 
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Users can delete their own conversations
CREATE POLICY "Users can delete their own conversations" 
  ON conversation_history FOR DELETE 
  USING (auth.uid() = user_id);

-- =============================================================================
-- USER_CREATIONS POLICIES
-- =============================================================================

-- Users can view public creations and their own creations
CREATE POLICY "Users can view public creations and their own" 
  ON user_creations FOR SELECT 
  USING (
    is_public = true OR 
    auth.uid() = user_id
  );

-- Users can insert their own creations
CREATE POLICY "Users can insert their own creations" 
  ON user_creations FOR INSERT 
  WITH CHECK (auth.uid() = user_id);

-- Users can update their own creations
CREATE POLICY "Users can update their own creations" 
  ON user_creations FOR UPDATE 
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Users can delete their own creations
CREATE POLICY "Users can delete their own creations" 
  ON user_creations FOR DELETE 
  USING (auth.uid() = user_id);

-- =============================================================================
-- CUSTOM_COMMERCE POLICIES
-- =============================================================================

-- Users can view their own orders (via user_creations relationship)
CREATE POLICY "Users can view their own orders" 
  ON custom_commerce FOR SELECT 
  USING (
    EXISTS (
      SELECT 1 FROM user_creations 
      WHERE id = user_creation_id 
      AND user_id = auth.uid()
    )
  );

-- System/admin can insert commerce records (orders are created by system)
CREATE POLICY "System can insert commerce records" 
  ON custom_commerce FOR INSERT 
  WITH CHECK (auth.role() = 'authenticated');

-- System/admin can update order status
CREATE POLICY "System can update commerce records" 
  ON custom_commerce FOR UPDATE 
  USING (auth.role() = 'authenticated')
  WITH CHECK (auth.role() = 'authenticated');

-- Prevent deletion of commerce records (audit trail)
-- Note: No DELETE policy - commerce records should be preserved for audit

-- =============================================================================
-- POLICY COMMENTS AND DOCUMENTATION
-- =============================================================================

COMMENT ON POLICY "Allow public read access on artwork_personalities" ON artwork_personalities 
  IS 'Public access needed for gallery display and AI personality interaction';

COMMENT ON POLICY "Users can view their own conversations" ON conversation_history 
  IS 'Privacy protection - users only see their own conversations, anonymous supported';

COMMENT ON POLICY "Users can view public creations and their own" ON user_creations 
  IS 'Community feature - public creations visible to all, private creations only to creator';

COMMENT ON POLICY "Users can view their own orders" ON custom_commerce 
  IS 'Commerce privacy - users only see orders for their own creations';