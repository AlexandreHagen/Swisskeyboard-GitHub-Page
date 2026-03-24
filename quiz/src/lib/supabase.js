import { createClient } from '@supabase/supabase-js';

// These will be replaced with actual values when Supabase project is created
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://YOUR_PROJECT.supabase.co';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'YOUR_ANON_KEY';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Check if Supabase is configured
export const isSupabaseConfigured = () => {
  return !supabaseUrl.includes('YOUR_PROJECT') && !supabaseAnonKey.includes('YOUR_ANON_KEY');
};
