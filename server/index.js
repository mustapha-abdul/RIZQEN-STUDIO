import express from "express";
import path from "node:path";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const app = express();
const PORT = Number(process.env.PORT || 3001);
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");
const dist = path.join(root, "dist");
const frontendSkill = readFileSync(path.join(root, "skills/frontend-design/SKILL.md"), "utf8");

app.disable("x-powered-by");
app.set("trust proxy", 1);
app.use(express.json({ limit: "32kb" }));

function configuredProviders() {
  return [
    { name: "Google Gemini", key: process.env.GEMINI_API_KEY },
    { name: "Groq", key: process.env.GROQ_API_KEY },
    { name: "OpenRouter free models", key: process.env.OPENROUTER_API_KEY }
  ].filter((provider) => Boolean(provider.key));
}

app.get("/api/health", (_req, res) => {
  res.json({
    status: "ok",
    service: "rizqen-studio",
    aiConfigured: configuredProviders().length > 0,
    aiProviders: configuredProviders().map((provider) => provider.name)
  });
});


function addMotionPolish(files) {
  const css = files.find((file) => file.path.toLowerCase() === "styles.css");
  if (css && !css.content.includes("RIZQEN STUDIO MOTION LAYER")) {
    css.content += "\n\n/* RIZQEN STUDIO MOTION LAYER */\n" +
      ":root{scroll-behavior:smooth}" +
      "a,button,[role=button],input,select,textarea,.card,.service-card,.project-card,.gallery-item{transition:color .22s ease,background-color .22s ease,border-color .22s ease,box-shadow .28s ease,transform .28s cubic-bezier(.2,.75,.25,1),opacity .28s ease}" +
      "button:hover,[role=button]:hover,.card:hover,.service-card:hover,.project-card:hover,.gallery-item:hover{transform:translateY(-3px)}" +
      "img{transition:transform .6s cubic-bezier(.2,.75,.25,1)}.gallery-item:hover img,.image-card:hover img{transform:scale(1.035)}" +
      "@keyframes rz-fade-up{from{opacity:0;transform:translateY(22px)}to{opacity:1;transform:translateY(0)}}" +
      "@keyframes rz-soft-zoom{from{opacity:0;transform:scale(.975)}to{opacity:1;transform:scale(1)}}" +
      "@media(prefers-reduced-motion:no-preference){body.rz-motion-ready .rz-reveal{opacity:0;transform:translateY(22px);transition:opacity .65s ease,transform .65s cubic-bezier(.2,.75,.25,1)}body.rz-motion-ready .rz-reveal.rz-visible{opacity:1;transform:none}.hero h1,.hero-title,.hero-content h1{animation:rz-fade-up .75s both}.hero p,.hero-subtitle{animation:rz-fade-up .75s .12s both}.hero .btn,.hero a.button,.hero-cta{animation:rz-fade-up .75s .22s both}.hero img,.hero-media{animation:rz-soft-zoom .9s .12s both}}" +
      "@media(prefers-reduced-motion:reduce){*,*::before,*::after{scroll-behavior:auto!important;animation-duration:.01ms!important;animation-iteration-count:1!important;transition-duration:.01ms!important}}";
  }
  const js = files.find((file) => file.path.toLowerCase() === "app.js");
  if (js && !js.content.includes("RIZQEN_STUDIO_MOTION_LAYER")) {
    js.content += "\n\n/* RIZQEN_STUDIO_MOTION_LAYER */\n" +
      "(function(){if(window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;" +
      "const start=()=>{document.body.classList.add('rz-motion-ready');" +
      "const els=document.querySelectorAll('main section,main article,.section,.service-card,.project-card,.feature-card,.gallery-item,.testimonial,.pricing-card');" +
      "els.forEach(el=>el.classList.add('rz-reveal'));" +
      "if(!('IntersectionObserver' in window)){els.forEach(el=>el.classList.add('rz-visible'));return;}" +
      "const ob=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('rz-visible');ob.unobserve(e.target)}}),{threshold:.12,rootMargin:'0px 0px -35px 0px'});" +
      "els.forEach(el=>ob.observe(el));};" +
      "if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();})();";
  }
  return files;
}

function normalizeFiles(input) {
  if (!Array.isArray(input)) return [];
  const seen = new Set();
  const files = input
    .filter((file) => file && typeof file.path === "string" && typeof file.content === "string" && file.content.trim())
    .map((file) => {
      let filePath = file.path.trim().replace(/^\.\//, "").replace(/\\/g, "/");
      const lower = filePath.split("/").pop().toLowerCase();
      if (["style.css", "main.css", "theme.css", "styles.css"].includes(lower)) filePath = "styles.css";
      if (["script.js", "main.js", "javascript.js", "app.js"].includes(lower)) filePath = "app.js";
      return { path: filePath, content: file.content.slice(0, 60000) };
    })
    .filter((file) => file.path && !file.path.startsWith("/") && !file.path.split("/").includes("..") && !file.path.includes(":"))
    .filter((file) => { const key = file.path.toLowerCase(); if (seen.has(key)) return false; seen.add(key); return true; })
    .slice(0, 14);

  if (!files.some((file) => file.path.toLowerCase() === "index.html")) {
    const html = files.find((file) => file.path.toLowerCase().endsWith(".html"));
    if (html) html.path = "index.html";
  }
  if (!files.some((file) => file.path.toLowerCase() === "styles.css")) {
    files.push({ path: "styles.css", content: "*,*::before,*::after{box-sizing:border-box}html{scroll-behavior:smooth}body{margin:0;font-family:Inter,Arial,sans-serif;line-height:1.6;color:#172033;background:#fff}img,video{max-width:100%;height:auto}a{color:inherit}button,input,textarea,select{font:inherit}:focus-visible{outline:3px solid #4f7cff;outline-offset:3px}@media(max-width:768px){.container,.wrapper,main{max-width:100%;padding-left:20px;padding-right:20px}nav{flex-wrap:wrap}}" });
  }
  if (!files.some((file) => file.path.toLowerCase() === "app.js")) {
    files.push({ path: "app.js", content: "document.addEventListener('DOMContentLoaded',()=>{const toggle=document.querySelector('[data-menu-toggle],.menu-toggle,#menu-toggle');const nav=document.querySelector('[data-menu],.mobile-nav,#main-nav,nav');if(toggle&&nav)toggle.addEventListener('click',()=>{const open=nav.classList.toggle('is-open');toggle.setAttribute('aria-expanded',String(open));});document.querySelectorAll('form').forEach(form=>form.addEventListener('submit',event=>{if(!form.checkValidity()){event.preventDefault();form.reportValidity();}}));});" });
  }
  for (const page of files.filter((file) => file.path.toLowerCase().endsWith(".html"))) {
    page.content = page.content.replace(/(<link[^>]*href=["'])[^"']*(?:style|styles|main|theme)\.css(["'][^>]*>)/gi, '$1styles.css$2');
    page.content = page.content.replace(/(<script[^>]*src=["'])[^"']*(?:script|main|app|javascript)\.js(["'][^>]*><\/script>)/gi, '$1app.js$2');
    if (!/<link[^>]*styles\.css[^>]*>/i.test(page.content)) {
      page.content = page.content.replace(/<\/head>/i, '<link rel="stylesheet" href="styles.css"></head>');
    }
    if (!/<script[^>]*app\.js[^>]*><\/script>/i.test(page.content)) {
      page.content = page.content.replace(/<\/body>/i, '<script src="app.js"></script></body>');
    }
  }
  return files;
}

const system = [
  "You are the code-generation engine for RIZQEN STUDIO.",
  "Act as a senior product designer and front-end engineer. Build a complete, professional, production-quality first version from the user's brief, not a generic template.",
  "Return one valid JSON object only, with projectName (string), summary (string), and files (array). The user will specify either Website or Full-stack web app.",
  "The files array MUST contain index.html, styles.css and app.js as separate files. index.html must be a complete HTML document and MUST include <link rel=\"stylesheet\" href=\"styles.css\"> in its head and <script src=\"app.js\"></script> before body close. CSS must contain the actual full visual design, not a tiny placeholder. app.js must contain working interactions.",
  "WEBSITE SCOPE: Do not default to a single landing page. Unless the user explicitly asks for a one-page website, create a complete multi-page website appropriate to the brief. For a typical company/business website include at least: index.html (Home), about.html (About), services.html or products.html (Services/Products), and contact.html (Contact). Add pricing.html, portfolio.html, FAQ.html, blog.html, booking.html, dashboard.html or other pages when the brief requires them. Every page must have its own complete meaningful content, consistent shared navigation/footer, responsive design, and working links to the other pages. Do not create empty placeholder pages or put all page content into index.html. If the brief describes a web application, build its actual application screens and workflows rather than marketing-only pages.",
  "NAVIGATION AND PAGE FILES: Every internal navigation link must point to an actual generated HTML file using a relative path. The homepage must link to all major pages. Every secondary page must link back home and to the other relevant pages. Ensure each requested page is included in the files array with its own path and complete HTML. Keep styles.css and app.js shared and linked correctly from all pages.",
  "RESPONSIVE REQUIREMENTS: mobile-first CSS; include the viewport meta tag; use flexible grids, fluid sizing with minmax/clamp, responsive images, and breakpoints around 768px and 1024px; no fixed desktop-width layouts or horizontal overflow; navigation must collapse into a working mobile menu.",
  "INTERACTION REQUIREMENTS: every visible button, link, tab, menu, form, search, filter, toggle and CTA must work. Implement real client-side behavior in app.js; forms must validate and show success/error feedback; menus must open/close; tabs must switch content; buttons must perform their labelled action. Never render dead buttons or href='#' placeholders.",
  "MOTION REQUIREMENTS: add refined transitions for hover, focus, open/close and state changes; add subtle entrance/reveal animations using CSS keyframes and IntersectionObserver where appropriate; respect prefers-reduced-motion; avoid excessive motion.",
  "IMAGE REQUIREMENTS (MANDATORY): A professional website must use relevant real photographs, not empty grey boxes, emoji, gradients pretending to be photos, or generic abstract placeholders. Include at least 3 meaningful images for a typical business/brand website (hero plus relevant content/gallery images), unless the brief genuinely does not need imagery. Use reliable direct image URLs from the Unsplash CDN in this format: https://images.unsplash.com/photo-IMAGE_ID?w=1600&auto=format&fit=crop&q=85 . Choose image IDs that match the actual industry and subject; examples: modern office/team photo-1497366754035-f200968a6e72, collaborative team photo-1521737711867-e3b97375f902, meeting photo-1556761175-b413da4baf72, restaurant interior photo-1517248135467-4c7edcad34c4, plated food photo-1546549032-9571cd6b27df, fashion portrait photo-1539109136881-3be0616acf4b, sneakers/product photo-1542291026-7eec264c27ff, architecture photo-1600607687939-ce8a6c25118c, travel landscape photo-1500530855697-b586d89ba3ee, fitness photo-1534438327276-14e5300c3a48. Do not use random image URLs, broken placeholder services, or repeat one image for every section. Use object-fit:cover, responsive sizing, meaningful alt text, loading=lazy except the hero image, and a deliberate crop. If a suitable photo cannot be selected, use a visually strong designed graphic built with CSS/SVG rather than a broken image.",
  "MOTION AND POLISH REQUIREMENTS (MANDATORY): The finished website must feel smooth and alive, not static. Create a deliberate first-load sequence for the hero (headline, supporting copy, CTA and visual entering in a short stagger); use IntersectionObserver to reveal below-the-fold sections as they enter view; animate navigation/mobile menu, accordions, tabs, modals and dropdowns; add tasteful hover/focus transitions to buttons, links, cards and image crops; use transform and opacity for smooth 180–450ms motion with a considered easing curve; add subtle floating/parallax only when it suits the brief. Do not animate every element randomly or make content hard to read. Include @keyframes, transition rules and functional JS observers. Respect prefers-reduced-motion by disabling/reducing nonessential movement. Do not leave animation as a future TODO.",
  "VISUAL QUALITY GATE: Before returning the JSON, inspect the brief as a creative director: choose a distinctive palette, type pairing, composition and image direction specific to the industry; ensure the hero has a strong image/visual, sections have varied layouts (not identical repeated cards), clear spacing, depth and hierarchy; ensure the site looks complete on a 1440px desktop and a 390px phone. Avoid generic SaaS template layouts unless the brief explicitly asks for SaaS.";
  "QUALITY REQUIREMENTS: polished visual hierarchy, consistent spacing and typography, accessible semantic HTML, keyboard navigation, visible focus states, appropriate aria labels, good contrast, loading/empty states where relevant, and realistic complete content rather than lorem ipsum.",
  "For Website projects, use plain HTML, CSS and browser JavaScript. For Full-stack web app projects, generate a complete separated frontend and backend project: include frontend files, server/index.js (Node.js + Express), package.json with required dependencies and scripts, .env.example containing placeholder variable names only, and README.md with setup/run instructions. Generate REST API routes, input validation, consistent error handling, secure password hashing if authentication is requested, role-based authorization where needed, and database schema/migrations using a sensible database choice. Use parameterized queries/ORM patterns, never concatenate untrusted SQL. Never hardcode secrets, credentials or production URLs. Include a health endpoint and clear API documentation. Backend source is downloadable project code and must not be executed by RIZQEN STUDIO preview server.",
  "Do not claim forms, payments, authentication or external services are connected unless they truly are. For unavailable backend actions, provide a clear honest demo interaction.",
  "For Website projects return up to 10 files. For Full-stack web app projects return up to 14 files. Include all essential backend source, package.json, .env.example and README.md. Keep each file concise but complete. No markdown fences."
].join(" ") + "\n\nMANDATORY FRONTEND DESIGN SKILL:\n" + frontendSkill;

function parseJsonContent(raw) {
  if (typeof raw !== "string" || !raw.trim()) throw new Error("The AI provider returned an empty response.");
  const cleaned = raw.trim().replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "").replace(/,\s*([}\]])/g, "$1");
  try { return JSON.parse(cleaned); }
  catch {
    const first = cleaned.indexOf("{");
    const last = cleaned.lastIndexOf("}");
    if (first >= 0 && last > first) {
      try { return JSON.parse(cleaned.slice(first, last + 1)); } catch {}
    }
    throw new Error("The AI response was not valid project data.");
  }
}

async function callOpenAICompatible({ name, url, key, model, prompt, projectType, repair }) {
  const user = repair
    ? `Your previous response did not contain a usable index.html. Correct it now. Return a complete project with path exactly "index.html". Obey all mobile-first responsive, working interaction, accessibility and motion requirements. Project type: ${projectType}. Brief: ${prompt}`
    : `Project type: ${projectType}\nProject brief: ${prompt}\nGenerate the project files now.`;
  const response = await fetch(url, {
    method: "POST",
    headers: { "Authorization": `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      model,
      temperature: 0.2,
      max_tokens: 10000,
      messages: [{ role: "system", content: system }, { role: "user", content: user }]
    }),
    signal: AbortSignal.timeout(Number(process.env.AI_PROVIDER_TIMEOUT_MS || 45000))
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(payload?.error?.message || `${name} request failed (${response.status}).`);
    error.status = response.status;
    throw error;
  }
  const raw = payload?.choices?.[0]?.message?.content;
  return parseJsonContent(raw);
}

async function callGemini(prompt, projectType, repair) {
  const user = repair
    ? `Your previous response did not contain a usable index.html. Correct it. Return complete project JSON with index.html, styles.css and app.js. Project type: ${projectType}. Brief: ${prompt}`
    : `Project type: ${projectType}\nProject brief: ${prompt}\nGenerate the complete project files now.`;
  const model = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";
  const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(process.env.GEMINI_API_KEY)}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: system + " Output only valid JSON. Do not use markdown fences." }] },
      contents: [{ role: "user", parts: [{ text: user }] }],
      generationConfig: {
        maxOutputTokens: 16384,
        responseMimeType: "application/json",
        responseSchema: {
          type: "OBJECT",
          properties: {
            projectName: { type: "STRING" },
            summary: { type: "STRING" },
            files: {
              type: "ARRAY",
              items: {
                type: "OBJECT",
                properties: {
                  path: { type: "STRING" },
                  content: { type: "STRING" }
                },
                required: ["path", "content"]
              }
            }
          },
          required: ["projectName", "summary", "files"]
        }
      }
    }),
    signal: AbortSignal.timeout(Number(process.env.AI_PROVIDER_TIMEOUT_MS || 45000))
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    const message = payload?.error?.message || `Google Gemini request failed (${response.status}).`;
    const error = new Error(message);
    error.status = response.status;
    throw error;
  }
  const candidate = payload?.candidates?.[0];
  const raw = candidate?.content?.parts?.map((part) => part.text || "").join("");
  if (!raw) {
    const reason = candidate?.finishReason || payload?.promptFeedback?.blockReason || "No candidate text returned";
    throw new Error(`Gemini returned no project text (${reason}).`);
  }
  try {
    return parseJsonContent(raw);
  } catch (error) {
    throw new Error(`Gemini response could not be parsed as project JSON: ${error.message}; finishReason=${candidate?.finishReason || "unknown"}.`);
  }
}


function escapeHtml(value = "") {
  return String(value).replace(/[&<>"']/g, (char) => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" })[char]);
}

async function searchRelatedImages(prompt) {
  const stop = new Set(["build","create","make","website","web","site","design","professional","modern","responsive","for","with","and","the","that","this","from","your","our","business","company","page","pages"]);
  const terms = String(prompt).toLowerCase().replace(/[^a-z0-9\s-]/g," ").split(/\s+/).filter((word) => word.length > 2 && !stop.has(word)).slice(0,7);
  const query = terms.join(" ") || "business workplace";
  const url = new URL("https://commons.wikimedia.org/w/api.php");
  url.search = new URLSearchParams({
    action:"query", generator:"search", gsrsearch:query, gsrnamespace:"6", gsrlimit:"8",
    prop:"imageinfo", iiprop:"url|extmetadata", iiurlwidth:"1400", format:"json"
  }).toString();
  try {
    const response = await fetch(url, {
      headers: { "User-Agent":"RIZQENStudio/1.0 (website image search; contact: support@rizqen.com)" },
      signal: AbortSignal.timeout(9000)
    });
    if (!response.ok) throw new Error("Image search returned " + response.status);
    const payload = await response.json();
    return Object.values(payload?.query?.pages || {}).map((page) => {
      const info = page.imageinfo?.[0];
      const meta = info?.extmetadata || {};
      const clean = (item) => String(item?.value || "").replace(/<[^>]*>/g," ").replace(/\s+/g," ").trim();
      return {
        title: String(page.title || "").replace(/^File:/,""),
        url: info?.thumburl || info?.url || "",
        source: info?.descriptionurl || "",
        license: clean(meta.LicenseShortName) || "See source page",
        credit: clean(meta.Artist) || clean(meta.Credit) || "Wikimedia Commons contributor"
      };
    }).filter((item) => item.url && item.source).slice(0,5);
  } catch (error) {
    console.warn("Related image search unavailable:", error?.message || error);
    return [];
  }
}

function addRelatedImages(files, images) {
  if (!images?.length) return files;
  const pages = files.filter((file) => file.path.toLowerCase().endsWith(".html"));
  const allMarkup = pages.map((file) => file.content).join("\n");
  const existingImageCount = (allMarkup.match(/<img\\b/gi) || []).length;
  if (existingImageCount >= 2) return files;
  const index = pages.find((file) => file.path.toLowerCase() === "index.html") || pages[0];
  if (!index) return files;
  const cards = images.slice(0,4).map((item) =>
    '<figure><a href="' + escapeHtml(item.source) + '" target="_blank" rel="noopener noreferrer"><img src="' +
    escapeHtml(item.url) + '" alt="' + escapeHtml(item.title) + '" loading="lazy"></a><figcaption>' +
    escapeHtml(item.title) + '<small>Image: ' + escapeHtml(item.credit) + ' · ' + escapeHtml(item.license) +
    ' · <a href="' + escapeHtml(item.source) + '" target="_blank" rel="noopener noreferrer">Source</a></small></figcaption></figure>'
  ).join("");
  const gallery = '<section class="rz-related-gallery" aria-label="Related photography"><div class="rz-gallery-heading"><p>INSPIRATION</p><h2>Explore the details</h2></div><div class="rz-gallery-grid">' + cards + '</div></section>';
  const insertion = index.content.search(/<\\/main>/i);
  if (insertion >= 0) index.content = index.content.slice(0,insertion) + gallery + index.content.slice(insertion);
  else index.content = index.content.replace(/<\\/body>/i, gallery + "</body>");
  const css = files.find((file) => file.path.toLowerCase() === "styles.css");
  if (css) css.content += "\n.rz-related-gallery{padding:clamp(3rem,7vw,6rem) max(5vw,calc((100% - 1200px)/2));background:#f5f6f8;color:#172033}.rz-gallery-heading{margin-bottom:2rem}.rz-gallery-heading p{font-size:.75rem;letter-spacing:.16em;font-weight:700;color:#68758b}.rz-gallery-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,230px),1fr));gap:1.25rem}.rz-gallery-grid figure{margin:0;overflow:hidden;border-radius:14px;background:white;box-shadow:0 12px 35px #10182812}.rz-gallery-grid img{display:block;width:100%;height:230px;object-fit:cover}.rz-gallery-grid figcaption{padding:1rem;font-size:.9rem}.rz-gallery-grid small{display:block;margin-top:.5rem;font-size:.72rem;line-height:1.5;color:#64748b}.rz-gallery-grid a{color:inherit}@media(prefers-reduced-motion:no-preference){.rz-gallery-grid figure{transition:transform .3s ease,box-shadow .3s ease}.rz-gallery-grid figure:hover{transform:translateY(-5px);box-shadow:0 18px 40px #10182820}}";
  return files;
}

async function requestGeneration(prompt, projectType, repair = false) {
  const providers = [];
  if (process.env.GEMINI_API_KEY) providers.push({
    name: "Google Gemini",
    run: () => callGemini(prompt, projectType, repair)
  });
  if (process.env.GROQ_API_KEY) providers.push({
    name: "Groq",
    run: () => callOpenAICompatible({
      name: "Groq",
      url: "https://api.groq.com/openai/v1/chat/completions",
      key: process.env.GROQ_API_KEY,
      model: process.env.GROQ_MODEL || "openai/gpt-oss-120b",
      prompt, projectType, repair
    })
  });
  if (process.env.OPENROUTER_API_KEY) providers.push({
    name: "OpenRouter free models",
    run: () => callOpenAICompatible({
      name: "OpenRouter",
      url: "https://openrouter.ai/api/v1/chat/completions",
      key: process.env.OPENROUTER_API_KEY,
      model: process.env.OPENROUTER_MODEL || "openrouter/free",
      prompt, projectType, repair
    })
  });
  if (!providers.length) throw new Error("No AI API keys are configured. Add GEMINI_API_KEY, GROQ_API_KEY or OPENROUTER_API_KEY in Render.");

  const relatedImages = await searchRelatedImages(prompt);
  const imageBrief = relatedImages.length
    ? "\\n\\nREAL, RELEVANT IMAGE SEARCH RESULTS (use these direct image URLs in the actual page, not as text):\\n" + relatedImages.map((item, i) => (i+1) + ". Image URL: " + item.url + " | Subject: " + item.title + " | Credit: " + item.credit + " | License: " + item.license + " | Source: " + item.source).join("\\n") + "\\nPlace the most relevant images naturally in the hero and content sections. Keep image credits/source links accessible."
    : "\\n\\nIMAGE SEARCH NOTE: Live free image search returned no results. Use relevant stable image CDN URLs and do not render broken image placeholders.";
  const enrichedPrompt = prompt + imageBrief;
  const failures = [];
  for (const provider of providers) {
    try {
      const generated = await provider.run(enrichedPrompt);
      console.log(`AI generation succeeded using ${provider.name}; related images found: ${relatedImages.length}.`);
      const polishedFiles = addMotionPolish(normalizeFiles(generated.files));
      return { generated, files: addRelatedImages(polishedFiles, relatedImages), provider: provider.name };
    } catch (error) {
      console.warn(`${provider.name} failed:`, error?.message || error);
      failures.push(`${provider.name}: ${error?.message || "unavailable"}`);
      // Try the next configured provider for rate limits, temporary outages,
      // malformed responses and provider-side errors.
    }
  }
  const error = new Error("All configured AI providers are currently unavailable. " + failures.join(" | "));
  error.status = 503;
  throw error;
}

app.post("/api/generate", async (req, res) => {
  const { prompt, projectType = "Web app" } = req.body ?? {};
  if (typeof prompt !== "string" || prompt.trim().length < 8) {
    return res.status(400).json({ error: "Please describe your project in at least 8 characters." });
  }
  if (prompt.trim().length > 6000) {
    return res.status(400).json({ error: "Your project description is too long (maximum 6,000 characters)." });
  }
  if (typeof projectType !== "string" || projectType.length > 40 || !["Website","Full-stack web app"].includes(projectType)) {
    return res.status(400).json({ error: "Invalid project type." });
  }
  if (!configuredProviders().length) {
    return res.status(503).json({ error: "No AI API keys are configured. Add GEMINI_API_KEY, GROQ_API_KEY or OPENROUTER_API_KEY in Render." });
  }

  try {
    let result = await requestGeneration(prompt.trim(), projectType);
    if (!result.files.some((file) => file.path.toLowerCase() === "index.html") || !result.files.some((file) => file.path.toLowerCase() === "styles.css")) {
      console.warn("AI response omitted index.html; requesting one repair attempt.");
      result = await requestGeneration(prompt.trim(), projectType, true);
    }
    if (!result.files.some((file) => file.path.toLowerCase() === "index.html") || !result.files.some((file) => file.path.toLowerCase() === "styles.css")) {
      return res.status(502).json({ error: "The AI could not produce a complete HTML entry file. Please make the project description shorter and try again." });
    }
    const { generated, files, provider } = result;
    res.json({
      projectName: typeof generated.projectName === "string" ? generated.projectName.slice(0, 80) : "New project",
      summary: typeof generated.summary === "string" ? generated.summary.slice(0, 500) : "Generated project files are ready.",
      files,
      provider
    });
  } catch (error) {
    console.error("Generation request failed:", error?.message || error);
    const message = error.status === 429
      ? "All configured free AI providers are at their usage limits right now. Please try again later."
      : (error.message || "AI generation is temporarily unavailable. Please try again.");
    res.status(error.status || 503).json({ error: message });
  }
});

app.use(express.static(dist));
app.get("*", (_req, res) => {
  res.sendFile(path.join(dist, "index.html"), (error) => {
    if (error) res.status(404).send("RIZQEN STUDIO build not found. Run npm run build first.");
  });
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`RIZQEN STUDIO listening on port ${PORT}`);
});
