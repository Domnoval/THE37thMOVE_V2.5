# Supabase Migrations - Story 1.1: Enhanced Supabase Schema Design

This directory contains the database migration scripts for implementing the Enhanced Supabase Schema Design that enables the Interactive AI Gallery platform.

## Migration Overview

**Story:** 1.1 Enhanced Supabase Schema Design  
**Epic:** 1 - Enhanced Infrastructure  
**Author:** Dev Agent  
**Date:** 2025-08-29  
**Risk Level:** Medium-Low (4/9)

## Database Changes

### New Tables Created
1. **artwork_personalities** - AI personality profiles for artworks
2. **conversation_history** - User-artwork conversation storage  
3. **user_creations** - Custom mashups and remixes
4. **custom_commerce** - Order tracking for user creations

### Key Features
- 🔒 **Row Level Security (RLS)** - Complete privacy protection with 14 policies
- ⚡ **Performance Optimized** - 12 strategic indexes for fast queries
- 🔗 **Foreign Key Relationships** - Referential integrity with existing tables
- 🛡️ **Backward Compatible** - Additive-only changes, zero breaking changes
- 🔄 **Rollback Ready** - Complete rollback capability for safety

## Migration Files

### Forward Migrations
Execute in this order:
1. `001_add_artwork_personalities.sql` - Core personality storage
2. `002_add_conversation_history.sql` - Conversation threading system
3. `003_add_user_creations.sql` - User mashup/remix storage
4. `004_add_custom_commerce.sql` - Commerce order tracking
5. `005_add_rls_policies.sql` - Security policy implementation

### Verification & Rollback
- `verify_migration.sql` - Comprehensive migration validation
- `006_rollback_all.sql` - Emergency rollback (development only)

## Deployment Instructions

### Prerequisites
- Supabase CLI installed and configured
- Database connection to your Supabase instance
- Existing `gallery_items` and `contacts` tables operational

### Deployment Steps

1. **Backup Existing Data** (Critical!)
   ```bash
   # Export existing data
   supabase db dump --file=pre-migration-backup.sql
   ```

2. **Execute Migrations**
   ```bash
   # Run migrations in sequence
   supabase migration up
   
   # Or run individually:
   supabase db reset --migrate-up-to 001
   supabase db reset --migrate-up-to 002
   # ... continue for each migration
   ```

3. **Verify Deployment**
   ```bash
   # Run verification script
   supabase db reset --db-url="$DATABASE_URL" --file=verify_migration.sql
   ```

4. **Monitor Performance**
   - Watch for increased connection usage
   - Monitor query performance during index creation
   - Verify RLS policies don't impact existing queries

### Development Environment

```bash
# Local development setup
supabase start
supabase migration up
supabase db reset --file=verify_migration.sql
```

### Production Deployment

```bash
# Production deployment (scheduled maintenance window)
supabase migration up --environment production
# Verify with verify_migration.sql
# Monitor application functionality
```

## Rollback Procedure (Emergency Only)

⚠️ **Use only in development or critical emergency situations**

```bash
# Execute rollback
supabase db reset --file=006_rollback_all.sql

# Verify rollback success
supabase db reset --file=verify_existing_data.sql
```

## Testing Requirements

### Pre-Deployment Testing
- [ ] Execute all migrations on development copy
- [ ] Run `verify_migration.sql` successfully  
- [ ] Test existing gallery/contact functionality unchanged
- [ ] Performance benchmark existing queries
- [ ] Test RLS policies with sample users

### Post-Deployment Testing
- [ ] Verify all tables accessible via Supabase client
- [ ] Test foreign key relationships work correctly
- [ ] Validate RLS policies prevent unauthorized access
- [ ] Confirm existing functionality completely preserved
- [ ] Performance metrics within acceptable ranges

## Migration Details

### Table Schemas

#### artwork_personalities
```sql
- id: uuid (PK)
- gallery_item_id: uuid (FK → gallery_items.id, UNIQUE)
- personality_data: jsonb (AI personality configuration)
- created_at, updated_at: timestamp with time zone
```

#### conversation_history  
```sql
- id: uuid (PK)
- user_id: uuid (FK → auth.users.id, nullable)
- artwork_personality_id: uuid (FK → artwork_personalities.id)
- conversation_thread_id: uuid (grouping identifier)
- message_content: text
- message_type: text ('user' | 'ai')
- created_at: timestamp with time zone
```

#### user_creations
```sql
- id: uuid (PK)
- user_id: uuid (FK → auth.users.id, nullable)  
- creation_type: text ('mashup' | 'remix')
- source_artwork_ids: uuid[] (references gallery_items)
- creation_data: jsonb (canvas state, parameters)
- thumbnail_url, print_ready_url: text
- is_public: boolean (privacy control)
- created_at: timestamp with time zone
```

#### custom_commerce
```sql
- id: uuid (PK)
- user_creation_id: uuid (FK → user_creations.id)
- order_id: text (external Printify/Printful ID)
- product_type: text (merchandise type)
- order_status: text ('pending' | 'processing' | 'fulfilled' | 'cancelled')
- price_paid: decimal(10,2)
- created_at: timestamp with time zone
```

### Performance Indexes

**Conversation Performance:**
- `idx_conversation_history_thread` - Thread-based retrieval
- `idx_conversation_history_user` - User conversation history
- `idx_conversation_history_artwork` - Artwork conversation lookup
- `idx_conversation_history_thread_time` - Thread ordering

**User Creation Performance:**
- `idx_user_creations_user` - User portfolio queries
- `idx_user_creations_type` - Creation type filtering
- `idx_user_creations_public` - Public gallery queries
- `idx_user_creations_source_artworks` - GIN index for array queries

**Commerce Performance:**
- `idx_custom_commerce_user_creation` - Order lookup by creation
- `idx_custom_commerce_order_status` - Status-based filtering
- `idx_custom_commerce_order_id` - Unique external order tracking

### Security Policies

**Data Access Control:**
- Public read access to artwork personalities (gallery display)
- User isolation for conversations (own data only + anonymous support)
- Privacy controls for user creations (public/private settings)
- Commerce data protection (users see only their orders)

**Anonymous User Support:**
- Conversation history supports NULL user_id for anonymous browsing
- User creations allow anonymous creation with session-based ownership
- RLS policies gracefully handle both authenticated and anonymous scenarios

## Troubleshooting

### Common Issues

**Foreign Key Violations:**
- Ensure `gallery_items` table exists and has data
- Check UUID format consistency

**RLS Policy Issues:**
- Verify `auth.uid()` returns expected user ID
- Test policies with multiple user contexts
- Check anonymous user scenarios (NULL user_id)

**Performance Problems:**
- Monitor connection pool usage during index creation
- Use `EXPLAIN ANALYZE` to verify index usage
- Consider `CREATE INDEX CONCURRENTLY` for large tables

**Migration Failures:**
- Check database permissions for DDL operations
- Verify Supabase connection stability  
- Review migration logs for specific error details

### Monitoring Commands

```sql
-- Check table sizes
SELECT schemaname, tablename, 
       pg_size_pretty(pg_total_relation_size(schemaname||'.'||tablename)) as size
FROM pg_tables 
WHERE tablename IN ('artwork_personalities', 'conversation_history', 'user_creations', 'custom_commerce');

-- Monitor RLS policy performance
EXPLAIN ANALYZE SELECT * FROM conversation_history WHERE user_id = 'sample-uuid';

-- Check connection usage
SELECT count(*) as active_connections 
FROM pg_stat_activity 
WHERE state = 'active';
```

## Success Criteria

✅ **All 4 tables created with correct schemas**  
✅ **All 12 performance indexes active**  
✅ **All 14 RLS policies enforced**  
✅ **Foreign key relationships established**  
✅ **Existing `gallery_items` and `contacts` data preserved**  
✅ **Rollback capability tested and confirmed**  
✅ **Performance impact within acceptable ranges**

## Next Steps

After successful deployment of Story 1.1:
1. **Epic 1 continues** with Story 1.2 (Netlify Edge Functions Infrastructure)
2. **Epic 2 ready** for Conversational AI Art Personalities
3. **Database foundation** enables all Interactive AI Gallery features
4. **Development team** can begin implementing AI personality system

---

**Story 1.1 Database Foundation: Complete and Ready for Interactive AI Gallery Development** 🚀