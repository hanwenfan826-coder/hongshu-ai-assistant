type SupabaseRequestOptions = {
  method?: "GET" | "POST" | "PATCH" | "DELETE";
  body?: unknown;
  prefer?: string;
};

export function getSupabaseConfig() {
  const url = process.env.SUPABASE_URL?.replace(/\/$/, "") || "";
  const secretKey = process.env.SUPABASE_SECRET_KEY || "";
  return {
    url,
    secretKey,
    ready: Boolean(url && secretKey.startsWith("sb_secret_")),
  };
}

export async function supabaseRest<T>(
  path: string,
  options: SupabaseRequestOptions = {},
): Promise<T> {
  const config = getSupabaseConfig();
  if (!config.ready) throw new Error("Supabase is not configured");

  const response = await fetch(`${config.url}/rest/v1/${path}`, {
    method: options.method || "GET",
    headers: {
      apikey: config.secretKey,
      "Content-Type": "application/json",
      "User-Agent": "hongshu-growth-server/1.0",
      ...(options.prefer ? { Prefer: options.prefer } : {}),
    },
    body: options.body === undefined ? undefined : JSON.stringify(options.body),
    cache: "no-store",
  });

  if (!response.ok) {
    const detail = await response.text();
    throw new Error(`Supabase request failed (${response.status}): ${detail.slice(0, 500)}`);
  }

  if (response.status === 204) return undefined as T;
  const text = await response.text();
  return (text ? JSON.parse(text) : undefined) as T;
}
