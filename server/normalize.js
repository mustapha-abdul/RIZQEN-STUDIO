// Only files at the root or in common asset folders are treated as the shared
// stylesheet and script. Server and source files keep their own paths.
const ASSET_FOLDERS = ["", "css", "js", "assets", "assets/css", "assets/js"];

function sharedAssetName(filePath) {
  const parts = filePath.split("/");
  const name = parts.pop().toLowerCase();
  if (!ASSET_FOLDERS.includes(parts.join("/").toLowerCase())) return filePath;
  if (["style.css", "main.css", "theme.css", "styles.css"].includes(name)) return "styles.css";
  if (["script.js", "main.js", "javascript.js", "app.js"].includes(name)) return "app.js";
  return filePath;
}

export function normalizeFiles(input) {
  if (!Array.isArray(input)) return [];
  const seen = new Set();
  const files = input
    .filter((file) => file && typeof file.path === "string" && typeof file.content === "string" && file.content.trim())
    .map((file) => {
      let filePath = file.path.trim().replace(/^\.\//, "").replace(/\\/g, "/");
      filePath = sharedAssetName(filePath);
      return { path: filePath, content: file.content.slice(0, 150000) };
    })
    .filter((file) => file.path && !file.path.startsWith("/") && !file.path.split("/").includes("..") && !file.path.includes(":"))
    .filter((file) => { const key = file.path.toLowerCase(); if (seen.has(key)) return false; seen.add(key); return true; })
    .slice(0, 40);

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
    page.content = page.content.replace(/(<(?:link[^>]*?\shref|script[^>]*?\ssrc)=(["']))([^"']+)\2/gi,
      (match, start, quote, ref) => {
        const shared = sharedAssetName(ref.replace(/^(?:\.{1,2}\/|\/)+/, ""));
        return shared === "styles.css" || shared === "app.js" ? start + shared + quote : match;
      });
    if (!/<meta[^>]*name=["']?viewport/i.test(page.content)) {
      page.content = page.content.replace(/<head(\s[^>]*)?>/i, '$&<meta name="viewport" content="width=device-width,initial-scale=1">');
    }
    if (!/<link[^>]*styles\.css[^>]*>/i.test(page.content)) {
      page.content = page.content.replace(/<\/head>/i, '<link rel="stylesheet" href="styles.css"></head>');
    }
    if (!/<script[^>]*app\.js[^>]*><\/script>/i.test(page.content)) {
      page.content = page.content.replace(/<\/body>/i, '<script src="app.js"></script></body>');
    }
  }
  return files;
}
