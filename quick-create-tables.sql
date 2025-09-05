-- Quick table creation for THE37thMOVE
-- Run this in your Supabase SQL Editor

-- Create gallery_items table
CREATE TABLE gallery_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text,
  image_url text,
  artist_name text DEFAULT 'Michael',
  price decimal(10,2),
  category text DEFAULT 'digital_art',
  tags text[] DEFAULT '{}',
  is_available boolean DEFAULT true,
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now()
);

-- Create artwork_personalities table  
CREATE TABLE artwork_personalities (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  gallery_item_id uuid NOT NULL REFERENCES gallery_items(id) ON DELETE CASCADE,
  personality_data jsonb NOT NULL,
  personality_version text DEFAULT '1.0',
  last_trained_at timestamp with time zone DEFAULT now(),
  training_iterations integer DEFAULT 0,
  is_active boolean DEFAULT true,
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now(),
  UNIQUE(gallery_item_id)
);

-- Create conversation_history table
CREATE TABLE conversation_history (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  gallery_item_id uuid NOT NULL REFERENCES gallery_items(id) ON DELETE CASCADE,
  user_id uuid,
  session_id text,
  message text NOT NULL,
  response text,
  message_count integer DEFAULT 1,
  created_at timestamp with time zone DEFAULT now()
);

-- Add indexes for performance
CREATE INDEX idx_gallery_items_category ON gallery_items(category);
CREATE INDEX idx_gallery_items_available ON gallery_items(is_available);
CREATE INDEX idx_artwork_personalities_gallery_item ON artwork_personalities(gallery_item_id);
CREATE INDEX idx_conversation_history_gallery_item ON conversation_history(gallery_item_id);

-- Enable RLS (Row Level Security)
ALTER TABLE gallery_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE artwork_personalities ENABLE ROW LEVEL SECURITY;
ALTER TABLE conversation_history ENABLE ROW LEVEL SECURITY;

-- Create policies for public access
CREATE POLICY "Anyone can view gallery items" ON gallery_items FOR SELECT USING (true);
CREATE POLICY "Anyone can insert gallery items" ON gallery_items FOR INSERT WITH CHECK (true);

CREATE POLICY "Anyone can view personalities" ON artwork_personalities FOR SELECT USING (true);
CREATE POLICY "Anyone can insert personalities" ON artwork_personalities FOR INSERT WITH CHECK (true);

CREATE POLICY "Anyone can view conversations" ON conversation_history FOR SELECT USING (true);
CREATE POLICY "Anyone can insert conversations" ON conversation_history FOR INSERT WITH CHECK (true);

-- Add comments
COMMENT ON TABLE gallery_items IS 'Main artwork gallery items for THE37thMOVE';
COMMENT ON TABLE artwork_personalities IS 'AI personalities for conversational artworks';
COMMENT ON TABLE conversation_history IS 'Chat history between users and artworks';