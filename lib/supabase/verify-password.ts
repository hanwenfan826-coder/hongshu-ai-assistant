import { createClient } from "@supabase/supabase-js";
import { getSupabasePublicConfig } from "@/lib/supabase/config";

export async function verifyPassword(email: string, password: string) {
  const config = getSupabasePublicConfig();
  if (!config.ready) return false;

  const client = createClient(config.url, config.publishableKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
  const { error } = await client.auth.signInWithPassword({ email, password });
  return !error;
}
