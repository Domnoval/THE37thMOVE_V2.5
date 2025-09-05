// Supabase Client Configuration - Updated for 2025 Key Format
import { createClient } from '@supabase/supabase-js';

// Use new 2025 publishable key format (client-safe)
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://your-project.supabase.co';
const supabasePublishableKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

if (!supabasePublishableKey) {
  console.error('Missing VITE_SUPABASE_PUBLISHABLE_KEY environment variable');
  throw new Error('Supabase publishable key is required');
}

// Create Supabase client with enhanced security options
export const supabase = createClient(supabaseUrl, supabasePublishableKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
    flowType: 'pkce' // Enhanced security for auth flows
  },
  db: {
    schema: 'public'
  },
  global: {
    headers: {
      'X-Client-Info': 'interactive-ai-gallery@1.0.0'
    }
  }
});

// Server-side client for edge functions (uses secret key)
export const createServerSupabaseClient = () => {
  const supabaseSecretKey = Deno.env.get('SUPABASE_SECRET_KEY');
  
  if (!supabaseSecretKey) {
    throw new Error('SUPABASE_SECRET_KEY is required for server-side operations');
  }
  
  return createClient(supabaseUrl, supabaseSecretKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false
    },
    db: {
      schema: 'public'
    }
  });
};

export default supabase;