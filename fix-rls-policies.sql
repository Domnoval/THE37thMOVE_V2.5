-- Fix RLS policies for THE37thMOVE - Allow anonymous uploads
-- Run this in Supabase SQL Editor

-- Drop existing restrictive policies
DROP POLICY IF EXISTS "Anyone can insert gallery items" ON gallery_items;
DROP POLICY IF EXISTS "Anyone can insert personalities" ON artwork_personalities;

-- Create more permissive policies for public gallery
CREATE POLICY "Public can insert gallery items" ON gallery_items
  FOR INSERT 
  WITH CHECK (true);

CREATE POLICY "Public can view gallery items" ON gallery_items
  FOR SELECT 
  USING (true);

CREATE POLICY "Public can update gallery items" ON gallery_items
  FOR UPDATE 
  USING (true);

CREATE POLICY "Public can insert personalities" ON artwork_personalities
  FOR INSERT 
  WITH CHECK (true);

CREATE POLICY "Public can view personalities" ON artwork_personalities
  FOR SELECT 
  USING (true);

CREATE POLICY "Public can update personalities" ON artwork_personalities
  FOR UPDATE 
  USING (true);

-- Also fix conversation history policies
DROP POLICY IF EXISTS "Anyone can insert conversations" ON conversation_history;

CREATE POLICY "Public can insert conversations" ON conversation_history
  FOR INSERT 
  WITH CHECK (true);

CREATE POLICY "Public can view conversations" ON conversation_history
  FOR SELECT 
  USING (true);

-- Verify policies are working
SELECT schemaname, tablename, policyname, cmd, qual 
FROM pg_policies 
WHERE tablename IN ('gallery_items', 'artwork_personalities', 'conversation_history');