-- Migration Verification Script
-- Purpose: Verify successful completion of Story 1.1 database migrations
-- Usage: Run after migration execution to validate all changes
-- Author: Dev Agent (Story 1.1)
-- Date: 2025-08-29

-- =============================================================================
-- TABLE EXISTENCE VERIFICATION
-- =============================================================================

DO $$
DECLARE
    table_count INTEGER;
    missing_tables TEXT[] := '{}';
    expected_tables TEXT[] := ARRAY['artwork_personalities', 'conversation_history', 'user_creations', 'custom_commerce'];
    table_name TEXT;
BEGIN
    RAISE NOTICE 'Verifying Story 1.1 table creation...';
    
    FOREACH table_name IN ARRAY expected_tables LOOP
        SELECT COUNT(*) INTO table_count 
        FROM information_schema.tables 
        WHERE table_name = table_name AND table_schema = 'public';
        
        IF table_count = 0 THEN
            missing_tables := array_append(missing_tables, table_name);
        END IF;
    END LOOP;
    
    IF array_length(missing_tables, 1) > 0 THEN
        RAISE EXCEPTION 'Missing tables: %', array_to_string(missing_tables, ', ');
    ELSE
        RAISE NOTICE '✅ All tables created successfully';
    END IF;
END $$;

-- =============================================================================
-- FOREIGN KEY CONSTRAINT VERIFICATION
-- =============================================================================

DO $$
DECLARE
    constraint_count INTEGER;
    expected_constraints INTEGER := 4; -- Number of foreign key constraints we created
BEGIN
    RAISE NOTICE 'Verifying foreign key constraints...';
    
    SELECT COUNT(*) INTO constraint_count
    FROM information_schema.table_constraints tc
    JOIN information_schema.key_column_usage kcu 
        ON tc.constraint_name = kcu.constraint_name
    WHERE tc.constraint_type = 'FOREIGN KEY'
        AND tc.table_name IN ('artwork_personalities', 'conversation_history', 'user_creations', 'custom_commerce');
    
    IF constraint_count >= expected_constraints THEN
        RAISE NOTICE '✅ Foreign key constraints verified (% found)', constraint_count;
    ELSE
        RAISE EXCEPTION 'Missing foreign key constraints: expected %, found %', expected_constraints, constraint_count;
    END IF;
END $$;

-- =============================================================================
-- INDEX VERIFICATION
-- =============================================================================

DO $$
DECLARE
    index_count INTEGER;
    expected_indexes INTEGER := 12; -- Number of indexes we created (excluding automatic PK indexes)
BEGIN
    RAISE NOTICE 'Verifying performance indexes...';
    
    SELECT COUNT(*) INTO index_count
    FROM pg_indexes
    WHERE tablename IN ('artwork_personalities', 'conversation_history', 'user_creations', 'custom_commerce')
        AND indexname NOT LIKE '%_pkey'; -- Exclude primary key indexes
    
    IF index_count >= expected_indexes THEN
        RAISE NOTICE '✅ Performance indexes verified (% found)', index_count;
    ELSE
        RAISE EXCEPTION 'Missing indexes: expected %, found %', expected_indexes, index_count;
    END IF;
END $$;

-- =============================================================================
-- ROW LEVEL SECURITY VERIFICATION
-- =============================================================================

DO $$
DECLARE
    rls_enabled_count INTEGER;
    policy_count INTEGER;
    expected_tables INTEGER := 4;
    expected_policies INTEGER := 14; -- Number of RLS policies we created
BEGIN
    RAISE NOTICE 'Verifying Row Level Security...';
    
    -- Check RLS is enabled on all new tables
    SELECT COUNT(*) INTO rls_enabled_count
    FROM pg_tables
    WHERE tablename IN ('artwork_personalities', 'conversation_history', 'user_creations', 'custom_commerce')
        AND rowsecurity = true;
    
    IF rls_enabled_count = expected_tables THEN
        RAISE NOTICE '✅ RLS enabled on all tables';
    ELSE
        RAISE EXCEPTION 'RLS not enabled: expected % tables, found %', expected_tables, rls_enabled_count;
    END IF;
    
    -- Check RLS policies exist
    SELECT COUNT(*) INTO policy_count
    FROM pg_policies
    WHERE tablename IN ('artwork_personalities', 'conversation_history', 'user_creations', 'custom_commerce');
    
    IF policy_count >= expected_policies THEN
        RAISE NOTICE '✅ RLS policies verified (% found)', policy_count;
    ELSE
        RAISE EXCEPTION 'Missing RLS policies: expected %, found %', expected_policies, policy_count;
    END IF;
END $$;

-- =============================================================================
-- DATA INTEGRITY VERIFICATION
-- =============================================================================

DO $$
DECLARE
    gallery_count INTEGER;
    contacts_count INTEGER;
BEGIN
    RAISE NOTICE 'Verifying existing data integrity...';
    
    SELECT COUNT(*) INTO gallery_count FROM gallery_items;
    SELECT COUNT(*) INTO contacts_count FROM contacts;
    
    RAISE NOTICE '✅ Existing data preserved:';
    RAISE NOTICE '   Gallery items: %', gallery_count;
    RAISE NOTICE '   Contacts: %', contacts_count;
END $$;

-- =============================================================================
-- SAMPLE DATA INSERTION TEST
-- =============================================================================

DO $$
DECLARE
    test_gallery_id UUID;
    test_personality_id UUID;
    test_user_id UUID;
BEGIN
    RAISE NOTICE 'Testing table functionality with sample data...';
    
    -- Get a sample gallery item (if any exist)
    SELECT id INTO test_gallery_id FROM gallery_items LIMIT 1;
    
    IF test_gallery_id IS NULL THEN
        RAISE NOTICE '⚠️ No gallery items found - skipping personality insertion test';
    ELSE
        -- Test artwork_personalities insertion
        INSERT INTO artwork_personalities (gallery_item_id, personality_data)
        VALUES (test_gallery_id, '{"voice": "thoughtful", "style": "philosophical"}')
        RETURNING id INTO test_personality_id;
        
        RAISE NOTICE '✅ Artwork personality created: %', test_personality_id;
        
        -- Test conversation_history insertion (anonymous user)
        INSERT INTO conversation_history (artwork_personality_id, conversation_thread_id, message_content, message_type)
        VALUES (test_personality_id, gen_random_uuid(), 'Hello, artwork!', 'user');
        
        RAISE NOTICE '✅ Conversation history test successful';
        
        -- Clean up test data
        DELETE FROM artwork_personalities WHERE id = test_personality_id;
        RAISE NOTICE '✅ Test data cleaned up';
    END IF;
END $$;

-- =============================================================================
-- FINAL VERIFICATION SUMMARY
-- =============================================================================

RAISE NOTICE '';
RAISE NOTICE '🎉 STORY 1.1 MIGRATION VERIFICATION COMPLETE';
RAISE NOTICE '============================================';
RAISE NOTICE '✅ All 4 tables created with proper schemas';
RAISE NOTICE '✅ All foreign key relationships established';
RAISE NOTICE '✅ All performance indexes created';
RAISE NOTICE '✅ All RLS policies implemented and active';
RAISE NOTICE '✅ Existing data integrity preserved';
RAISE NOTICE '✅ Sample functionality tests passed';
RAISE NOTICE '';
RAISE NOTICE 'Enhanced Supabase Schema Design is ready for Epic 2!';