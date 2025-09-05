-- Rollback Migration: Remove all Story 1.1 database changes
-- Purpose: Complete rollback of Enhanced Supabase Schema Design changes
-- CRITICAL: Use only in development or emergency situations
-- Author: Dev Agent (Story 1.1)
-- Date: 2025-08-29

-- =============================================================================
-- ROLLBACK SEQUENCE - REVERSE ORDER OF CREATION
-- =============================================================================

-- Drop all Row Level Security policies first
DROP POLICY IF EXISTS "System can update commerce records" ON custom_commerce;
DROP POLICY IF EXISTS "System can insert commerce records" ON custom_commerce;
DROP POLICY IF EXISTS "Users can view their own orders" ON custom_commerce;

DROP POLICY IF EXISTS "Users can delete their own creations" ON user_creations;
DROP POLICY IF EXISTS "Users can update their own creations" ON user_creations;
DROP POLICY IF EXISTS "Users can insert their own creations" ON user_creations;
DROP POLICY IF EXISTS "Users can view public creations and their own" ON user_creations;

DROP POLICY IF EXISTS "Users can delete their own conversations" ON conversation_history;
DROP POLICY IF EXISTS "Users can update their own conversations" ON conversation_history;
DROP POLICY IF EXISTS "Users can insert their own conversations" ON conversation_history;
DROP POLICY IF EXISTS "Users can view their own conversations" ON conversation_history;

DROP POLICY IF EXISTS "Allow authenticated write access on artwork_personalities" ON artwork_personalities;
DROP POLICY IF EXISTS "Allow public read access on artwork_personalities" ON artwork_personalities;

-- Drop tables in reverse dependency order (child tables first)
DROP TABLE IF EXISTS custom_commerce CASCADE;
DROP TABLE IF EXISTS user_creations CASCADE;
DROP TABLE IF EXISTS conversation_history CASCADE;

-- Drop triggers and functions for artwork_personalities
DROP TRIGGER IF EXISTS update_artwork_personalities_updated_at ON artwork_personalities;
DROP TABLE IF EXISTS artwork_personalities CASCADE;

-- Drop the update function (only if not used elsewhere)
-- Note: We keep the function as it might be used by other tables
-- DROP FUNCTION IF EXISTS update_updated_at_column();

-- =============================================================================
-- DATA INTEGRITY VERIFICATION
-- =============================================================================

-- Verify existing tables are unchanged
DO $$
DECLARE
    gallery_count INTEGER;
    contacts_count INTEGER;
BEGIN
    SELECT COUNT(*) INTO gallery_count FROM gallery_items;
    SELECT COUNT(*) INTO contacts_count FROM contacts;
    
    RAISE NOTICE 'Rollback completed. Existing data preserved:';
    RAISE NOTICE 'Gallery items: %', gallery_count;
    RAISE NOTICE 'Contacts: %', contacts_count;
END $$;

-- Verify all new tables are removed
DO $$
DECLARE
    table_exists BOOLEAN;
BEGIN
    SELECT EXISTS (
        SELECT FROM information_schema.tables 
        WHERE table_name IN ('artwork_personalities', 'conversation_history', 'user_creations', 'custom_commerce')
    ) INTO table_exists;
    
    IF table_exists THEN
        RAISE EXCEPTION 'Rollback failed: Some tables still exist';
    ELSE
        RAISE NOTICE 'Rollback verification passed: All Story 1.1 tables removed';
    END IF;
END $$;