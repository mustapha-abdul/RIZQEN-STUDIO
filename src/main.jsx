import React, { useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  ArrowDown, ArrowRight, ArrowUpRight, Bot, Braces, Check, ChevronDown,
  ChevronRight, Code2, Command, Copy, Download, Eye, FileCode2, Folder,
  Globe2, Layers3, LayoutDashboard, Menu, Monitor, MoreHorizontal,
  PanelLeftClose, Plus, Rocket, Search, Send, Settings2, Smartphone,
  Sparkles, Tablet, WandSparkles, X, Zap
} from "lucide-react";
import "./styles.css";

const starters = [
  { name: "SaaS dashboard", type: "Web app", icon: LayoutDashboard, color: "violet", desc: "A polished workspace with analytics, navigation and cards." },
  { name: "Business website", type: "Website", icon: Globe2, color: "blue", desc: "A responsive marketing website with clear calls to action." },
  { name: "Mobile app concept", type: "Mobile", icon: Smartphone, color: "cyan", desc: "A mobile-first product interface ready to expand." },
];

function makeProject(prompt, type) {
  const clean = prompt.trim();
  const title = clean ? clean.split(/[.!?]/)[0].slice(0, 42) : "Your next big idea";
  const isStore = /store|shop|ecommerce|e-commerce/i.test(clean);
  const isFinance = /finance|bank|wallet|payment|money/i.test(clean);
  const brand = title.length > 2 ? title : "NOVA";
  const cards = isFinance
    ? [["Total balance", "₦2,480,500", "+12.8%"], ["Income", "₦845,000", "+8.2%"], ["Expenses", "₦326,400", "-3.4%"]]
    : isStore
    ? [["Total revenue", "₦1,284,500", "+18.6%"], ["Orders", "1,248", "+12.4%"], ["Customers", "864", "+9.1%"]]
    : [["Total projects", "24", "+12.8%"], ["Active users", "8,492", "+8.2%"], ["Completion", "94.6%", "+3.4%"]];
  const subtitle = isFinance ? "Your money, clearly in view." : isStore ? "Everything your store needs, in one place." : "A clearer view of your work starts here.";
  return { title: brand, type, cards, subtitle, isFinance, isStore };
}

function Preview({ project, onEdit }) {
  const [tab, setTab] = useState("desktop");
  if (!project) return <div className="empty-preview"><div className="empty-orb"><Sparkles size={24}/></div><h3>Your canvas is ready</h3><p>Describe what you want to build. Your first preview will appear here.</p></div>;
  return <div className="preview-shell">
    <div className="preview-toolbar">
      <div className="preview-url"><span className="secure-dot"/><span>preview.rizqen.studio</span><ChevronDown size={13}/></div>
      <div className="device-switch">
        <button className={tab === "desktop" ? "selected" : ""} onClick={() => setTab("desktop")} title="Desktop"><Monitor size={15}/></button>
        <button className={tab === "tablet" ? "selected" : ""} onClick={() => setTab("tablet")} title="Tablet"><Tablet size={15}/></button>
        <button className={tab === "mobile" ? "selected" : ""} onClick={() => setTab("mobile")} title="Mobile"><Smartphone size={15}/></button>
      </div>
      <button className="icon-btn" title="Open preview"><ArrowUpRight size={15}/></button>
    </div>
    <div className="preview-stage">
      <div className={"mock-site " + tab}>
        <header className="mock-nav"><div className="mock-brand"><span className="mock-mark">R</span>{project.title}</div><nav><span>Overview</span><span>Activity</span><span>Settings</span></nav><button className="mock-avatar">JD</button></header>
        <main className="mock-main">
          <div className="mock-welcome"><div><div className="mock-eyebrow">WORKSPACE / OVERVIEW</div><h1>{project.title}</h1><p>{project.subtitle}</p></div><button className="mock-action">＋ New {project.isStore ? "product" : "project"}</button></div>
          <div className="mock-stats">{project.cards.map((c, i) => <div className="mock-stat" key={c[0]}><span>{c[0]}</span><strong>{c[1]}</strong><small className={c[2][0] === "-" ? "negative" : ""}>{c[2]} this month</small><div className={"sparkline s" + i}><i/><i/><i/><i/><i/><i/><i/></div></div>)}</div>
          <div className="mock-lower"><section className="mock-panel"><div className="mock-panel-head"><strong>Performance</strong><span>Last 30 days⌄</span></div><div className="chart"><div className="chart-y"><span>₦50k</span><span>₦30k</span><span>₦10k</span><span>₦0</span></div><svg viewBox="0 0 600 160" preserveAspectRatio="none"><defs><linearGradient id="area" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#6688ff" stopOpacity=".28"/><stop offset="1" stopColor="#6688ff" stopOpacity="0"/></linearGradient></defs><path d="M0 128 C45 116 55 96 90 106 S150 72 190 89 S245 102 280 63 S335 80 370 53 S430 72 465 34 S530 52 600 12 L600 160 L0 160Z" fill="url(#area)"/><path d="M0 128 C45 116 55 96 90 106 S150 72 190 89 S245 102 280 63 S335 80 370 53 S430 72 465 34 S530 52 600 12" fill="none" stroke="#7693ff" strokeWidth="3" strokeLinecap="round"/></svg></div><div className="chart-x"><span>01 Jun</span><span>07 Jun</span><span>14 Jun</span><span>21 Jun</span><span>30 Jun</span></div></section><section className="mock-panel activity"><div className="mock-panel-head"><strong>Recent activity</strong><span>View all</span></div>{["Workspace created","New member invited","Project updated"].map((v,i)=><div className="activity-row" key={v}><span className={"activity-dot d"+i}/><div><b>{v}</b><small>{["Just now","24 minutes ago","2 hours ago"][i]}</small></div></div>)}</section></div>
          <div className="mock-foot">Built with <b>RIZQEN STUDIO</b> <span>Preview content · not connected to live data</span></div>
        </main>
      </div>
    </div>
    <div className="preview-hint"><Sparkles size={13}/> Preview generated from your brief <button onClick={onEdit}>Edit brief <ArrowRight size={12}/></button></div>
  </div>;
}

function App() {
  const [prompt, setPrompt] = useState("");
  const [project, setProject] = useState(null);
  const [active, setActive] = useState("Create");
  const [showTemplates, setShowTemplates] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [toast, setToast] = useState("");
  const [projectName, setProjectName] = useState("Untitled project");
  const [editPrompt, setEditPrompt] = useState("");
  const [history, setHistory] = useState([]);
  const [generatedFiles, setGeneratedFiles] = useState([]);
  const [generating, setGenerating] = useState(false);
  const [showCode, setShowCode] = useState(false);
  const [codeTab, setCodeTab] = useState("index.html");
  const [isEditing, setIsEditing] = useState(false);

  const notify = (message) => { setToast(message); window.clearTimeout(notify.timer); notify.timer = window.setTimeout(() => setToast(""), 2600); };
  const generate = async (text = prompt, type = "Web app") => {
    if (!text.trim()) { notify("Describe your idea first."); return; }
    if (generating) return;
    setGenerating(true);
    try {
      const response = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: text, projectType: type })
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.error || "Project generation failed.");
      setHistory((h) => project ? [...h, project] : h);
      const next = makeProject(text, type);
      next.title = result.projectName || next.title;
      next.subtitle = result.summary || next.subtitle;
      setProject(next);
      setProjectName(next.title);
      setGeneratedFiles(result.files || []);
      setPrompt(text);
      setActive("Workspace");
      setShowTemplates(false);
      setShowCode(true);
      notify("AI-generated source files are ready.");
    } catch (error) {
      notify(error.message || "Could not generate your project.");
    } finally {
      setGenerating(false);
    }
  };
  const exportHtml = () => {
    if (!project) { notify("Create a project before exporting."); return; }
    const generatedHtml = generatedFiles.find((file) => file.path === "index.html")?.content;
    if (generatedHtml) {
      const blob = new Blob([generatedHtml], { type: "text/html" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a"); a.href = url; a.download = "index.html"; a.click(); URL.revokeObjectURL(url);
      notify("Generated HTML exported.");
      return;
    }
    const html = `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${project.title}</title><style>*{box-sizing:border-box}body{margin:0;background:#f4f6fb;color:#172033;font:15px Arial,sans-serif}.nav{padding:22px 6%;background:white;display:flex;justify-content:space-between;border-bottom:1px solid #e8ebf2}.brand{font-weight:bold}.main{max-width:1080px;margin:55px auto;padding:0 24px}h1{font-size:38px;margin:8px 0}p{color:#718096}.stats{display:grid;grid-template-columns:repeat(3,1fr);gap:18px;margin-top:35px}.card{background:white;border:1px solid #e7eaf1;border-radius:16px;padding:24px}.card strong{display:block;font-size:28px;margin:14px 0}.up{color:#159b70}@media(max-width:650px){.stats{grid-template-columns:1fr}.main{margin:30px auto}}</style></head><body><header class="nav"><span class="brand">${project.title}</span><span>Overview　 Activity　 Settings</span></header><main class="main"><small>WORKSPACE / OVERVIEW</small><h1>${project.title}</h1><p>${project.subtitle}</p><div class="stats">${project.cards.map(c=>`<article class="card"><span>${c[0]}</span><strong>${c[1]}</strong><span class="up">${c[2]} this month</span></article>`).join("")}</div></main></body></html>`;
    const blob = new Blob([html], { type: "text/html" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a"); a.href = url; a.download = project.title.toLowerCase().replace(/[^a-z0-9]+/g, "-") + ".html"; a.click(); URL.revokeObjectURL(url);
    notify("HTML preview exported.");
  };
  const applyInstruction = () => {
    if (!editPrompt.trim()) return;
    setHistory((h) => [...h, project]);
    const updated = { ...project };
    if (/title|name|call it|rename/i.test(editPrompt)) updated.title = editPrompt.replace(/.*(?:title|name|call it|rename)(?: to| as)?/i, "").trim().replace(/^["']|["']$/g, "") || project.title;
    if (/blue/i.test(editPrompt)) updated.subtitle = "A fresh blue direction for your workspace.";
    setProject(updated); setProjectName(updated.title); setEditPrompt("");
    notify("Instruction applied to this local preview.");
  };
  const navItems = [{name:"Create",icon:Plus},{name:"Workspace",icon:Layers3},{name:"Templates",icon:Folder}];
  const snippets = useMemo(() => project
    ? generatedFiles.length
      ? Object.fromEntries(generatedFiles.map((file) => [file.path, file.content]))
      : { "index.html": `<!-- ${project.title} · local preview -->\n<header>\n  <h1>${project.title}</h1>\n  <p>${project.subtitle}</p>\n</header>\n<section class="stats">\n  <!-- dashboard cards -->\n</section>`, "styles.css": `:root {\n  --brand: #6688ff;\n  --surface: #ffffff;\n  --text: #172033;\n}` }
    : {}, [project, generatedFiles]);
  return <div className="app">
    <aside className={"sidebar " + (mobileMenu ? "open" : "")}>
      <div className="brand-row"><div className="brand-symbol">R</div><div><b>RIZQEN<span> STUDIO</span></b><small>BUILD ENVIRONMENT</small></div><button className="mobile-close" onClick={()=>setMobileMenu(false)}><X size={17}/></button></div>
      <button className="workspace-select"><div className="workspace-avatar">R</div><span><b>RIZQEN workspace</b><small>Free workspace</small></span><ChevronDown size={14}/></button>
      <div className="side-label">WORKSPACE</div>
      <nav className="side-nav">{navItems.map(n=><button key={n.name} className={active===n.name?"active":""} onClick={()=>{setActive(n.name);setMobileMenu(false);if(n.name==="Templates")setShowTemplates(true);}}><n.icon size={17}/>{n.name}{n.name==="Workspace"&&project?<span className="nav-live"/>:null}</button>)}</nav>
      <div className="side-label projects-label">YOUR PROJECTS <button onClick={()=>{setProject(null);setPrompt("");setActive("Create");}}><Plus size={14}/></button></div>
      {project?<button className="project-link" onClick={()=>setActive("Workspace")}><span className="project-file"><FileCode2 size={14}/></span><span>{projectName}</span><MoreHorizontal size={15}/></button>:<div className="no-projects">Your projects will appear here.</div>}
      <div className="sidebar-bottom"><div className="upgrade-card"><div className="upgrade-icon"><Zap size={16}/></div><b>Build without limits</b><p>More projects, powerful tools and deployment options are on the roadmap.</p><button onClick={()=>notify("Plans will be introduced in a future release.")}>Explore plans <ArrowUpRight size={13}/></button></div><button className="profile-row"><div className="profile-avatar">M</div><span><b>My account</b><small>Personal workspace</small></span><MoreHorizontal size={16}/></button></div>
    </aside>
    {mobileMenu&&<div className="mobile-scrim" onClick={()=>setMobileMenu(false)}/>}
    <main className="main-area">
      <header className="topbar"><div className="top-left"><button className="mobile-menu" onClick={()=>setMobileMenu(true)}><Menu size={19}/></button><div className="breadcrumbs"><span>RIZQEN STUDIO</span><ChevronRight size={13}/><b>{active}</b></div></div><div className="top-actions"><span className="status-pill"><i/> All systems normal</span><button className="help-btn" onClick={()=>notify("Help centre is coming soon.")}>Help</button><div className="top-avatar">M</div></div></header>
      {active==="Templates"||showTemplates?<section className="templates-page"><div className="page-kicker"><Sparkles size={14}/> START WITH A FOUNDATION</div><h1>Start with a template.</h1><p className="page-sub">Choose a starting point. Make it yours from there.</p><div className="template-grid">{starters.map(t=><button className="template-card" key={t.name} onClick={()=>generate("Create a "+t.name.toLowerCase()+". "+t.desc,t.type)}><div className={"template-icon "+t.color}><t.icon size={21}/></div><div className="template-meta">{t.type}<ArrowUpRight size={14}/></div><h3>{t.name}</h3><p>{t.desc}</p><span className="template-cta">Use template <ArrowRight size={14}/></span></button>)}</div></section>
      :active==="Workspace"&&project?<section className="workspace-page"><div className="workspace-heading"><div><div className="page-kicker"><span className="live-dot"/> PROJECT WORKSPACE</div><input className="project-title-input" value={projectName} onChange={e=>{setProjectName(e.target.value);setProject({...project,title:e.target.value});}}/><p className="page-sub">Your project canvas. Keep shaping the idea.</p></div><div className="heading-actions"><button className="secondary-btn" onClick={()=>setShowCode(!showCode)}><Code2 size={15}/> {showCode?"Hide code":"View code"}</button><button className="primary-btn" onClick={exportHtml}><Download size={15}/> Export HTML</button></div></div><div className={"workspace-grid "+(showCode?"with-code":"")}><div className="canvas-column"><div className="canvas-top"><div><span className="canvas-label">LIVE PREVIEW</span><span className="canvas-state"><i/> Local preview</span></div><button className="icon-btn" onClick={()=>notify("Preview refreshed.")}><ArrowDown size={15}/></button></div><Preview project={project} onEdit={()=>setActive("Create")}/></div>{showCode&&<aside className="code-panel"><div className="code-head"><span><Braces size={14}/> SOURCE FILES</span><button onClick={()=>setShowCode(false)}><X size={15}/></button></div><div className="code-tabs">{Object.keys(snippets).map(s=><button className={codeTab===s?"selected":""} onClick={()=>setCodeTab(s)} key={s}>{s}</button>)}</div><pre><code>{snippets[codeTab]||""}</code></pre><button className="copy-code" onClick={()=>{navigator.clipboard?.writeText(snippets[codeTab]||"");notify("Code copied.");}}><Copy size={13}/> Copy code</button></aside>}</div><div className="instruction-bar"><div className="instruction-icon"><WandSparkles size={17}/></div><div className="instruction-copy"><b>Refine your project</b><small>Try an instruction like “Change the title to Acme Studio”</small></div><div className="instruction-input"><input value={editPrompt} onChange={e=>setEditPrompt(e.target.value)} onKeyDown={e=>e.key==="Enter"&&applyInstruction()} placeholder="Tell Studio what to change..."/><button onClick={applyInstruction}><Send size={15}/></button></div></div><div className="workspace-note"><Sparkles size={13}/> AI source generation is connected. The canvas is still a starter preview; generated source files are available in View code. Backend provisioning, secure build previews and one-click deployment are not enabled yet.</div></section>
      :<section className="create-page"><div className="hero-copy"><div className="page-kicker"><span className="kicker-line"/> THE SOFTWARE CREATION STUDIO</div><h1>Ideas deserve<br/><span>a place to become real.</span></h1><p>Describe what you want to build. Shape it visually. Make it yours.<br className="desktop-break"/> One studio for the software you imagine.</p></div><div className="prompt-card"><div className="prompt-head"><div className="prompt-icon"><Sparkles size={17}/></div><div><b>What are we building today?</b><small>Start with a description. You can refine it as you go.</small></div><span className="prompt-beta">EARLY ACCESS</span></div><textarea value={prompt} onChange={e=>setPrompt(e.target.value)} placeholder="A clean project management dashboard for a creative team, with tasks, deadlines, team members and a weekly overview..." onKeyDown={e=>{if((e.metaKey||e.ctrlKey)&&e.key==="Enter")generate();}}/><div className="prompt-bottom"><div className="prompt-tools"><button onClick={()=>setShowTemplates(true)}><Layers3 size={14}/> Templates</button><span className="tool-divider"/><span><Globe2 size={13}/> Web app</span></div><button className="generate-btn" onClick={()=>generate()} disabled={generating}><Sparkles size={15}/> {generating ? "Generating..." : "Generate with AI"} <ArrowRight size={15}/></button></div></div><div className="suggestion-row"><span>TRY AN IDEA</span>{["A modern agency website","An inventory dashboard","A personal finance app"].map((s,i)=><button key={s} onClick={()=>setPrompt(s)}>{s}<ArrowUpRight size={12}/></button>)}</div><div className="capabilities"><div className="capability"><div className="cap-icon"><WandSparkles size={17}/></div><div><b>Start with a prompt</b><small>Turn a rough idea into a first layout.</small></div></div><div className="capability"><div className="cap-icon"><MousePointerIcon/></div><div><b>Shape it visually</b><small>Preview and refine your direction.</small></div></div><div className="capability"><div className="cap-icon"><Code2 size={17}/></div><div><b>Take your code</b><small>Export a standalone HTML starter.</small></div></div></div><div className="coming-strip"><div className="coming-symbol"><Rocket size={17}/></div><div><b>A bigger canvas is taking shape.</b><span>Backend generation · Mobile apps · Desktop apps · One-click deployment</span></div><span className="coming-tag">ON THE ROADMAP</span></div></section>}
      <footer className="app-footer"><span>© 2026 RIZQEN INTERNATIONAL</span><span>RIZQEN STUDIO <i>·</i> EARLY BUILD 0.1</span></footer>
    </main>
    {toast&&<div className="toast"><Check size={15}/>{toast}</div>}
  </div>;
}

function MousePointerIcon(){return <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="m5 3 14 11-7 1-3 6L5 3Z"/></svg>}
createRoot(document.getElementById("root")).render(<App />);
