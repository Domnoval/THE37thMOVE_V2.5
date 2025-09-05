-- Migration: Add user_creations table
-- Purpose: Store custom mashups and remixes created by users
-- Integration: Enables user portfolios and custom commerce
-- Author: Dev Agent (Story 1.1)
-- Date: 2025-08-29

-- Create user_creations table
CREATE TABLE user_creations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL, -- Nullable for anonymous
  creation_type text NOT NULL CHECK (creation_type IN ('mashup', 'remix')), -- Type of custom creation
  source_artwork_ids uuid[] NOT NULL, -- Array of gallery_items used in creation
  creation_data jsonb NOT NULL, -- Canvas state, blend parameters, modifications
  thumbnail_url text, -- Generated preview image
  print_ready_url text, -- High-resolution file for printing
  is_public boolean DEFAULT false, -- User privacy setting
  created_at timestamp with time zone DEFAULT now()
);

-- Add table and column comments
COMMENT ON TABLE user_creations IS 'Custom mashups and remixes created by users for portfolio and commerce';
COMMENT ON COLUMN user_creations.user_id IS 'Foreign key to auth.users - nullable for anonymous users';
COMMENT ON COLUMN user_creations.creation_type IS 'Enum: mashup (multiple artworks combined) or remix (single artwork modified)';
COMMENT ON COLUMN user_creations.source_artwork_ids IS 'Array of gallery_items UUIDs used as source material';
COMMENT ON COLUMN user_creations.creation_data IS 'JSONB containing canvas state, blend parameters, and modification data';
COMMENT ON COLUMN user_creations.is_public IS 'Privacy setting - controls visibility in public galleries';

-- Create performance indexes for user creation queries
CREATE INDEX idx_user_creations_user ON user_creations(user_id) WHERE user_id IS NOT NULL;
CREATE INDEX idx_user_creations_type ON user_creations(creation_type);
CREATE INDEX idx_user_creations_public ON user_creations(is_public) WHERE is_public = true;
CREATE INDEX idx_user_creations_created ON user_creations(created_at);

-- Create GIN index for source artwork array queries
CREATE INDEX idx_user_creations_source_artworks ON user_creations USING gin(source_artwork_ids);

-- Add constraint to ensure source_artwork_ids array is not empty
ALTER TABLE user_creations ADD CONSTRAINT check_source_artwork_ids_not_empty 
  CHECK (array_length(source_artwork_ids, 1) > 0);