import React,{useEffect,useMemo,useRef,useState}from"react";
import{createRoot}from"react-dom/client";
import{LayoutDashboard,PanelsTopLeft,Box,Paintbrush,FileText,Image as ImageIcon,Settings,Monitor,Tablet,Smartphone,Code2,Upload,RefreshCw,Globe,Plus,Trash2,Download,Undo2,Redo2,ExternalLink,Type,MousePointer2,ArrowLeft,ArrowRight,Check,X,Menu,Send,Paperclip,MessageSquare,MessageSquarePlus,PanelRight,Car,Store,User}from"lucide-react";
import JSZip from"jszip";
import"./styles.css";
import Account from"./Account.jsx";
import{Logo}from"./Brand.jsx";
import Landing from"./Landing.jsx";
import{wantsNewSite}from"./intent.js";
import"./dashboard.css";
const sections=["Header & Navigation","Hero Banner","Feature Grid","Stats & Metrics","Testimonials","Pricing Table","Contact Form","Footer"];
const starter='<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>New project</title><link rel="stylesheet" href="styles.css"></head><body><header class="site-header"><a class="brand" href="#">harbor<span>&amp;co</span></a><nav id="main-nav"><a href="#features">Services</a><a href="#about">About</a><a href="#contact">Contact</a></nav><button class="menu-toggle" id="menu-toggle" aria-label="Toggle menu">Menu</button></header><main><section class="hero"><p class="eyebrow">Your business, online</p><h1>Good work deserves to be <em>seen.</em></h1><p class="lead">Tell visitors what you do, why it matters and how to reach you. Replace this with your own words.</p><a class="button" href="#contact">Start a conversation</a></section><section class="features" id="features"><article class="big"><span>01</span><h3>What you offer</h3><p>Describe your main product or service and who it helps.</p></article><article class="lime"><span>02</span><h3>How it works</h3><p>Explain the steps from first hello to finished job.</p></article><article><span>03</span><h3>Why choose you</h3><p>Share what makes your work different.</p></article></section><section class="intro" id="about"><h2>A short story about your business belongs here.</h2><p>When did you start, what do you care about and what can customers expect?</p></section><section class="contact" id="contact"><h2>Let us talk.</h2><form id="contact-form"><input required name="name" placeholder="Your name"><input required type="email" name="email" placeholder="Email address"><textarea name="message" placeholder="Tell us what you need"></textarea><button class="button">Send message</button><p id="form-status" role="status"></p></form></section></main><footer>&copy; <span id="year"></span> Harbor &amp; Co</footer><script src="app.js"></script></body></html>';
const starterCss=':root{--accent:#17684a;--ink:#14201b;--muted:#5f6c65;--paper:#f6f5f1}*{box-sizing:border-box}html{scroll-behavior:smooth}body{margin:0;font-family:Manrope,Arial,sans-serif;color:var(--ink);background:var(--paper)}a{color:inherit;text-decoration:none}.site-header{display:flex;align-items:center;justify-content:space-between;padding:22px 6%}.brand{font-size:21px;font-weight:800;letter-spacing:-1px}.brand span{color:var(--accent)}nav{display:flex;gap:28px;font-size:14px}.menu-toggle{display:none;background:var(--ink);color:#fff;border:0;border-radius:99px;padding:9px 16px}.hero{padding:70px 6% 60px}.eyebrow{display:inline-block;background:#c8f169;border-radius:99px;padding:7px 14px;font-size:12px;font-weight:700}h1{font-size:clamp(44px,8vw,104px);line-height:.98;letter-spacing:-.05em;max-width:11ch;margin:22px 0}h1 em{font-style:normal;color:var(--accent)}.lead{font-size:17px;line-height:1.7;color:var(--muted);max-width:460px}.button{display:inline-block;background:var(--ink);color:#fff;border:0;border-radius:99px;padding:15px 24px;font:700 14px inherit;cursor:pointer;margin-top:14px}.features{display:grid;grid-template-columns:repeat(2,1fr);gap:14px;padding:20px 6% 60px}.features article{background:#fff;border-radius:24px;padding:30px;min-height:190px}.features .big{grid-row:span 2;background:#10231c;color:#fff;display:flex;flex-direction:column;justify-content:flex-end}.features .lime{background:#c8f169}.features h3{font-size:24px;margin:16px 0 8px}.features p{margin:0;line-height:1.7;opacity:.75}.intro{padding:60px 6%;max-width:800px}h2{font-size:clamp(30px,4vw,48px);letter-spacing:-.03em;line-height:1.1;margin:0 0 16px}.intro p{color:var(--muted);line-height:1.8}.contact{margin:0 3% 30px;padding:56px 5%;border-radius:28px;background:#fff}.contact form{display:grid;gap:12px;max-width:520px}.contact input,.contact textarea{padding:15px;border:1px solid #e2dfd5;border-radius:14px;font:inherit;background:var(--paper)}.contact textarea{min-height:110px}.contact .button{justify-self:start;margin:0}footer{padding:26px 6%;color:var(--muted);font-size:13px}@media(max-width:760px){.menu-toggle{display:block}nav{display:none;position:absolute;top:70px;left:4%;right:4%;background:#fff;border-radius:18px;padding:22px;flex-direction:column;box-shadow:0 20px 50px #0002}nav.open{display:flex}.hero{padding-top:36px}.features{grid-template-columns:1fr}.features .big{grid-row:auto}}';
const starterJs="const menu=document.getElementById('menu-toggle');const nav=document.getElementById('main-nav');if(menu&&nav)menu.addEventListener('click',()=>nav.classList.toggle('open'));document.querySelectorAll('a[href^=\"#\"]').forEach(a=>a.addEventListener('click',()=>nav?.classList.remove('open')));const form=document.getElementById('contact-form');if(form)form.addEventListener('submit',e=>{e.preventDefault();const status=document.getElementById('form-status');if(status)status.textContent='Thanks! This demo form is working locally. Connect a backend to receive submissions.';form.reset()});const year=document.getElementById('year');if(year)year.textContent=new Date().getFullYear();";
const initialFiles=[{path:"index.html",content:starter},{path:"styles.css",content:starterCss},{path:"app.js",content:starterJs}];
function App(){
 const[files,setFiles]=useState(initialFiles),[project,setProject]=useState("Untitled Site"),[prompt,setPrompt]=useState(""),[projectType,setProjectType]=useState("Website"),[device,setDevice]=useState("desktop"),[active,setActive]=useState("AI Prompt"),[dark,setDark]=useState(false),[companion,setCompanion]=useState(true),[generating,setGenerating]=useState(false),[toast,setToast]=useState(""),[provider,setProvider]=useState(""),[progress,setProgress]=useState("Ready to create"),[activePage,setActivePage]=useState(0),[codeTab,setCodeTab]=useState("index.html"),[accent,setAccent]=useState("#315fd5"),[history,setHistory]=useState([]),[future,setFuture]=useState([]),[assets,setAssets]=useState([]),[projectNameInput,setProjectNameInput]=useState("Untitled Site");
 const[cloudId,setCloudId]=useState(()=>{try{return localStorage.getItem("rizqen-studio-cloud-id")}catch{return null}});
 useEffect(()=>{try{cloudId?localStorage.setItem("rizqen-studio-cloud-id",cloudId):localStorage.removeItem("rizqen-studio-cloud-id")}catch{}},[cloudId]);
 const newId=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
 const[chat,setChat]=useState([]),[chatId,setChatId]=useState(newId),[fresh,setFresh]=useState(false),[previewOpen,setPreviewOpen]=useState(false),[menu,setMenu]=useState(false);
 const[recent,setRecent]=useState(()=>{try{return JSON.parse(localStorage.getItem("rizqen-studio-recent"))||[]}catch{return[]}});
 const timer=useRef(null),uploadRef=useRef(null),previewRef=useRef(null);
 const[previewRefresh,setPreviewRefresh]=useState(0),[previewStack,setPreviewStack]=useState([0]),[previewStackPos,setPreviewStackPos]=useState(0),[aiStatus,setAiStatus]=useState({loading:true,aiConfigured:false,aiProviders:[]}),[qualityReport,setQualityReport]=useState(null);
 const notify=m=>{setToast(m);clearTimeout(timer.current);timer.current=setTimeout(()=>setToast(""),3200)};
 const htmlPaths=files.filter(f=>/\.html?$/i.test(f.path)).sort((a,b)=>(b.path==="index.html")-(a.path==="index.html"));
 const pageNames=htmlPaths.map(f=>f.path==="index.html"?"Home":f.path.replace(/\.html?$/i,"").replace(/[-_/]+/g," ").replace(/\b\w/g,c=>c.toUpperCase()));
 const activeHtmlPath=htmlPaths[activePage]?.path||"index.html";
 const htmlFile=files.find(f=>f.path===activeHtmlPath)||files.find(f=>f.path==="index.html")||htmlPaths[0];
 const cssFile=files.find(f=>f.path==="styles.css"),jsFile=files.find(f=>f.path==="app.js");
 const html=htmlFile?.content||starter,css=cssFile?.content||"",js=jsFile?.content||"";
 const allHtml=useMemo(()=>{let s=html;s=s.replace(/<link[^>]*styles\.css[^>]*>/gi,"");s=s.replace(/<script[^>]*app\.js[^>]*><\/script>/gi,"");if(!/<head[\s>]/i.test(s))s=s.replace(/<html[^>]*>/i,m=>m+"<head></head>");if(cssFile)s=s.replace(/<\/head>/i,"<style>"+css+"</style></head>");if(jsFile)s=s.replace(/<\/body>/i,"<script>"+js+"</script></body>");assets.forEach(a=>{s=s.split("assets/"+a.name).join(a.data)});const navScript="<script>(function(){document.addEventListener('click',function(e){const a=e.target.closest('a[href]');if(!a)return;const href=a.getAttribute('href');if(!href||/^(https?:|mailto:|tel:|javascript:|#)/i.test(href))return;const path=href.split(/[?#]/)[0].replace(/^\\.\\//,'').replace(/^\\//,'');if(path){e.preventDefault();parent.postMessage({type:'rizqen-studio-navigate',path:path},'*')}})})()<\/script>";s=s.replace(/<\/body>/i,navScript+"</body>");return s},[html,css,js,files,assets]);
 useEffect(()=>{const onPreviewMessage=(event)=>{
   if(event.data?.type!=="rizqen-studio-navigate")return;
   const raw=String(event.data.path||"").split(/[?#]/)[0];
   let requested=raw.replace(/^\.\//,"").replace(/^\/+|\/+$/g,"");
   try{requested=decodeURIComponent(requested)}catch{}
   const norm=value=>String(value||"").replace(/\\/g,"/").replace(/^\/+|\/+$/g,"").toLowerCase();
   const candidates=[requested,requested+".html",requested+"/index.html"];
   const idx=htmlPaths.findIndex(file=>{
     const full=norm(file.path),base=full.split("/").pop();
     return candidates.some(candidate=>norm(candidate)===full||norm(candidate)===base||norm(candidate)===base.replace(/\.html?$/i,""));
   });
   if(idx>=0){
     setPreviewStack(stack=>[...stack.slice(0,previewStackPos+1),idx]);
     setPreviewStackPos(pos=>pos+1);
     setActivePage(idx);
     setCodeTab(htmlPaths[idx].path);
   }else{
     const missing=requested||"unknown page";
     setToast("This link points to '"+missing+"', but that page was not included in the generated project.");
     clearTimeout(timer.current);
     timer.current=setTimeout(()=>setToast(""),4500);
   }
 };window.addEventListener("message",onPreviewMessage);return()=>window.removeEventListener("message",onPreviewMessage)},[htmlPaths,previewStackPos]); 
 function previewBack(){if(previewStackPos>0){const pos=previewStackPos-1;setPreviewStackPos(pos);setActivePage(previewStack[pos]);}} 
 function previewForward(){if(previewStackPos<previewStack.length-1){const pos=previewStackPos+1;setPreviewStackPos(pos);setActivePage(previewStack[pos]);}} 
 function previewGo(index){setPreviewStack(stack=>[...stack.slice(0,previewStackPos+1),index]);setPreviewStackPos(pos=>pos+1);setActivePage(index);} 
 useEffect(()=>{fetch("/api/health").then(r=>r.json()).then(data=>setAiStatus({...data,loading:false})).catch(()=>setAiStatus({loading:false,aiConfigured:false,aiProviders:[],error:"Could not reach the generation service."}))},[]);
 useEffect(()=>{try{const saved=localStorage.getItem("rizqen-studio-project");if(saved){const p=JSON.parse(saved);if(Array.isArray(p.files)&&p.files.length){setFiles(p.files.some(f=>f.path==="index.html"&&f.content.length===2227&&f.content.includes("NORTHSTAR"))&&p.files.some(f=>f.path==="styles.css"&&f.content.length===3658)?initialFiles:p.files);setProject(p.project||"Untitled Site");setAssets(p.assets||[]);if(Array.isArray(p.chat)){setChat(p.chat);if(p.chatId)setChatId(p.chatId);if(p.projectType)setProjectType(p.projectType)}}}}catch{}},[]);
 useEffect(()=>{const take=()=>{try{const idea=JSON.parse(sessionStorage.getItem("rizqen-studio-idea"));if(!idea)return;sessionStorage.removeItem("rizqen-studio-idea");setPrompt(idea.prompt);setProjectType(idea.projectType);setActive("AI Prompt");setChat([]);setChatId(newId());setFresh(true);setPreviewOpen(false)}catch{}};take();window.addEventListener("hashchange",take);return()=>window.removeEventListener("hashchange",take)},[]);
 useEffect(()=>{try{localStorage.setItem("rizqen-studio-project",JSON.stringify({files,project,assets,chat,chatId,projectType}))}catch{}},[files,project,assets,chat,chatId,projectType]);
 useEffect(()=>{if(!chat.length)return;setRecent(list=>[{id:chatId,title:project==="Untitled Site"?chat[0].text.slice(0,40):project,files,assets,chat,projectType},...list.filter(x=>x.id!==chatId)].slice(0,8))},[chat,files,project,assets,chatId]);
 useEffect(()=>{for(let keep=recent.length;keep>=0;keep--){try{localStorage.setItem("rizqen-studio-recent",JSON.stringify(recent.slice(0,keep)));return}catch{}}},[recent]);
 const untouched=files.length===initialFiles.length&&files.every(f=>initialFiles.some(x=>x.path===f.path&&x.content===f.content));
 const hasProject=!fresh&&!untouched;
 const[mode,setMode]=useState(null);
 const editing=hasProject&&(mode?mode==="edit":!wantsNewSite(prompt));
 function saveFiles(next){setHistory(h=>[...h.slice(-29),files]);setFuture([]);setFiles(next)}
 function editFile(path,value){saveFiles(files.map(f=>f.path===path?{...f,content:value}:f))}
 async function generate(){
  const text=prompt.trim();if(generating)return;
  if(text.length<8){notify("Describe what you want in at least 8 characters.");return}
  const update=editing,startingOver=!update&&hasProject,previous=chat,previousId=chatId;
  setGenerating(true);setProgress(update?"Updating your project…":"Designing your pages and writing the code…");setChat(c=>[...c,{role:"user",text}]);setPrompt("");
  try{
   const r=await fetch("/api/generate",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({prompt:text,projectType,files:update?files:undefined})});
   const d=await r.json().catch(()=>({error:"The generation service returned an unreadable response."}));
   if(!r.ok)throw Error(d.error||"Generation failed. Please try again.");
   if(!Array.isArray(d.files)||!d.files.some(f=>f.path==="index.html"))throw Error("The generator did not return a complete website.");
   saveFiles(d.files);setFresh(false);setMode(null);
   if(!update){setCloudId(null);setAssets([]);setProject(d.projectName||"New project");setProjectNameInput(d.projectName||"New project")}
   setProvider(d.provider||"AI provider");setActivePage(0);setPreviewStack([0]);setPreviewStackPos(0);setCodeTab("index.html");setProgress("Project ready");setPreviewOpen(true);
   const checks=d.quality?.checks;
   const answer={role:"ai",text:(d.summary||"Your website is ready.")+(checks?" ("+checks.filter(x=>x.passed).length+"/"+checks.length+" checks passed)":"")};
   if(startingOver){
    /* A different site gets its own chat, so the earlier one stays in Recent. */
    setRecent(list=>list.map(x=>x.id===previousId?{...x,chat:previous}:x));setChatId(newId());setChat([{role:"user",text},answer]);
   }else setChat(c=>[...c,answer]);
  }catch(e){setProgress("Generation failed");setPrompt(text);setChat(c=>[...c,{role:"ai",failed:true,text:e.message}])}
  finally{setGenerating(false)}
 }
 function resetProject(){setFiles(initialFiles);setCloudId(null);setProject("Untitled Site");setProjectNameInput("Untitled Site");setActivePage(0);setPreviewStack([0]);setPreviewStackPos(0);setCodeTab("index.html");setAssets([]);setHistory([]);setFuture([])}
 function newChat(){if(generating)return;setMode(null);if(!chat.length&&!untouched&&!confirm("Start a new chat? Your current project has not been saved to Recent. Export a ZIP first if you need it."))return;resetProject();setChat([]);setChatId(newId());setFresh(false);setPrompt("");setActive("AI Prompt");setPreviewOpen(false);setMenu(false)}
 function openRecent(item){if(generating)return;setMode(null);setFiles(item.files);setAssets(item.assets||[]);setProject(item.title);setProjectNameInput(item.title);setProjectType(item.projectType||"Website");setChat(item.chat);setChatId(item.id);setFresh(false);setPrompt("");setCloudId(null);setHistory([]);setFuture([]);setActivePage(0);setPreviewStack([0]);setPreviewStackPos(0);setCodeTab("index.html");setActive("AI Prompt");setMenu(false)}
 function openCloudProject(p){setFiles(p.files);setAssets(p.assets||[]);setProject(p.name);setProjectNameInput(p.name);setCloudId(p.id);setHistory([]);setFuture([]);setQualityReport(null);setActivePage(0);setPreviewStack([0]);setPreviewStackPos(0);setCodeTab("index.html");setChat([]);setChatId(newId());setFresh(false);setPreviewOpen(true);setActive("AI Prompt");notify("Project opened.")}
 async function exportZip(){const zip=new JSZip();files.forEach(f=>zip.file(f.path,f.content));assets.forEach(a=>zip.file("assets/"+a.name,a.data.split(",")[1]||"","base64"));zip.file("README.txt","Created with RIZQEN STUDIO. Open index.html to preview.\\nBackend code is included when generated as a full-stack project.");const blob=await zip.generateAsync({type:"blob"});const url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download=(project.toLowerCase().replace(/[^a-z0-9]+/g,"-")||"rizqen-project")+".zip";a.click();URL.revokeObjectURL(url);notify("Complete project ZIP downloaded.")}
 function addPage(){const name=window.prompt("Name your new page:")?.trim().slice(0,40);if(!name)return;const path=name.toLowerCase().replace(/[^a-z0-9]+/g,"-")+".html";if(files.some(f=>f.path===path)){notify("A page with that name already exists.");return}saveFiles([...files,{path,content:html.replace(/<title>.*?<\/title>/i,"<title>"+name+"</title>")}]);setActivePage(pageNames.length);setCodeTab(path);notify("Page created.")}
 function removePage(){const path=htmlPaths[activePage]?.path;if(!path||path==="index.html"){notify("The home page cannot be deleted.");return}saveFiles(files.filter(f=>f.path!==path));setActivePage(0);setPreviewStack([0]);setPreviewStackPos(0);setCodeTab("index.html")}
 function openPreview(){const srcdoc=allHtml.replace(/&/g,"&amp;").replace(/"/g,"&quot;");const page='<!doctype html><meta charset="utf-8"><title>Preview</title><style>html,body{margin:0;height:100%}iframe{border:0;width:100%;height:100%}</style><iframe sandbox="allow-scripts allow-forms" srcdoc="'+srcdoc+'"></iframe>';window.open(URL.createObjectURL(new Blob([page],{type:"text/html"})),"_blank")}
 async function addAsset(e){for(const f of [...e.target.files||[]]){if(f.size>3*1024*1024){notify(f.name+" is over 3 MB.");continue}const data=await new Promise(resolve=>{const r=new FileReader();r.onload=()=>resolve(r.result);r.readAsDataURL(f)});setAssets(a=>[...a,{name:f.name,data}])}if(e.target.files?.length)notify("Assets added to this project.")}
 function insertComponent(kind){const snippets={heading:'<section class="custom-block"><h2>Your new heading</h2><p>Add a clear supporting message here.</p></section>',button:'<a class="button" href="#contact">Explore more</a>',card:'<article class="custom-card"><h3>New feature</h3><p>Describe the value this feature brings.</p></article>',image:'<img src="assets/your-image.png" alt="Describe the image" style="max-width:100%;height:auto">',form:'<form class="custom-form"><label>Name<input required name="name"></label><label>Email<input required type="email" name="email"></label><button class="button">Submit</button></form>'};const snippet=snippets[kind];editFile(htmlFile?.path||"index.html",html.replace("</main>",snippet+"</main>"));setActive("Code");setCodeTab("index.html");notify(kind+" added to your page.")}
 function applyAccent(){let next=css.replace(/--accent\s*:\s*#[0-9a-f]{3,8}/i,"--accent:"+accent);if(next===css&&!/--accent\s*:/.test(css))next=":root{--accent:"+accent+"}\n"+css;editFile("styles.css",next);notify("Theme color updated in preview.")}
 function toggleSection(index,checked){const doc=new DOMParser().parseFromString(html,"text/html"),nodes=[...doc.body.querySelectorAll("header,body>section,main>section,footer")],target=nodes[index];if(target){target.hidden=!checked;editFile(htmlFile?.path||"index.html","<!doctype html>\n"+doc.documentElement.outerHTML)}}
 function undo(){if(!history.length)return;setFuture(f=>[files,...f]);setFiles(history[history.length-1]);setHistory(h=>h.slice(0,-1))}
 function redo(){if(!future.length)return;setHistory(h=>[...h,files]);setFiles(future[0]);setFuture(f=>f.slice(1))}
 async function copyShare(){try{await navigator.clipboard.writeText(window.location.href);notify("Studio link copied. Your project is saved in this browser.")}catch{notify("Copy the browser address to share RIZQEN STUDIO.")}}
 async function publish(){await exportZip();window.open("https://app.netlify.com/drop","_blank","noopener,noreferrer");notify("ZIP ready. Upload it to Netlify Drop to publish your website.")}
 const tools=[["Layout",PanelsTopLeft],["Components",Box],["Styling",Paintbrush],["Pages",FileText],["Assets",ImageIcon],["Code",Code2]];
 const ideas=[["Car dealership",Car,"A car dealership website with a showroom, car details and a test-drive booking form.","Website"],["Shop website",Store,"A shop website with a product catalogue, product details and an order enquiry form.","Website"],["Product dashboard",LayoutDashboard,"A product dashboard for my business to manage products, stock and sales.","Product dashboard"],["Portfolio",User,"A personal portfolio website with my projects, skills and a contact form.","Website"]];
 const openTool=n=>{setActive(n);setMenu(false)};
 const chatting=active==="AI Prompt";
 return <div className={"nx"+(previewOpen?" with-preview":"")+(menu?" menu-open":"")}>
 <aside className="nx-side">
  <button className="nx-brand" title="Home" onClick={()=>{window.location.hash=""}}><Logo size={34}/><strong>RIZQEN STUDIO</strong></button>
  <button className="nx-new" onClick={newChat} disabled={generating}><MessageSquarePlus size={16}/> New chat</button>
  <div className="nx-scroll">
   <p className="nx-label">Recent</p>
   {recent.length===0&&<p className="nx-empty">Your projects will appear here.</p>}
   {recent.map(item=><button key={item.id} className={"nx-item "+(chat.length&&item.id===chatId?"on":"")} disabled={generating} onClick={()=>openRecent(item)}><MessageSquare size={14}/><span>{item.title}</span></button>)}
   <p className="nx-label">Tools</p>
   {tools.map(([n,I])=><button key={n} className={"nx-item "+(active===n?"on":"")} onClick={()=>openTool(n)}><I size={15}/><span>{n}</span></button>)}
   <button className={"nx-item "+(active==="Settings"?"on":"")} onClick={()=>openTool("Settings")}><Settings size={15}/><span>Settings</span></button>
  </div>
  <div className="nx-project"><b>{project}</b><small>{files.length} files · {assets.length} assets</small><button onClick={exportZip}><Download size={14}/> Export ZIP</button><button className="nx-primary" onClick={publish}>Publish ↗</button></div>
 </aside>
 <button className="nx-scrim" aria-label="Close menu" onClick={()=>setMenu(false)}/>
 <main className="nx-main">
  <header className="nx-head">
   <button className="nx-icon nx-burger" aria-label="Open menu" onClick={()=>setMenu(true)}><Menu size={18}/></button>
   {chatting?<select className="nx-model" aria-label="What are we building?" value={projectType} onChange={e=>setProjectType(e.target.value)}><option>Website</option><option>Product dashboard</option><option>Full-stack web app</option></select>:<button className="nx-model" onClick={()=>setActive("AI Prompt")}>← Back to chat</button>}
   <button className="nx-view" onClick={()=>setPreviewOpen(v=>!v)}><PanelRight size={16}/> {previewOpen?"Hide website":"View website"}</button>
  </header>
  {chatting?<>
   <div className="nx-body">
    {chat.length===0?<div className="nx-welcome">
      <div className="nx-orb"/>
      <h1>What shall we build today?</h1>
      <p>Describe a website or dashboard and watch it appear beside the chat.</p>
      <div className="nx-ideas">{ideas.map(([n,I,text,type])=><button key={n} onClick={()=>{setPrompt(text);setProjectType(type)}}><b><I size={15}/> {n}</b><span>{text}</span></button>)}</div>
     </div>:<div className="nx-thread" aria-live="polite">
      {chat.map((m,i)=><div key={i} className={"nx-msg "+m.role+(m.failed?" failed":"")}>{m.text}</div>)}
      {generating&&<div className="nx-msg ai nx-typing"><i/><i/><i/> {progress}</div>}
      {!generating&&chat.at(-1)?.role==="ai"&&!chat.at(-1).failed&&<button className="nx-open" onClick={()=>setPreviewOpen(true)}><PanelRight size={15}/> Open website</button>}
     </div>}
   </div>
   <form className="nx-composer" onSubmit={e=>{e.preventDefault();generate()}}>
    {hasProject&&<div className="nx-mode" role="group" aria-label="What should the AI do?"><button type="button" aria-pressed={editing} onClick={()=>setMode("edit")}>Edit this site</button><button type="button" aria-pressed={!editing} onClick={()=>setMode("new")}>Make a new site</button></div>}
    <textarea value={prompt} onChange={e=>setPrompt(e.target.value)} onKeyDown={e=>{if(e.key==="Enter"&&!e.shiftKey&&window.matchMedia("(pointer:fine)").matches){e.preventDefault();generate()}}} placeholder={hasProject?"Ask for a change…":"Describe your website…"} aria-label="Message" maxLength={6000}/>
    <div><button type="button" className="nx-chip" onClick={()=>openTool("Assets")}><Paperclip size={14}/> Images</button><button type="button" className="nx-chip" onClick={()=>openTool("Code")}><Code2 size={14}/> Code</button><button type="submit" className="nx-send" aria-label="Send" disabled={generating||!prompt.trim()}><Send size={16}/></button></div>
   </form>
  </>:<div className="nx-tools settings">
   <h3>{active==="Code"?"Source Code":active}</h3>
 {active==="Layout"&&<><label>Page sections</label><p className="helper">Show or hide detected sections in your current page.</p>{sections.map((s,i)=><label className="setting-row"><input type="checkbox" defaultChecked onChange={e=>toggleSection(i,e.target.checked)}/>{s}</label>)}<hr/><label>Preview width</label><select onChange={e=>document.documentElement.style.setProperty("--studio-page-width",e.target.value)}><option value="1200px">Wide</option><option value="1000px">Standard</option><option value="760px">Narrow</option></select></>}
 {active==="Components"&&<><label>Add a component to the page</label><p className="helper">Choose a component to insert it into your HTML source.</p>{[["heading",Type],["button",MousePointer2],["card",Box],["image",ImageIcon],["form",FileText]].map(([n,I])=><button className="component-choice" onClick={()=>insertComponent(n)}><I size={16}/><span>{n[0].toUpperCase()+n.slice(1)}</span><Plus size={14}/></button>)}</>}
 {active==="Styling"&&<><label>Brand accent</label><div className="colors">{["#315fd5","#3995e8","#17345f","#dda52e","#27343c","#269b78","#b94c70"].map(c=><button style={{background:c}} className={accent===c?"picked":""} onClick={()=>setAccent(c)}/>)}</div><input type="color" value={accent} onChange={e=>setAccent(e.target.value)}/><button className="wide" onClick={applyAccent}>Apply theme color</button><hr/><label>Custom CSS</label><textarea className="code-editor small-code" value={css} onChange={e=>editFile("styles.css",e.target.value)}/></>}
 {active==="Pages"&&<><label>Project pages</label>{pageNames.map((n,i)=><button className={"page-choice "+(activePage===i?"chosen":"")} onClick={()=>{previewGo(i);setCodeTab(htmlPaths[i].path)}}><FileText size={15}/>{n}<span>{i===0?"Home":""}</span></button>)}<button className="wide" onClick={addPage}><Plus size={14}/> Add page</button><button className="wide danger" onClick={removePage}><Trash2 size={14}/> Delete selected page</button><p className="helper">Each page is included as a separate HTML file in the ZIP.</p></>}
 {active==="Assets"&&<><label>Project assets</label><button className="wide" onClick={()=>uploadRef.current?.click()}><Upload size={14}/> Upload images / files</button><input ref={uploadRef} type="file" accept="image/*,.svg,.pdf" multiple hidden onChange={addAsset}/>{assets.map(a=><div className="asset-row"><ImageIcon size={15}/><span>{a.name}</span><button onClick={()=>setAssets(x=>x.filter(y=>y!==a))}><Trash2 size={13}/></button></div>)}<p className="helper">Files up to 3 MB are included in your ZIP under assets/.</p></>}
 {active==="Code"&&<><label>Project files</label>{files.map(f=><button className={"file-choice "+(codeTab===f.path?"chosen":"")} onClick={()=>setCodeTab(f.path)}><Code2 size={14}/>{f.path}</button>)}<textarea className="code-editor" spellCheck="false" value={files.find(f=>f.path===codeTab)?.content||""} onChange={e=>editFile(codeTab,e.target.value)}/><p className="helper">Edits update the live preview immediately.</p></>}
 {active==="Settings"&&<div className="settings-hub">
 <Account config={aiStatus.cloud} snapshot={{name:project,files,assets}} cloudId={cloudId} setCloudId={setCloudId} onOpen={openCloudProject} notify={notify}/>
 <section className="settings-group"><h4>Project details</h4><label>Project name</label><input value={projectNameInput||project} onChange={e=>setProjectNameInput(e.target.value)} placeholder="Name your project"/><button className="wide" onClick={()=>{setProject(projectNameInput.trim()||"Untitled Site");notify("Project name saved.")}}>Save project name</button><div className="settings-summary"><span>Files</span><b>{files.length}</b><span>Pages</span><b>{pageNames.length}</b><span>Uploaded assets</span><b>{assets.length}</b></div></section>
 <section className="settings-group"><h4>AI generation</h4><p className="helper">{aiStatus.loading?"Checking AI service…":aiStatus.aiConfigured?"AI service is connected.":"AI service is not currently configured."}</p><div className="ai-status-line"><span className={aiStatus.aiConfigured?"status-dot online":"status-dot"}></span><b>{aiStatus.aiConfigured?"Provider keys detected":"No provider keys detected"}</b></div>{aiStatus.aiProviders?.length>0&&<ul className="provider-list">{aiStatus.aiProviders.map(p=><li>{p}</li>)}</ul>}<p className="settings-note">RIZQEN STUDIO does not add a per-user generation allowance. Free AI providers still enforce their own usage quotas, rate limits and availability. If one provider is busy, the server tries the next configured provider. No free API can guarantee unlimited generation for multiple users.</p><small>API keys are managed privately in the hosting environment, not in this browser.</small></section>
 <section className="settings-group"><h4>Project storage & safety</h4><p className="helper">Your current project is saved in this browser on this device. Use Account above to save a copy to the cloud.</p><button className="wide" onClick={exportZip}><Download size={14}/> Back up project (ZIP)</button><button className="wide danger" onClick={newChat}><Plus size={14}/> Start a new project</button></section>
 <section className="settings-group about-settings"><h4>About RIZQEN STUDIO</h4><p>Build and edit websites and web-app source projects, preview your work, and export the files.</p><small>Version 0.2 · RIZQEN INTERNATIONAL</small></section>
 </div>}
 <div className="panel-bottom"><button onClick={undo} disabled={!history.length}><Undo2 size={14}/> Undo</button><button onClick={redo} disabled={!future.length}><Redo2 size={14}/> Redo</button></div>
  </div>}
 </main>
 {previewOpen&&<section className="nx-preview" aria-label="Website preview">
  <div className="nx-bar">
   <button className="nx-icon" title="Close preview" aria-label="Close preview" onClick={()=>setPreviewOpen(false)}><X size={16}/></button>
   <button className="nx-icon" title="Back" aria-label="Go back" disabled={previewStackPos===0} onClick={previewBack}><ArrowLeft size={15}/></button>
   <button className="nx-icon" title="Forward" aria-label="Go forward" disabled={previewStackPos>=previewStack.length-1} onClick={previewForward}><ArrowRight size={15}/></button>
   <button className="nx-icon" title="Refresh preview" aria-label="Refresh preview" onClick={()=>setPreviewRefresh(v=>v+1)}><RefreshCw size={14}/></button>
   <div className="nx-url"><Globe size={12}/><span>{project.toLowerCase().replace(/\s+/g,"-")}</span></div>
   <div className="nx-devices">{[["desktop",Monitor],["tablet",Tablet],["mobile",Smartphone]].map(([v,I])=><button key={v} className={device===v?"on":""} onClick={()=>setDevice(v)} title={v}><I size={15}/></button>)}</div>
   <button className="nx-icon" title="Open preview in new tab" aria-label="Open preview in new tab" onClick={openPreview}><ExternalLink size={14}/></button>
  </div>
  <div className="nx-stage">{generating&&<div className="generation-overlay" role="status" aria-live="polite"><div className="generation-card"><span className="generation-spinner"></span><b>Creating your project</b><strong>{progress}</strong><p>RIZQEN STUDIO is waiting for the AI to finish the source files. Your current preview stays visible until the new project is ready.</p><div className="generation-track"><i/></div><small>This may take a little while depending on the AI provider.</small></div></div>}<div className={"nx-frame "+device}><iframe key={previewRefresh} ref={previewRef} title="Generated website live preview" srcDoc={allHtml} sandbox="allow-scripts allow-forms"/></div></div>
 </section>}
 {toast&&<div className="toast"><Check size={14}/>{toast}</div>}</div>
}
function Root(){
 const inStudio=()=>window.location.hash==="#studio";
 const[studio,setStudio]=useState(inStudio),[visited,setVisited]=useState(inStudio);
 useEffect(()=>{const change=()=>{const open=inStudio();setStudio(open);if(open)setVisited(true);window.scrollTo(0,0)};window.addEventListener("hashchange",change);return()=>window.removeEventListener("hashchange",change)},[]);
 function start(idea){try{if(idea)sessionStorage.setItem("rizqen-studio-idea",JSON.stringify(idea))}catch{}window.location.hash="studio"}
 /* The studio stays mounted after its first visit so work in progress is not lost. */
 return<>{!studio&&<Landing onStart={start}/>}{visited&&<div className="studio-shell" hidden={!studio}><App/></div>}</>
}
createRoot(document.getElementById("root")).render(<Root/>);