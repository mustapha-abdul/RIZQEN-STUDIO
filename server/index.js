import express from "express";
import rateLimit from "express-rate-limit";
import { buildUserMessage, mergeFiles, readExistingFiles } from "./brief.js";
import { cloudConfig } from "./cloud-config.js";
import { normalizeFiles } from "./normalize.js";
import { validateGeneratedProject } from "./quality.js";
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
app.use("/api/generate", express.json({ limit: "1mb" }));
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
    cloud: cloudConfig(),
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

const system = [
  "You are the code-generation engine for RIZQEN STUDIO.",
  "Act as a senior product designer and front-end engineer. Build a complete, professional, production-quality first version from the user's brief, not a generic template.",
  "Return one valid JSON object only, with projectName (string), summary (string), and files (array). The user will specify Website, Product dashboard or Full-stack web app.",
  "The files array MUST contain index.html, styles.css and app.js as separate files. index.html must be a complete HTML document and MUST include <link rel=\"stylesheet\" href=\"styles.css\"> in its head and <script src=\"app.js\"></script> before body close. CSS must contain the actual full visual design, not a tiny placeholder. app.js must contain working interactions.",
  "THINK FIRST: before writing code, silently work out who the users are, their main goal, the screens and data they need, and the edge cases. Build for that. Check that every element id used in app.js exists in the HTML.",
  "PRODUCT DASHBOARD (only when the project type is Product dashboard; this overrides the website scope and photography rules): build a working admin dashboard for the user's product or products in index.html, styles.css and app.js. Include sidebar navigation between views, summary cards (total products, stock, sales, revenue), a product table with add, edit, delete, search, filter and sort, low-stock alerts, and charts drawn with inline SVG or canvas with no external libraries. All figures must be calculated from the data. Label starting data as sample data. Persist with localStorage inside try/catch and fall back to memory, because the preview sandbox blocks storage. It must work on phones.",
  "WEBSITE SCOPE: Do not default to a single landing page. Unless the user explicitly asks for a one-page website, create a complete multi-page website appropriate to the brief. For a typical company/business website include at least: index.html (Home), about.html (About), services.html or products.html (Services/Products), and contact.html (Contact). Add pricing.html, portfolio.html, FAQ.html, blog.html, booking.html, dashboard.html or other pages when the brief requires them. Every page must have its own complete meaningful content, consistent shared navigation/footer, responsive design, and working links to the other pages. Do not create empty placeholder pages or put all page content into index.html. If the brief describes a web application, build its actual application screens and workflows rather than marketing-only pages.",
  "NAVIGATION AND PAGE FILES: Every internal navigation link must point to an actual generated HTML file using a relative path. The homepage must link to all major pages. Every secondary page must link back home and to the other relevant pages. Ensure each requested page is included in the files array with its own path and complete HTML. Keep styles.css and app.js shared and linked correctly from all pages.",
  "RESPONSIVE REQUIREMENTS: mobile-first CSS; include the viewport meta tag; use flexible grids, fluid sizing with minmax/clamp, responsive images, and breakpoints around 768px and 1024px; no fixed desktop-width layouts or horizontal overflow; navigation must collapse into a working mobile menu.",
  "INTERACTION REQUIREMENTS: every visible button, link, tab, menu, form, search, filter, toggle and CTA must work. Implement real client-side behavior in app.js; forms must validate and show success/error feedback; menus must open/close; tabs must switch content; buttons must perform their labelled action. Never render dead buttons or href='#' placeholders.",
  "MOTION REQUIREMENTS: add refined transitions for hover, focus, open/close and state changes; add subtle entrance/reveal animations using CSS keyframes and IntersectionObserver where appropriate; respect prefers-reduced-motion; avoid excessive motion.",
  "IMAGE REQUIREMENTS (MANDATORY): First identify the exact subject and industry in the user's brief before choosing any visual. Every photograph must depict that exact subject or a clearly relevant supporting scene. A car dealership website must show cars, vehicles, showrooms or automotive staff; it must NEVER show shoes, houses, food or unrelated stock photography. A property website must show property/interiors, not vehicles. Do not use memorized/example image IDs or guess Unsplash photo IDs. Prefer the supplied REAL, RELEVANT IMAGE SEARCH RESULTS and use only results whose title/subject clearly matches the brief. The image search result list is pre-filtered for the requested subject; do not repurpose it for unrelated sections. If no matching result is supplied, use a purpose-designed CSS/SVG visual or a tasteful neutral visual treatment—do not insert a random photo. Use multiple distinct relevant images only when suitable images exist. Include meaningful alt text that accurately describes the visible subject, object-fit:cover, responsive sizing, width/height or aspect ratio, lazy loading below the fold, and no lazy loading for the hero image. Never mix industries or use unrelated stock imagery just to satisfy an image count.",
  "MOTION AND POLISH REQUIREMENTS (MANDATORY): The finished website must feel smooth and alive, not static. Create a deliberate first-load sequence for the hero (headline, supporting copy, CTA and visual entering in a short stagger); use IntersectionObserver to reveal below-the-fold sections as they enter view; animate navigation/mobile menu, accordions, tabs, modals and dropdowns; add tasteful hover/focus transitions to buttons, links, cards and image crops; use transform and opacity for smooth 180–450ms motion with a considered easing curve; add subtle floating/parallax only when it suits the brief. Do not animate every element randomly or make content hard to read. Include @keyframes, transition rules and functional JS observers. Respect prefers-reduced-motion by disabling/reducing nonessential movement. Do not leave animation as a future TODO.",
  "VISUAL QUALITY GATE: Before returning the JSON, inspect the brief as a creative director: choose a distinctive palette, type pairing, composition and image direction specific to the industry; ensure the hero has a strong image/visual, sections have varied layouts (not identical repeated cards), clear spacing, depth and hierarchy; ensure the site looks complete on a 1440px desktop and a 390px phone. Avoid generic SaaS template layouts unless the brief explicitly asks for SaaS.",
  "QUALITY REQUIREMENTS: polished visual hierarchy, consistent spacing and typography, accessible semantic HTML, keyboard navigation, visible focus states, appropriate aria labels, good contrast, loading/empty states where relevant, and realistic complete content rather than lorem ipsum.",
  "For Website projects, use plain HTML, CSS and browser JavaScript. For Full-stack web app projects, generate a complete separated frontend and backend project: include frontend files, server/index.js (Node.js + Express), package.json with required dependencies and scripts, .env.example containing placeholder variable names only, and README.md with setup/run instructions. Generate REST API routes, input validation, consistent error handling, secure password hashing if authentication is requested, role-based authorization where needed, and database schema/migrations using a sensible database choice. Use parameterized queries/ORM patterns, never concatenate untrusted SQL. Never hardcode secrets, credentials or production URLs. Include a health endpoint and clear API documentation. Backend source is downloadable project code and must not be executed by RIZQEN STUDIO preview server.",
  "Do not claim forms, payments, authentication or external services are connected unless they truly are. For unavailable backend actions, provide a clear honest demo interaction.",
  "For Website projects return up to 24 files. For Full-stack web app projects return up to 40 files. Do not omit requested pages or essential backend source to meet an arbitrary small file cap. Include package.json, .env.example and README.md for full-stack projects. Keep each file concise but complete. No markdown fences."
].join(" ") + "\n\nMANDATORY FRONTEND DESIGN SKILL:\n" + frontendSkill;

// Groq's free tier allows 8,000 tokens per minute, so it gets a much shorter brief.
const compactSystem = "You build websites. Return one JSON object only: projectName (string), summary (string), files (array of {path, content}). A new project needs index.html, styles.css and app.js; link styles.css and app.js from every page, add the other pages the request needs and make every link work. Use plain HTML, CSS and JavaScript, mobile-first responsive design, working buttons and forms, and subtle transitions. Do not invent image URLs or claim that unconnected services work. Keep the code compact. When updating, return only new or changed files. No markdown fences.";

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

async function callOpenAICompatible({ name, url, key, model, user, instructions = system, maxTokens = 10000 }) {
  const response = await fetch(url, {
    method: "POST",
    headers: { "Authorization": `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      model,
      temperature: 0.2,
      max_tokens: maxTokens,
      messages: [{ role: "system", content: instructions }, { role: "user", content: user }]
    }),
    signal: AbortSignal.timeout(Number(process.env.AI_PROVIDER_TIMEOUT_MS || 150000))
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

async function callGemini(user, model) {
  const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(process.env.GEMINI_API_KEY)}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: system + " Output only valid JSON. Do not use markdown fences." }] },
      contents: [{ role: "user", parts: [{ text: user }] }],
      generationConfig: {
        maxOutputTokens: 32768,
        // Less deliberation keeps large builds within the time limit.
        ...(/^gemini-3\.\d+-flash$/.test(model) ? { thinkingConfig: { thinkingLevel: "low" } } : {}),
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
    signal: AbortSignal.timeout(Number(process.env.AI_PROVIDER_TIMEOUT_MS || 240000))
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

function inferImageSubject(prompt) {
  const text = String(prompt).toLowerCase();
  const subjects = [
    { id:"automotive", label:"cars and automotive", query:"car automobile vehicle dealership", terms:["car","cars","automobile","automotive","vehicle","vehicles","motorcar","dealership","showroom"] , triggers:/\b(car|cars|automotive|automobile|vehicle|vehicles|motor|dealership|car lot|auto)\b/ },
    { id:"real-estate", label:"real estate and property", query:"house home property architecture real estate", terms:["house","home","property","real estate","architecture","building","apartment","interior"], triggers:/\b(real estate|property|properties|house|houses|home|homes|apartment|apartments|building|architecture|estate agent)\b/ },
    { id:"fashion", label:"fashion and clothing", query:"fashion clothing apparel model", terms:["fashion","clothing","apparel","dress","outfit","model","garment"], triggers:/\b(fashion|clothing|clothes|apparel|boutique|garment|dress|sneaker|shoes|footwear)\b/ },
    { id:"restaurant", label:"food and restaurant", query:"restaurant food dining meal", terms:["restaurant","food","dish","meal","dining","chef","cafe","cuisine"], triggers:/\b(restaurant|food|cafe|café|catering|bakery|eatery|chef|menu|dining)\b/ },
    { id:"technology", label:"technology and software", query:"technology computer software electronics", terms:["technology","computer","software","electronics","device","server","laptop"], triggers:/\b(technology|software|computer|electronics|phone|laptop|gadget|tech|saas)\b/ },
    { id:"travel", label:"travel and hospitality", query:"travel tourism hotel destination", terms:["travel","tourism","hotel","resort","destination","landscape","airport"], triggers:/\b(travel|tour|tourism|hotel|resort|holiday|vacation|destination|hospitality)\b/ },
    { id:"fitness", label:"fitness and sports", query:"fitness gym sport exercise", terms:["fitness","gym","sport","exercise","training","athlete","workout"], triggers:/\b(fitness|gym|sport|sports|exercise|training|workout|athlete)\b/ },
    { id:"beauty", label:"beauty and skincare", query:"beauty skincare cosmetics salon", terms:["beauty","skincare","cosmetic","makeup","salon","skin","spa"], triggers:/\b(beauty|skincare|skin care|cosmetic|makeup|salon|spa|barber)\b/ },
    { id:"education", label:"education and learning", query:"education school classroom students", terms:["education","school","classroom","student","learning","university","teacher"], triggers:/\b(education|school|classroom|student|learning|university|college|course|tutor)\b/ }
  ];
  return subjects.find((item) => item.triggers.test(text)) || null;
}

async function searchRelatedImages(prompt) {
  const subject = inferImageSubject(prompt);
  if (!subject) {
    console.log("Image search skipped: no clear industry or visual subject identified.");
    return [];
  }
  const url = new URL("https://commons.wikimedia.org/w/api.php");
  url.search = new URLSearchParams({
    action:"query", generator:"search", gsrsearch:subject.query, gsrnamespace:"6", gsrlimit:"20",
    prop:"imageinfo", iiprop:"url|extmetadata", iiurlwidth:"1400", format:"json"
  }).toString();
  try {
    const response = await fetch(url, {
      headers: { "User-Agent":"RIZQENStudio/1.0 (website image search)" },
      signal: AbortSignal.timeout(9000)
    });
    if (!response.ok) throw new Error("Image search returned " + response.status);
    const payload = await response.json();
    const words = subject.terms.map((term) => term.toLowerCase());
    const excludedBySubject = {
      automotive: ["shoe","shoes","sneaker","sneakers","footwear","house","houses","home","homes","building","apartment","fashion"],
      "real-estate": ["car","cars","automobile","vehicle","shoe","shoes","sneaker","food","restaurant"],
      fashion: ["car","cars","automobile","vehicle","house","houses","building","restaurant"],
      restaurant: ["car","cars","automobile","vehicle","shoe","shoes","house","houses"]
    };
    const results = Object.values(payload?.query?.pages || {}).map((page) => {
      const info = page.imageinfo?.[0];
      const meta = info?.extmetadata || {};
      const clean = (item) => String(item?.value || "").replace(/<[^>]*>/g," ").replace(/\s+/g," ").trim();
      const title = String(page.title || "").replace(/^File:/,"");
      const searchable = title.toLowerCase();
      const titleWords = searchable.replace(/[^a-z0-9]+/g," ").split(" ");
      const score = words.reduce((total, word) => total + (titleWords.includes(word) ? (word.length > 5 ? 3 : 1) : 0), 0);
      const excluded = (excludedBySubject[subject.id] || []).some((word) => titleWords.includes(word));
      return {
        title, score, excluded, subject:subject.label,
        url: info?.thumburl || info?.url || "",
        source: info?.descriptionurl || "",
        license: clean(meta.LicenseShortName) || "See source page",
        credit: clean(meta.Artist) || clean(meta.Credit) || "Wikimedia Commons contributor"
      };
    });
    // Never use a result merely because it appeared in a broad search. Its filename/title
    // must independently confirm the requested industry or subject.
    return results.filter((item) => item.url && item.source && item.score >= 1 && !item.excluded)
      .sort((x,y) => y.score - x.score).slice(0,5);
  } catch (error) {
    console.warn("Related image search unavailable:", error?.message || error);
    return [];
  }
}

function addRelatedImages(files, images) {
  if (!images?.length) return files;
  const pages = files.filter((file) => file.path.toLowerCase().endsWith(".html"));
  const allMarkup = pages.map((file) => file.content).join("\n");
  const existingImageCount = (allMarkup.match(/<img\b/gi) || []).length;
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
  const insertion = index.content.search(/<\/main>/i);
  if (insertion >= 0) index.content = index.content.slice(0,insertion) + gallery + index.content.slice(insertion);
  else index.content = index.content.replace(/<\/body>/i, gallery + "</body>");
  const css = files.find((file) => file.path.toLowerCase() === "styles.css");
  if (css) css.content += "\n.rz-related-gallery{padding:clamp(3rem,7vw,6rem) max(5vw,calc((100% - 1200px)/2));background:#f5f6f8;color:#172033}.rz-gallery-heading{margin-bottom:2rem}.rz-gallery-heading p{font-size:.75rem;letter-spacing:.16em;font-weight:700;color:#68758b}.rz-gallery-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,230px),1fr));gap:1.25rem}.rz-gallery-grid figure{margin:0;overflow:hidden;border-radius:14px;background:white;box-shadow:0 12px 35px #10182812}.rz-gallery-grid img{display:block;width:100%;height:230px;object-fit:cover}.rz-gallery-grid figcaption{padding:1rem;font-size:.9rem}.rz-gallery-grid small{display:block;margin-top:.5rem;font-size:.72rem;line-height:1.5;color:#64748b}.rz-gallery-grid a{color:inherit}@media(prefers-reduced-motion:no-preference){.rz-gallery-grid figure{transition:transform .3s ease,box-shadow .3s ease}.rz-gallery-grid figure:hover{transform:translateY(-5px);box-shadow:0 18px 40px #10182820}}";
  return files;
}

async function requestGeneration(prompt, projectType, { existing = null, repair = false } = {}) {
  const providers = [];
  let user = "";
  if (process.env.GEMINI_API_KEY) {
    // Try the stronger model first, then the lighter one if it is busy or over quota.
    const models = [...new Set([process.env.GEMINI_MODEL || "gemini-3.8-flash", "gemini-3.5-flash-lite"])];
    for (const model of models) providers.push({ name: "Google Gemini (" + model + ")", run: () => callGemini(user, model) });
  }
  if (process.env.GROQ_API_KEY) providers.push({
    name: "Groq",
    run: () => {
      // Roughly four characters per token. Leave room inside the 8,000 limit.
      const room = 7600 - Math.ceil((compactSystem.length + user.length) / 4);
      if (room < 2500) throw new Error("This request is too large for Groq's free tier.");
      return callOpenAICompatible({
      instructions: compactSystem,
      maxTokens: room,
      name: "Groq",
      url: "https://api.groq.com/openai/v1/chat/completions",
      key: process.env.GROQ_API_KEY,
      model: process.env.GROQ_MODEL || "openai/gpt-oss-120b",
      user
      });
    }
  });
  if (process.env.OPENROUTER_API_KEY) providers.push({
    name: "OpenRouter free models",
    run: () => callOpenAICompatible({
      name: "OpenRouter",
      url: "https://openrouter.ai/api/v1/chat/completions",
      key: process.env.OPENROUTER_API_KEY,
      model: process.env.OPENROUTER_MODEL || "openrouter/free",
      user
    })
  });
  if (!providers.length) throw new Error("No AI API keys are configured. Add GEMINI_API_KEY, GROQ_API_KEY or OPENROUTER_API_KEY in Render.");

  const useImages = !existing && projectType !== "Product dashboard";
  const subject = inferImageSubject(prompt);
  const relatedImages = useImages ? await searchRelatedImages(prompt) : [];
  const imageBrief = !useImages ? "" : relatedImages.length
    ? "\n\nVERIFIED IMAGE RESULTS FOR THIS EXACT SUBJECT (" + subject.label + "). Use these URLs only for imagery that fits this subject; do not use unrelated images:\n" + relatedImages.map((item, i) => (i+1) + ". Image URL: " + item.url + " | Verified subject: " + item.subject + " | File title: " + item.title + " | Credit: " + item.credit + " | License: " + item.license + " | Source: " + item.source).join("\n") + "\nChoose only images that visually and contextually fit the requested website. Do not add images from other industries."
    : "\n\nIMAGE SEARCH NOTE: No sufficiently relevant photograph was verified for this brief. Do not invent image URLs or use unrelated stock photography. Create a deliberate CSS/SVG visual or use a restrained image-free layout instead.";
  user = buildUserMessage({ prompt: prompt + imageBrief, projectType, existing, repair });
  const failures = [];
  let reply = "";
  console.log(`Generation request: ${existing ? "update" : "new"} ${projectType}, ${user.length} characters.`);
  for (const provider of providers) {
    try {
      const generated = await provider.run();
      if (!Array.isArray(generated?.files) || !generated.files.length) {
        reply = typeof generated?.summary === "string" ? generated.summary.trim().slice(0, 400) : reply;
        throw new Error("The AI returned no files.");
      }
      console.log(`AI generation succeeded using ${provider.name}; related images found: ${relatedImages.length}.`);
      const polish = projectType === "Product dashboard" ? (files) => files : addMotionPolish;
      const polishedFiles = polish(normalizeFiles(existing ? mergeFiles(existing, generated.files) : generated.files));
      return { generated, files: addRelatedImages(polishedFiles, relatedImages), provider: provider.name };
    } catch (error) {
      console.warn(`${provider.name} failed:`, error?.message || error);
      failures.push(`${provider.name}: ${error?.message || "unavailable"}`);
      // Try the next configured provider for rate limits, temporary outages,
      // malformed responses and provider-side errors.
    }
  }
  // Provider details stay in the server log; the visitor gets a plain explanation.
  const error = new Error(reply
    ? "Nothing was changed. The AI replied: " + reply + " Try describing the pages or changes you want."
    : "The AI services are busy or took too long. Please try again in a minute, or ask for fewer pages.");
  error.status = 503;
  throw error;
}

const generateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: { error: "Too many generation requests. Please wait 15 minutes and try again." }
});

app.post("/api/generate", generateLimiter, async (req, res) => {
  const { prompt, projectType = "Web app" } = req.body ?? {};
  if (typeof prompt !== "string" || prompt.trim().length < 8) {
    return res.status(400).json({ error: "Please describe your project in at least 8 characters." });
  }
  if (prompt.trim().length > 6000) {
    return res.status(400).json({ error: "Your project description is too long (maximum 6,000 characters)." });
  }
  if (typeof projectType !== "string" || projectType.length > 40 || !["Website","Product dashboard","Full-stack web app"].includes(projectType)) {
    return res.status(400).json({ error: "Invalid project type." });
  }
  const { files: existing, error: filesError } = readExistingFiles(req.body?.files);
  if (filesError) return res.status(400).json({ error: filesError });
  if (!configuredProviders().length) {
    return res.status(503).json({ error: "No AI API keys are configured. Add GEMINI_API_KEY, GROQ_API_KEY or OPENROUTER_API_KEY in Render." });
  }

  try {
    const check = (files) => validateGeneratedProject(files, { prompt: prompt.trim(), projectType });
    // When updating, only problems the update introduced count as failures.
    const known = new Set(existing ? check(existing).errors : []);
    const assess = (files) => {
      const report = check(files);
      return { ...report, passed: report.errors.every((item) => known.has(item)) };
    };
    let result = await requestGeneration(prompt.trim(), projectType, { existing });
    let quality = assess(result.files);
    if (!quality.passed) {
      console.warn("Generated project failed quality checks; requesting one targeted repair:", quality.errors);
      const repairBrief = prompt.trim() + "\n\nAUTOMATED QUALITY CHECK FAILURES:\n- " + quality.errors.join("\n- ");
      result = await requestGeneration(repairBrief, projectType, { existing: result.files, repair: true });
      quality = assess(result.files);
    }
    if (!quality.passed) {
      return res.status(502).json({
        error: "The generated project still has issues after an automatic repair attempt. Please refine the brief and try again.",
        quality
      });
    }
    const { generated, files, provider } = result;
    res.json({
      projectName: typeof generated.projectName === "string" ? generated.projectName.slice(0, 80) : "New project",
      summary: typeof generated.summary === "string" ? generated.summary.slice(0, 500) : "Generated project files are ready.",
      files,
      provider,
      quality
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
