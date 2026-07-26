export function getSupabasePublicConfig() {
  const url = process.env.SUPABASE_URL?.replace(/\/$/, "") || "";
  const publishableKey = process.env.SUPABASE_PUBLISHABLE_KEY || "";

  return {
    url,
    publishableKey,
    ready: Boolean(url && publishableKey),
  };
}

export function getSupabaseAdminConfig() {
  const publicConfig = getSupabasePublicConfig();
  const secretKey = process.env.SUPABASE_SECRET_KEY || "";

  return {
    ...publicConfig,
    secretKey,
    ready: Boolean(publicConfig.ready && secretKey.startsWith("sb_secret_")),
  };
}
