import { createClient } from '@supabase/supabase-js';
import type { Database } from './types';

let clientInstance: ReturnType<typeof createClient<Database>> | null = null;

export function getSupabaseClient() {
  if (clientInstance) return clientInstance;

  const supabaseUrl = import.meta.env.PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = import.meta.env.PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseAnonKey) {
    throw new Error('Missing Supabase environment variables');
  }

  clientInstance = createClient<Database>(supabaseUrl, supabaseAnonKey);
  return clientInstance;
}
