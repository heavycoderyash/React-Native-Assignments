import { createClient, SupabaseClient } from '@supabase/supabase-js';

// Expo replaces these at build time, so each name must be written out in full.
const url = process.env.EXPO_PUBLIC_SUPABASE_URL?.trim() ?? '';
const key = process.env.EXPO_PUBLIC_SUPABASE_KEY?.trim() ?? '';

function getConfigError(): string | null {
  if (!url || !key) {
    return 'Supabase is not configured. Copy .env.example to .env, add your project URL and publishable key, then restart Expo.';
  }
  if (!/^https?:\/\/\S+$/.test(url)) {
    return 'EXPO_PUBLIC_SUPABASE_URL must be a full URL such as https://your-project.supabase.co.';
  }
  if (key.startsWith('sb_secret_')) {
    return 'EXPO_PUBLIC_SUPABASE_KEY is a secret key. Use the publishable key instead.';
  }
  return null;
}

// createClient throws when the URL or key is missing, so screens check
// supabaseConfigError first and show it instead of crashing.
export const supabaseConfigError = getConfigError();

export const supabase: SupabaseClient | null = supabaseConfigError
  ? null
  : createClient(url, key, {
      // The session is kept in memory only, so it ends when the app closes (see A19).
      auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    });
