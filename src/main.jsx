import React, { useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import { dayKey, emptyData, readData, shiftDay, streak, toggleDay } from "./planner.js";
import Savings, { download } from "./Savings.jsx";
import "./styles.css";

const STORE = "rizqen-planner";
const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const load = () => { try { return readData(localStorage.getItem(STORE)) || emptyData(); } catch { return emptyData(); } };

const ICONS = {
  Today: "M12 3v2m0 14v2M5 5l1.5 1.5m11 11L19 19M3 12h2m14 0h2M5 19l1.5-1.5m11-11L19 5M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0",
  Habits: "M12 3c1 4 6 5 6 11a6 6 0 0 1-12 0c0-3 2-4 2-6 2 1 3 2 3 4 1-2 2-5 1-9",
  Savings: "M4 7h15a1 1 0 0 1 1 1v11H5a1 1 0 0 1-1-1V6a2 2 0 0 1 2-2h11v3M16 13h.5",
  Notes: "M6 3h9l4 4v14H6zM14 3v5h5M9 13h7M9 17h5"
};
const Icon = ({ name }) => <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={ICONS[name]} /></svg>;

function AddForm({ placeholder, onAdd }) {
  const [text, setText] = useState("");
  return <form className="add" onSubmit={(e) => { e.preventDefault(); if (!text.trim()) return; onAdd(text.trim()); setText(""); }}>
    <input value={text} onChange={(e) => setText(e.target.value)} placeholder={placeholder} aria-label={placeholder} maxLength={200} />
    <button type="submit">Add</button>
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

  // Roll over to the new day when the app is left open.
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
    download("planner-backup-" + today + ".json", JSON.stringify(data), "application/json");
  }
  async function restore(event) {
    const chosen = event.target.files[0];
    event.target.value = "";
    if (!chosen) return;
    const next = readData(await chosen.text());
    if (!next) return setMessage("That file is not a planner backup.");
    if (confirm("Replace everything here with the backup?")) { setData(next); setMessage("Backup restored."); }
  }

  return <div className="app">
    <nav>
      <div className="brand"><img src="/logo.svg" alt="" width="34" height="34" /><b>Planner</b></div>
      {Object.keys(ICONS).map((name) => <button key={name} className={tab === name ? "on" : ""} aria-current={tab === name ? "page" : undefined} onClick={() => setTab(name)}><Icon name={name} /><span>{name}</span></button>)}
    </nav>
    <main key={tab}>
      {message && <p className="message" role="status">{message} <button onClick={() => setMessage("")}>OK</button></p>}

      {tab === "Today" && <>
        <header>
          <p>{new Date().toLocaleDateString(undefined, { weekday: "long", day: "numeric", month: "long" })}</p>
          <h1>{hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening"}</h1>
        </header>
        <section className="summary">
          <div className="ring" style={{ "--p": percent }}><b>{percent}%</b></div>
          <div><b>{total ? done + " of " + total + " done" : "Nothing planned yet"}</b><p>{total && done === total ? "All done. Well done!" : best ? "Best current streak: " + best + (best === 1 ? " day" : " days") : total ? "Tick a habit to begin." : "Add a habit to begin."}</p></div>
        </section>
        <h2>Habits</h2>
        {data.habits.length ? <ul>{data.habits.map((h) => habitRow(h, false))}</ul> : <button className="soft" onClick={() => setTab("Habits")}>Create your first habit</button>}
      </>}

      {tab === "Habits" && <>
        <h1>Habits</h1>
        <AddForm placeholder="New habit, e.g. Drink water" onAdd={addHabit} />
        {data.habits.length ? <ul>{data.habits.map((h) => habitRow(h, true))}</ul> : <p className="empty">Tick a habit each day to grow its streak.</p>}
      </>}

      {tab === "Savings" && <Savings goals={data.savings} today={today} onChange={(make) => change("savings", make)} />}

      {tab === "Notes" && <>
        <h1>Notes</h1>
        <textarea value={data.notes} onChange={(e) => change("notes", () => e.target.value)} placeholder="Write anything…" aria-label="Notes" />
        <h2>Your data</h2>
        <p className="empty">Everything is saved in this browser only. Download a backup to keep it safe or move phones.</p>
        <div className="row"><button className="soft" onClick={backup}>Download backup</button><button className="soft" onClick={() => file.current.click()}>Restore backup</button></div>
        <input ref={file} type="file" accept="application/json,.json" onChange={restore} hidden />
      </>}
    </main>
  </div>;
}

createRoot(document.getElementById("root")).render(<App />);
