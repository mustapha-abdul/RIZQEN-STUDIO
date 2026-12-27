import React, { useEffect, useRef, useState } from "react";
import "./landing.css";
import { Logo } from "./Brand.jsx";

const DEMOS = [
  { label: "Car dealership", type: "Website", idea: "A car dealership website with a car showroom, details for each car, and a test-drive booking form.", url: "drivehouse", title: "Find your next car", accent: "#e0533d" },
  { label: "Restaurant", type: "Website", idea: "A warm restaurant website with a menu, gallery, opening hours and a table reservation form.", url: "palmtable", title: "Fresh food, every day", accent: "#1f8a62" },
  { label: "Product dashboard", type: "Product dashboard", idea: "A product dashboard for my shop to manage products, stock and sales.", url: "stockroom", title: "Today at a glance", accent: "#315fd5" }
];

const FEATURES = [
  ["Describe it", "Write what you need in plain words. The AI writes the pages, styles and scripts."],
  ["Change it", "Ask for an update and the AI edits your current project instead of starting over."],
  ["See every screen", "Preview your work and open the code whenever you want to fine-tune it."],
  ["Product dashboards", "Get a working dashboard for products, stock and sales, with charts."],
  ["Take it with you", "Download the whole project as a ZIP and host it wherever you like."],
  ["Checked before delivery", "Automated checks look for missing files and broken page links."]
];

const STEPS = [
  ["Tell us the idea", "A sentence or two is enough to begin."],
  ["Watch it take shape", "Your project appears in a live preview."],
  ["Polish and download", "Edit, ask for changes, then export your files."]
];

export default function Landing({ onStart }) {
  const root = useRef(null);
  const [idea, setIdea] = useState("");
  const [demo, setDemo] = useState(0);
  const [paused, setPaused] = useState(false);
  const current = DEMOS[demo];

  useEffect(() => {
    const items = root.current.querySelectorAll(".lp-reveal");
    if (!("IntersectionObserver" in window)) { items.forEach((el) => el.classList.add("is-in")); return; }
    const observer = new IntersectionObserver((entries) => entries.forEach((entry) => {
      if (entry.isIntersecting) { entry.target.classList.add("is-in"); observer.unobserve(entry.target); }
    }), { threshold: 0.12 });
    items.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (paused || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = setInterval(() => setDemo((n) => (n + 1) % DEMOS.length), 4500);
    return () => clearInterval(timer);
  }, [paused]);

  const start = (event) => { event.preventDefault(); onStart(idea.trim() ? { prompt: idea.trim(), projectType: "Website" } : null); };
  const scrollTo = (id) => root.current.querySelector("#" + id).scrollIntoView({ behavior: "smooth" });

  return <div className="lp" ref={root}>
    <header className="lp-nav">
      <span className="lp-brand"><Logo />RIZQEN <i>STUDIO</i></span>
      <nav>
        <button onClick={() => scrollTo("features")}>Features</button>
        <button onClick={() => scrollTo("how")}>How it works</button>
        <button className="lp-cta" onClick={() => onStart(null)}>Open studio</button>
      </nav>
    </header>

    <main>
      <section className="lp-hero">
        <div className="lp-copy">
          <p className="lp-kicker">AI website builder</p>
          <h1>Describe your business. <span>Get a website.</span></h1>
          <p className="lp-lead">RIZQEN STUDIO turns a short description into pages you can preview, change and download.</p>
          <form className="lp-form" onSubmit={start}>
            <textarea value={idea} onChange={(e) => setIdea(e.target.value)} placeholder="A website for my bakery…" aria-label="Describe your website" maxLength={2000} />
            <button type="submit">Start building →</button>
          </form>
        </div>

        <div className="lp-demo" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
          <div className="lp-tabs">
            {DEMOS.map((item, i) => <button key={item.label} className={i === demo ? "on" : ""} onClick={() => { setDemo(i); setPaused(true); }}>{item.label}</button>)}
          </div>
          <div className="lp-window" style={{ "--accent": current.accent }}>
            <div className="lp-bar"><b /><b /><b /><span>{current.url}.example</span></div>
            <div className="lp-screen" key={demo}>
              <div><div className="lp-line lp-short" /><h3>{current.title}</h3><div className="lp-line" /><div className="lp-pill" /></div>
              <div className="lp-cards"><div /><div /><div /></div>
            </div>
          </div>
          <p className="lp-note">Illustration. Tap an example to try it.</p>
          <button className="lp-use" onClick={() => onStart({ prompt: current.idea, projectType: current.type })}>Build this example</button>
        </div>
      </section>

      <section className="lp-section" id="features">
        <h2 className="lp-reveal">Everything you need to get online</h2>
        <div className="lp-grid">
          {FEATURES.map(([title, text], i) => <article className="lp-reveal" style={{ "--delay": (i % 3) * 90 + "ms" }} key={title}><h3>{title}</h3><p>{text}</p></article>)}
        </div>
      </section>

      <section className="lp-section" id="how">
        <h2 className="lp-reveal">Three steps</h2>
        <ol className="lp-steps">
          {STEPS.map(([title, text], i) => <li className="lp-reveal" style={{ "--delay": i * 120 + "ms" }} key={title}><b>{i + 1}</b><h3>{title}</h3><p>{text}</p></li>)}
        </ol>
      </section>

      <section className="lp-end lp-reveal">
        <h2>Your idea can be on screen today.</h2>
        <button onClick={() => onStart(null)}>Open the studio →</button>
      </section>
    </main>
    <footer className="lp-foot">RIZQEN STUDIO by RIZQEN INTERNATIONAL</footer>
  </div>;
}
