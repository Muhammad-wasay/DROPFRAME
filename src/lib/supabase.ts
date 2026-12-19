import { type SupabaseClient, createClient } from "@supabase/supabase-js";

const supabaseUrl =
  typeof import.meta !== "undefined" && import.meta.env?.VITE_SUPABASE_URL
    ? String(import.meta.env.VITE_SUPABASE_URL).trim()
    : "";

const supabasePublishableKey =
  typeof import.meta !== "undefined" &&
  import.meta.env?.VITE_SUPABASE_PUBLISHABLE_KEY
    ? String(import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY).trim()
    : "";

export const isSupabaseConfigured =
  supabaseUrl.length > 0 && supabasePublishableKey.length > 0;

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(supabaseUrl, supabasePublishableKey)
  : null;
