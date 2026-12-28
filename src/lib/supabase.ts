import { createClient } from "@supabase/supabase-js";
import { ExpoSecureStoreAdapter } from "../services/storage";

const supabaseUrl =
  process.env.EXPO_PUBLIC_SUPABASE_URL ||
  "https://zozvvpbdyyoksabbhvzu.supabase.co";
const supabaseAnonKey =
  process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ||
  "sb_publishable_vfIShCYapBlW_pHx2mMsyQ_lNdda5Pa";

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    storage: ExpoSecureStoreAdapter,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});
