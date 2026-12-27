import test from "node:test";
import assert from "node:assert/strict";
import { createCloud } from "../src/cloud.js";
import { cloudConfig } from "./cloud-config.js";

function setup(replies) {
  const calls = [];
  const data = new Map();
  const storage = { getItem: (k) => data.get(k) ?? null, setItem: (k, v) => data.set(k, v), removeItem: (k) => data.delete(k) };
  const fetch = async (url, options) => {
    calls.push({ url, ...options });
    return new Response(JSON.stringify(replies.shift()), { status: 200 });
  };
  return { calls, cloud: createCloud({ url: "https://x.supabase.co", anonKey: "public" }, { fetch, storage }) };
}
const session = { access_token: "t", refresh_token: "r", expires_in: 3600, user: { email: "a@b.co" } };

test("signs in and saves a new project with the user's token", async () => {
  const { cloud, calls } = setup([session, [{ id: "p1" }]]);
  await cloud.signIn("a@b.co", "password1");
  assert.equal(await cloud.save(null, { name: "Site", files: [], assets: [] }), "p1");
  assert.equal(calls[1].method, "POST");
  assert.equal(calls[1].headers.Authorization, "Bearer t");
});

test("saves a new copy if the old cloud project is gone", async () => {
  const { cloud, calls } = setup([session, [], [{ id: "p2" }]]);
  await cloud.signIn("a@b.co", "password1");
  assert.equal(await cloud.save("p1", { name: "Site", files: [], assets: [] }), "p2");
  assert.deepEqual(calls.slice(1).map((c) => c.method), ["PATCH", "POST"]);
});

test("refreshes an expired session", async () => {
  const { cloud, calls } = setup([{ ...session, expires_in: 1 }, { ...session, access_token: "t2" }, []]);
  await cloud.signIn("a@b.co", "password1");
  await cloud.list();
  assert.ok(calls[1].url.includes("grant_type=refresh_token"));
  assert.equal(calls[2].headers.Authorization, "Bearer t2");
});

test("never sends a secret key to the browser", () => {
  const jwt = "a." + Buffer.from('{"role":"service_role"}').toString("base64url") + ".b";
  for (const key of ["sb_secret_abc", jwt]) assert.equal(cloudConfig({ SUPABASE_URL: "u", SUPABASE_ANON_KEY: key }), null);
});
