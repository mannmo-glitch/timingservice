import { createClient } from "@supabase/supabase-js";
import { config } from "../config.js";

export const supabaseConfigured = Boolean(
  config.supabaseUrl &&
  config.supabasePublishableKey &&
  config.supabaseSecretKey
);

export const supabaseAuth = supabaseConfigured
  ? createClient(config.supabaseUrl, config.supabasePublishableKey, {
      auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false }
    })
  : null;

export const supabaseAdmin = supabaseConfigured
  ? createClient(config.supabaseUrl, config.supabaseSecretKey, {
      auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false }
    })
  : null;
