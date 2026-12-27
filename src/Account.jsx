import React, { useEffect, useMemo, useState } from "react";
import { createCloud } from "./cloud.js";

export default function Account({ config, snapshot, cloudId, setCloudId, onOpen, notify }) {
  const cloud = useMemo(() => (config ? createCloud(config) : null), [config?.url, config?.anonKey]);
  const [session, setSession] = useState(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [projects, setProjects] = useState([]);
  const [busy, setBusy] = useState(false);

  async function run(task) {
    setBusy(true);
    try { await task(); } catch (error) { notify(error.message); }
    setSession(cloud.session());
    setBusy(false);
  }
  const refresh = async () => setProjects(await cloud.list());

  useEffect(() => {
    if (!cloud) return;
    setSession(cloud.session());
    if (cloud.session()) run(refresh);
  }, [cloud]);

  if (!cloud) return <section className="settings-group"><h4>Account</h4><p className="helper">Cloud accounts are not set up yet. Your project is saved in this browser only.</p></section>;

  if (!session) return <section className="settings-group"><h4>Account</h4>
    <label>Email</label><input type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
    <label>Password</label><input type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
    <button className="wide" disabled={busy || !email || !password} onClick={() => run(async () => { await cloud.signIn(email, password); setPassword(""); await refresh(); })}>Sign in</button>
    <button className="wide" disabled={busy || !email || password.length < 8} onClick={() => run(async () => {
      const created = await cloud.signUp(email, password);
      setPassword("");
      if (created) await refresh(); else notify("Check your email to confirm your account, then sign in.");
    })}>Create account</button>
    <p className="helper">New passwords need at least 8 characters.</p>
  </section>;

  return <section className="settings-group"><h4>Account</h4>
    <p className="helper">Signed in as {session.email}</p>
    <button className="wide" disabled={busy} onClick={() => run(async () => { setCloudId(await cloud.save(cloudId, snapshot)); await refresh(); notify("Project saved to the cloud."); })}>{cloudId ? "Save changes to cloud" : "Save to cloud"}</button>
    {projects.map((item) => <div className="asset-row" key={item.id}>
      <button style={{ flex: 1, textAlign: "left", color: "inherit" }} disabled={busy} onClick={() => run(async () => {
        if (!confirm("Open '" + item.name + "'? Unsaved changes to the current project will be lost.")) return;
        onOpen(await cloud.load(item.id));
      })}>{item.name}</button>
      <button disabled={busy} aria-label={"Delete " + item.name} onClick={() => run(async () => {
        if (!confirm("Delete '" + item.name + "' from the cloud?")) return;
        await cloud.remove(item.id);
        if (item.id === cloudId) setCloudId(null);
        await refresh();
      })}>✕</button>
    </div>)}
    <button className="wide" disabled={busy} onClick={() => run(async () => { await cloud.signOut(); setCloudId(null); setProjects([]); })}>Sign out</button>
  </section>;
}
