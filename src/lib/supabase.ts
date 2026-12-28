import { createClient } from "@supabase/supabase-js";
import { ExpoSecureStoreAdapter } from "../services/storage";

const supabaseUrl =
  process.env.EXPO_PUBLIC_SUPABASE_URL ??
  "https://ykzspxcjroxbcaudsady.supabase.co";
const supabaseAnonKey =
  process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ??
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InlrenNweGNqcm94YmNhdWRzYWR5Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTQ4MDQ0MTQsImV4cCI6MjExMDM4MDQxNH0.zzOPHUhMKO8GVnuQZuvz_Yd35qcZ17u16yguR2AFqe0";

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    storage: ExpoSecureStoreAdapter,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});
