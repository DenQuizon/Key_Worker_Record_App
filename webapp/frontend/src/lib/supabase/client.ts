import { createClient } from "@supabase/supabase-js";
import { getSupabasePublicConfig } from "./config";

const { url, anonKey } = getSupabasePublicConfig();

export const supabase = createClient(url, anonKey, {
    auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
    },
});
