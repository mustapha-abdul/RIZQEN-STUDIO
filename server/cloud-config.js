// Returns the public Supabase settings for the browser, never a secret key.
export function cloudConfig(env = process.env) {
  const url = env.SUPABASE_URL;
  const anonKey = env.SUPABASE_ANON_KEY;
  if (!url || !anonKey || anonKey.startsWith("sb_secret_")) return null;
  const payload = anonKey.split(".")[1];
  if (payload) {
    try {
      if (JSON.parse(Buffer.from(payload, "base64url").toString()).role === "service_role") return null;
    } catch {}
  }
  return { url, anonKey };
}
