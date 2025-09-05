-- Migration: Add custom_commerce table
-- Purpose: Track orders for user-created custom artworks
-- Integration: Extends existing Printify/Printful order management
-- Author: Dev Agent (Story 1.1)
-- Date: 2025-08-29

-- Create custom_commerce table
CREATE TABLE custom_commerce (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_creation_id uuid NOT NULL REFERENCES user_creations(id) ON DELETE CASCADE,
  order_id text NOT NULL, -- External Printify/Printful order identifier
  product_type text NOT NULL, -- Type of merchandise (print, hoodie, etc.)
  order_status text NOT NULL CHECK (order_status IN ('pending', 'processing', 'fulfilled', 'cancelled')),
  price_paid decimal(10,2) NOT NULL, -- Amount paid for custom creation
  created_at timestamp with time zone DEFAULT now()
);

-- Add table and column comments
COMMENT ON TABLE custom_commerce IS 'Order tracking for user-created custom artwork purchases';
COMMENT ON COLUMN custom_commerce.user_creation_id IS 'Foreign key to user_creations table';
COMMENT ON COLUMN custom_commerce.order_id IS 'External Printify/Printful order identifier for tracking';
COMMENT ON COLUMN custom_commerce.product_type IS 'Type of merchandise ordered (e.g., poster, hoodie, canvas)';
COMMENT ON COLUMN custom_commerce.order_status IS 'Order processing status for customer tracking';
COMMENT ON COLUMN custom_commerce.price_paid IS 'Amount paid in USD with 2 decimal precision';

-- Create performance indexes for commerce tracking
CREATE INDEX idx_custom_commerce_user_creation ON custom_commerce(user_creation_id);
CREATE INDEX idx_custom_commerce_order_status ON custom_commerce(order_status);
CREATE INDEX idx_custom_commerce_created ON custom_commerce(created_at);

-- Create unique index on order_id to prevent duplicate order tracking
CREATE UNIQUE INDEX idx_custom_commerce_order_id ON custom_commerce(order_id);

-- Add constraint to ensure positive pricing
ALTER TABLE custom_commerce ADD CONSTRAINT check_price_positive 
  CHECK (price_paid > 0);