import { createClient } from "@supabase/supabase-js";
import { getSupabaseAdminConfig } from "@/lib/supabase/config";

export function createSupabaseAdminClient() {
  const config = getSupabaseAdminConfig();
  if (!config.ready) throw new Error("Supabase admin access is not configured");

  return createClient(config.url, config.secretKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
    global: {
      headers: {
        "User-Agent": "hongshu-growth-server/2.0",
      },
    },
  });
}
