import React, { useState } from "react";
import { CURRENCIES, money, monthly, parseAmount, percentOf, plan, savingStreak, thisWeek, toCsv, total } from "./savings.js";

export function download(name, text, type) {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob([text], { type }));
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}

function GoalForm({ goal, today, onSave }) {
  const [form, setForm] = useState({ name: goal?.name || "", target: goal?.target || "", date: goal?.date || "", weekly: goal?.weekly || "", currency: goal?.currency || "NGN" });
  const [error, setError] = useState("");
  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });
  return <form className="stack" onSubmit={(e) => {
    e.preventDefault();
    const target = parseAmount(form.target);
    if (!form.name.trim() || !target) return setError("Enter a name and a target above zero.");
    setError("");
    onSave({ name: form.name.trim(), target, date: form.date, weekly: parseAmount(form.weekly), currency: form.currency });
  }}>
    <label className="field">What are you saving for?<input value={form.name} onChange={set("name")} maxLength={50} placeholder="e.g. New laptop" /></label>
    <label className="field">Target amount<input value={form.target} onChange={set("target")} inputMode="decimal" placeholder="e.g. 500000" /></label>
    <label className="field">Target date (optional)<input type="date" value={form.date} min={today} onChange={set("date")} /></label>
    <label className="field">Weekly challenge (optional)<input value={form.weekly} onChange={set("weekly")} inputMode="decimal" placeholder="e.g. 10000" /></label>
    <label className="field">Currency<select value={form.currency} onChange={set("currency")}>{Object.entries(CURRENCIES).map(([code, name]) => <option key={code} value={code}>{name}</option>)}</select></label>
    {error && <p className="late" role="alert">{error}</p>}
    <button className="primary" type="submit">{goal ? "Save changes" : "Create goal"}</button>
  </form>;
}

export default function Savings({ goals, today, onChange }) {
  const [picked, setPicked] = useState("");
  const [adding, setAdding] = useState(false);
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const goal = goals.find((g) => g.id === picked) || goals[0];

  const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const update = (changes) => onChange((list) => list.map((g) => g.id === goal.id ? { ...g, ...changes(g) } : g));
  const create = (values) => {
    const id = newId();
    onChange((list) => [...list, { id, ...values, entries: [] }]);
    setPicked(id);
    setAdding(false);
  };

  if (!goal || adding) return <>
    <h1>{goal ? "New goal" : "Savings"}</h1>
    <div className="panel"><GoalForm today={today} onSave={create} /></div>
    {goal && <button className="soft" onClick={() => setAdding(false)}>Cancel</button>}
  </>;

  const saved = total(goal.entries);
  const percent = percentOf(saved, goal.target);
  const next = plan(goal, today);
  const run = savingStreak(goal.entries, today);
  const week = thisWeek(goal.entries, today);
  const months = monthly(goal.entries, today);
  const peak = Math.max(1, ...months.map((m) => m.sum));
  const show = (n) => money(n, goal.currency);

  function record(event) {
    event.preventDefault();
    const out = event.nativeEvent.submitter?.value === "out";
    const value = parseAmount(amount);
    if (!value) return setError("Enter an amount above zero.");
    if (out && value > saved) return setError("You can't withdraw more than you have saved.");
    update((g) => ({ entries: [...g.entries, { id: newId(), amount: out ? -value : value, note: note.trim(), date: today }] }));
    setAmount(""); setNote(""); setError("");
  }

  return <>
    <h1>Savings</h1>
    <div className="chips">
      {goals.map((g) => <button key={g.id} className={g.id === goal.id ? "on" : ""} aria-pressed={g.id === goal.id} onClick={() => { setPicked(g.id); setError(""); }}>{g.name}</button>)}
      <button onClick={() => setAdding(true)}>+ New goal</button>
    </div>

    <section className="summary">
      <div className="ring" style={{ "--p": percent }}><b>{percent}%</b></div>
      <div>
        <b className="big">{show(saved)}</b>
        <p>of {show(goal.target)}</p>
        <p>{percent >= 100 ? "🎉 Target reached!" : percent >= 75 ? "Almost there!" : percent >= 50 ? "Halfway done!" : percent >= 25 ? "A quarter done!" : "Every bit counts."}</p>
      </div>
    </section>

    <h2>Add money</h2>
    <form className="panel stack" onSubmit={record}>
      <label className="field">Amount<input value={amount} onChange={(e) => setAmount(e.target.value)} inputMode="decimal" placeholder="e.g. 5000" /></label>
      <label className="field">Note (optional)<input value={note} onChange={(e) => setNote(e.target.value)} maxLength={80} placeholder="e.g. from salary" /></label>
      {error && <p className="late" role="alert">{error}</p>}
      <div className="row"><button className="primary" value="in">Save money</button><button className="soft" value="out">Withdraw</button></div>
    </form>

    <h2>Your plan</h2>
    <div className="panel">
      {next.left ? <p>{show(next.left)} left to save.</p> : <p>You've done it. Start a new goal when you're ready.</p>}
      {next.days > 0 && <p>{next.days} days left. Save about {show(next.perDay)} a day, or {show(next.perWeek)} a week.</p>}
      {next.days === 0 && <p>The target date has arrived. You can set a new one below.</p>}
      {goal.weekly > 0 && <>
        <p>This week: {show(week)} of {show(goal.weekly)}{week >= goal.weekly ? " ✅" : ""}</p>
        <progress max={goal.weekly} value={Math.max(0, week)} aria-label="Weekly challenge" />
      </>}
      {run > 0 && <p>🔥 {run} day saving streak</p>}
    </div>

    <h2>Last six months</h2>
    <div className="panel chart">
      {months.map((m) => <div key={m.key} title={show(m.sum)}>
        <small>{m.sum ? new Intl.NumberFormat("en", { notation: "compact" }).format(m.sum) : ""}</small>
        <i style={{ height: (Math.max(0, m.sum) / peak) * 90 }} />
        <small>{new Date(m.key + "-15").toLocaleDateString(undefined, { month: "short" })}</small>
      </div>)}
    </div>

    <h2>History</h2>
    {goal.entries.length ? <ul>{[...goal.entries].reverse().map((e) => <li key={e.id}>
      <div className="entry"><b className={e.amount < 0 ? "late" : "in"}>{e.amount < 0 ? "−" : "+"}{show(Math.abs(e.amount))}</b><small>{e.date}{e.note && " · " + e.note}</small></div>
      <button className="remove" aria-label={"Delete entry of " + show(Math.abs(e.amount))} onClick={() => { if (confirm("Delete this entry?")) update((g) => ({ entries: g.entries.filter((x) => x.id !== e.id) })); }}>✕</button>
    </li>)}</ul> : <p className="empty">Your first saving will show here.</p>}
    {goal.entries.length > 0 && <button className="soft" onClick={() => download("savings-" + today + ".csv", toCsv(goal.entries), "text/csv")}>Download CSV</button>}

    <details className="panel">
      <summary>Goal settings</summary>
      <GoalForm key={goal.id} goal={goal} today={today} onSave={(values) => update(() => values)} />
      <button className="soft late" onClick={() => { if (confirm("Delete '" + goal.name + "' and its history?")) onChange((list) => list.filter((g) => g.id !== goal.id)); }}>Delete goal</button>
    </details>
  </>;
}
