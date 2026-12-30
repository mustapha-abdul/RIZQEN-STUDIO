import React, { useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import { dayKey, emptyData, readData, shiftDay, streak, toggleDay } from "./planner.js";
import Savings, { download } from "./Savings.jsx";
import "./styles.css";

const STORE = "rizqen-planner";
const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const load = () => { try { return readData(localStorage.getItem(STORE)) || emptyData(); } catch { return emptyData(); } };

const ICONS = {
  Today: "M3 10.5 12 3l9 7.5M5.5 9v11h13V9M9 20v-6h6v6",
  Habits: "M12 3c1 4 6 5 6 11a6 6 0 0 1-12 0c0-3 2-4 2-6 2 1 3 2 3 4 1-2 2-5 1-9",
  Savings: "M4 7h15a1 1 0 0 1 1 1v11H5a1 1 0 0 1-1-1V6a2 2 0 0 1 2-2h11v3M16 13h.5",
  Notes: "M6 3h9l4 4v14H6zM14 3v5h5M9 13h7M9 17h5"
};
const Icon = ({ name }) => <svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={ICONS[name]} /></svg>;

function AddForm({ placeholder, onAdd }) {
  const [text, setText] = useState("");
  return <form className="add" onSubmit={(e) => { e.preventDefault(); if (!text.trim()) return; onAdd(text.trim()); setText(""); }}>
    <input value={text} onChange={(e) => setText(e.target.value)} placeholder={placeholder} aria-label={placeholder} maxLength={200} />
    <button type="submit">Add habit <span aria-hidden="true">＋</span></button>
  </form>;
}

function App() {
  const [data, setData] = useState(load);
  const [tab, setTab] = useState("Today");
  const [today, setToday] = useState(dayKey);
  const [message, setMessage] = useState("");
  const file = useRef(null);

  useEffect(() => {
    try { localStorage.setItem(STORE, JSON.stringify(data)); }
    catch { setMessage("This browser is not saving your data. Check private mode or free some space."); }
  }, [data]);

  useEffect(() => {
    const check = () => setToday(dayKey());
    const timer = setInterval(check, 60000);
    document.addEventListener("visibilitychange", check);
    return () => { clearInterval(timer); document.removeEventListener("visibilitychange", check); };
  }, []);

  const change = (key, make) => setData((d) => ({ ...d, [key]: make(d[key]) }));
  const addHabit = (name) => change("habits", (list) => [...list, { id: newId(), name, done: [] }]);

  const total = data.habits.length;
  const done = data.habits.filter((h) => h.done.includes(today)).length;
  const percent = total ? Math.round((done / total) * 100) : 0;
  const best = Math.max(0, ...data.habits.map((h) => streak(h.done, today)));
  const hour = new Date().getHours();

  const habitRow = (h, detailed) => <li key={h.id} className={h.done.includes(today) ? "done" : ""}>
    <label><input type="checkbox" checked={h.done.includes(today)} onChange={() => change("habits", (list) => list.map((x) => x.id === h.id ? { ...x, done: toggleDay(x.done, today) } : x))} /><span>{h.name}<small>{streak(h.done, today)} day streak</small></span></label>
    {detailed && <>
      <div className="week" aria-label="Last seven days">{[6, 5, 4, 3, 2, 1, 0].map((n) => <i key={n} className={h.done.includes(shiftDay(today, -n)) ? "on" : ""} />)}</div>
      <button className="remove" aria-label={"Delete " + h.name} onClick={() => { if (confirm("Delete '" + h.name + "' and its streak?")) change("habits", (list) => list.filter((x) => x.id !== h.id)); }}>✕</button>
    </>}
  </li>;

  function backup() {
    download("rizqen-studio-backup-" + today + ".json", JSON.stringify(data), "application/json");
  }
  async function restore(event) {
    const chosen = event.target.files[0];
    event.target.value = "";
    if (!chosen) return;
    const next = readData(await chosen.text());
    if (!next) return setMessage("That file is not a valid backup.");
    if (confirm("Replace everything here with the backup?")) { setData(next); setMessage("Backup restored."); }
  }

  return <div className="app">
    <aside className="sidebar">
      <div className="brand"><img src="/logo.svg" alt="" width="38" height="38" /><span><b>RIZQEN</b><small>STUDIO</small></span></div>
      <p className="nav-label">WORKSPACE</p>
      <nav aria-label="Main navigation">
        {Object.keys(ICONS).map((name) => <button key={name} className={tab === name ? "on" : ""} aria-current={tab === name ? "page" : undefined} onClick={() => setTab(name)}><Icon name={name} /><span>{name === "Today" ? "Overview" : name}</span>{tab === name && <i className="active-mark" />}</button>)}
      </nav>
      <div className="sidebar-foot"><span className="status-dot" /> Your space, your progress</div>
    </aside>
    <main key={tab}>
      <div className="mobile-brand"><img src="/logo.svg" alt="" width="34" height="34" /><b>RIZQEN <span>STUDIO</span></b></div>
      {message && <p className="message" role="status">{message} <button onClick={() => setMessage("")}>Dismiss</button></p>}

      {tab === "Today" && <>
        <header className="page-heading">
          <div><p className="eyebrow">{new Date().toLocaleDateString(undefined, { weekday: "long", day: "numeric", month: "long" })}</p>
          <h1>{hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening"}<span>.</span></h1>
          <p className="subheading">A little progress every day adds up.</p></div>
          <div className="today-pill">TODAY <span>{new Date().getDate()}</span></div>
        </header>
        <section className="summary">
          <div className="summary-copy"><span className="eyebrow">DAILY PROGRESS</span><b>{total ? done + " of " + total + " habits completed" : "Your journey starts here"}</b><p>{total && done === total ? "You showed up for yourself today. Excellent work." : best ? "Your best current streak is " + best + (best === 1 ? " day." : " days.") : "Build a routine that moves you forward."}</p></div>
          <div className="ring" style={{ "--p": percent }}><b>{percent}%</b><small>COMPLETE</small></div>
        </section>
        <div className="section-heading"><div><span className="eyebrow">YOUR ROUTINE</span><h2>Daily habits</h2></div><button className="text-action" onClick={() => setTab("Habits")}>Manage habits <span>→</span></button></div>
        {data.habits.length ? <ul>{data.habits.map((h) => habitRow(h, false))}</ul> : <div className="empty-card"><div className="empty-icon">✦</div><b>Make today count</b><p>Add your first habit and start building consistency.</p><button className="primary" onClick={() => setTab("Habits")}>Create a habit <span>＋</span></button></div>}
      </>}

      {tab === "Habits" && <>
        <header className="page-heading"><div><p className="eyebrow">SMALL STEPS, BIG CHANGE</p><h1>Habits<span>.</span></h1><p className="subheading">Build consistency, one day at a time.</p></div></header>
        <div className="section-heading"><div><span className="eyebrow">YOUR ROUTINE</span><h2>All habits</h2></div><span className="count-pill">{total} {total === 1 ? "habit" : "habits"}</span></div>
        <AddForm placeholder="e.g. Read for 20 minutes" onAdd={addHabit} />
        {data.habits.length ? <ul>{data.habits.map((h) => habitRow(h, true))}</ul> : <div className="empty-card"><div className="empty-icon">✦</div><b>No habits yet</b><p>Add a habit above to begin your routine.</p></div>}
      </>}

      {tab === "Savings" && <div className="feature-page"><header className="page-heading"><div><p className="eyebrow">YOUR MONEY, YOUR GOALS</p><h1>Savings<span>.</span></h1><p className="subheading">Make every contribution move you closer.</p></div></header><Savings goals={data.savings} today={today} onChange={(make) => change("savings", make)} /></div>}

      {tab === "Notes" && <>
        <header className="page-heading"><div><p className="eyebrow">THOUGHTS & IDEAS</p><h1>Notes<span>.</span></h1><p className="subheading">Keep important thoughts in one place.</p></div></header>
        <section className="notes-card"><textarea value={data.notes} onChange={(e) => change("notes", () => e.target.value)} placeholder="Start writing your thoughts…" aria-label="Notes" /><div className="save-hint"><span className="status-dot" /> Saved automatically on this device</div></section>
        <section className="backup-card"><div><b>Your data, in your hands</b><p className="empty">Download a backup to keep your notes and progress safe or move to another phone.</p></div><div className="row"><button className="soft" onClick={backup}>Download backup</button><button className="soft" onClick={() => file.current.click()}>Restore backup</button></div><input ref={file} type="file" accept="application/json,.json" onChange={restore} hidden /></section>
      </>}
    </main>
  </div>;
}

createRoot(document.getElementById("root")).render(<App />);
