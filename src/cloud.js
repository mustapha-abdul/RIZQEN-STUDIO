// Small Supabase client (auth and projects) using the REST API.
const SESSION_KEY = "rizqen-studio-session";

export function createCloud({ url, anonKey }, { fetch: send = (...a) => fetch(...a), storage = globalThis.localStorage } = {}) {
  const read = () => { try { return JSON.parse(storage.getItem(SESSION_KEY)); } catch { return null; } };
  const clear = () => { try { storage.removeItem(SESSION_KEY); } catch {} };
  const keep = (data) => {
    if (!data?.access_token) return null;
    const session = {
      token: data.access_token,
      refresh: data.refresh_token,
      expires: Date.now() + (data.expires_in || 3600) * 1000,
      email: data.user?.email || ""
    };
    try { storage.setItem(SESSION_KEY, JSON.stringify(session)); } catch {}
    return session;
  };

  async function call(path, { method = "GET", body, token, prefer } = {}) {
    const headers = { apikey: anonKey, "Content-Type": "application/json" };
    if (token) headers.Authorization = "Bearer " + token;
    if (prefer) headers.Prefer = prefer;
    const response = await send(url.replace(/\/+$/, "") + path, { method, headers, body: body && JSON.stringify(body) });
    const text = await response.text();
    let data = null;
    try { data = text ? JSON.parse(text) : null; } catch {}
    if (!response.ok) {
      const error = new Error(data?.msg || data?.message || data?.error_description || "Cloud request failed (" + response.status + ").");
      error.status = response.status;
      throw error;
    }
    return data;
  }

  async function token() {
    let session = read();
    if (session && session.expires - Date.now() < 60000) {
      try {
        session = keep(await call("/auth/v1/token?grant_type=refresh_token", { method: "POST", body: { refresh_token: session.refresh } }));
      } catch (error) {
        if (error.status >= 400 && error.status < 500) clear();
        throw error;
      }
    }
    if (!session) throw new Error("Please sign in first.");
    return session.token;
  }

  const table = "/rest/v1/projects";
  const byId = (id) => table + "?id=eq." + encodeURIComponent(id);

  return {
    session: read,
    async signUp(email, password) {
      return keep(await call("/auth/v1/signup", { method: "POST", body: { email, password } }));
    },
    async signIn(email, password) {
      return keep(await call("/auth/v1/token?grant_type=password", { method: "POST", body: { email, password } }));
    },
    async signOut() {
      try { await call("/auth/v1/logout?scope=local", { method: "POST", token: await token() }); } catch {}
      clear();
    },
    async list() {
      return call(table + "?select=id,name,updated_at&order=updated_at.desc", { token: await token() });
    },
    async load(id) {
      const rows = await call(byId(id) + "&select=id,name,files,assets", { token: await token() });
      if (!rows?.length) throw new Error("That project no longer exists.");
      return rows[0];
    },
    async save(id, { name, files, assets }) {
      const body = { name: name.slice(0, 80) || "Untitled Site", files, assets, updated_at: new Date().toISOString() };
      const options = { token: await token(), body, prefer: "return=representation" };
      if (id) {
        const rows = await call(byId(id), { ...options, method: "PATCH" });
        if (rows?.length) return rows[0].id;
      }
      const rows = await call(table, { ...options, method: "POST" });
      return rows[0].id;
    },
    async remove(id) {
      await call(byId(id), { method: "DELETE", token: await token() });
    }
  };
}
