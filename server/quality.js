import path from "node:path";

const htmlFiles = (files) => files.filter((file) => /\.html?$/i.test(file.path));
const normalize = (value) => String(value || "").replace(/\\/g, "/").replace(/^\.\//, "").replace(/^\/+|\/+$/g, "").toLowerCase();

function resolveLocalPage(fromPath, href, available) {
  const raw = href.split(/[?#]/, 1)[0].trim();
  if (!raw || /^(?:https?:|mailto:|tel:|javascript:|data:|blob:|\/\/)/i.test(raw)) return null;
  if (raw.startsWith("#")) return null;
  let target = raw.startsWith("/") ? raw.slice(1) : path.posix.join(path.posix.dirname(fromPath), raw);
  target = normalize(path.posix.normalize(target));
  if (!target || target === ".") target = "index.html";
  const extension = path.posix.extname(target);
  if (extension && ![".html", ".htm"].includes(extension)) return null;
  const candidates = [target];
  if (!path.posix.extname(target)) candidates.push(target + ".html", path.posix.join(target, "index.html"));
  return candidates.find((candidate) => available.has(candidate)) || { missing: candidates[0] };
}

export function validateGeneratedProject(files, { prompt = "", projectType = "Website" } = {}) {
  const errors = [];
  const warnings = [];
  const paths = new Set(files.map((file) => normalize(file.path)));
  const pages = htmlFiles(files);
  for (const required of ["index.html", "styles.css", "app.js"]) {
    if (!paths.has(required)) errors.push("Missing required file: " + required);
  }
  if (!pages.length) errors.push("The project has no HTML pages.");
  const asksForSinglePage = /\b(one[- ]page|single[- ]page|landing page only|one page only)\b/i.test(prompt);
  const isWebsite = projectType === "Website";
  const expectsMultiPage = isWebsite && !asksForSinglePage && !/\b(web app|dashboard app|admin app|saas app)\b/i.test(prompt);
  if (expectsMultiPage && pages.length < 4) {
    errors.push("This brief requests a complete website, but only " + pages.length + " HTML page(s) were generated. Add meaningful Home, About, Services/Products, and Contact pages unless the brief clearly calls for a different structure.");
  }

  for (const page of pages) {
    const hrefPattern = /\bhref\s*=\s*(["'])(.*?)\1/gi;
    let match;
    while ((match = hrefPattern.exec(page.content))) {
      const href = match[2].trim();
      if (!href || href === "#") {
        warnings.push(page.path + " contains a placeholder link: " + (href || "(empty href)"));
        continue;
      }
      const resolved = resolveLocalPage(page.path, href, paths);
      if (resolved && typeof resolved === "object" && resolved.missing) {
        errors.push(page.path + " links to a page that is not included: " + href);
      }
    }
  }

  const uniqueErrors = [...new Set(errors)];
  const uniqueWarnings = [...new Set(warnings)];
  return {
    passed: uniqueErrors.length === 0,
    errors: uniqueErrors,
    warnings: uniqueWarnings,
    checks: [
      { name: "HTML entry page", passed: paths.has("index.html") },
      { name: "Shared stylesheet", passed: paths.has("styles.css") },
      { name: "Shared JavaScript", passed: paths.has("app.js") },
      { name: "Page structure", passed: pages.length > 0 && (!expectsMultiPage || pages.length >= 4) },
      { name: "Internal page links", passed: !uniqueErrors.some((item) => item.includes("links to a page that is not included")) }
    ],
    pageCount: pages.length,
    fileCount: files.length
  };
}
