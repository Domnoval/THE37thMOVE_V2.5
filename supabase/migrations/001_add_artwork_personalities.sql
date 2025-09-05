-- Migration: Add artwork_personalities table
-- Purpose: Store AI personality profiles for each artwork with consistent conversational voice
-- Integration: References existing gallery_items table
-- Author: Dev Agent (Story 1.1)
-- Date: 2025-08-29

-- Create artwork_personalities table
CREATE TABLE artwork_personalities (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  gallery_item_id uuid NOT NULL REFERENCES gallery_items(id) ON DELETE CASCADE,
  personality_data jsonb NOT NULL, -- Voice characteristics, knowledge base, conversation style
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now(),
  UNIQUE(gallery_item_id) -- One-to-one relationship with gallery_items
);

-- Add comment for documentation
COMMENT ON TABLE artwork_personalities IS 'AI personality profiles for artworks enabling conversational interactions';
COMMENT ON COLUMN artwork_personalities.personality_data IS 'JSONB containing voice characteristics, knowledge base, and conversation style data';
COMMENT ON COLUMN artwork_personalities.gallery_item_id IS 'Foreign key to gallery_items table - one personality per artwork';

-- Create index for performance optimization
CREATE INDEX idx_artwork_personalities_gallery_item ON artwork_personalities(gallery_item_id);

-- Create updated_at trigger for automatic timestamp management
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_artwork_personalities_updated_at
    BEFORE UPDATE ON artwork_personalities
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();