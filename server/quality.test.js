import test from "node:test";
import assert from "node:assert/strict";
import { validateGeneratedProject } from "./quality.js";

const page = (name, links = "") => ({ path: name, content: "<!doctype html><html><body>" + links + "</body></html>" });
const base = [
  page("index.html", '<a href="about.html">About</a><a href="services">Services</a><a href="contact.html">Contact</a>'),
  page("about.html"),
  page("services.html"),
  page("contact.html"),
  { path: "styles.css", content: "body{margin:0}" },
  { path: "app.js", content: "console.log('ready')" }
];

test("accepts a complete multi-page website with valid local links", () => {
  const result = validateGeneratedProject(base, { prompt: "Build a business website", projectType: "Website" });
  assert.equal(result.passed, true);
  assert.equal(result.pageCount, 4);
});

test("flags broken internal page links", () => {
  const files = base.map((file) => file.path === "index.html"
    ? { ...file, content: file.content.replace('href="contact.html"', 'href="pricing.html"') }
    : file);
  const result = validateGeneratedProject(files, { prompt: "Build a business website", projectType: "Website" });
  assert.equal(result.passed, false);
  assert.ok(result.errors.some((error) => error.includes("pricing.html")));
});

test("allows an explicitly requested one-page website", () => {
  const files = [page("index.html"), { path: "styles.css", content: "body{}" }, { path: "app.js", content: "" }];
  const result = validateGeneratedProject(files, { prompt: "Create a single-page landing page only", projectType: "Website" });
  assert.equal(result.passed, true);
});

test("flags incomplete multi-page websites", () => {
  const files = [page("index.html"), { path: "styles.css", content: "body{}" }, { path: "app.js", content: "" }];
  const result = validateGeneratedProject(files, { prompt: "Build a company website", projectType: "Website" });
  assert.equal(result.passed, false);
  assert.ok(result.errors.some((error) => error.includes("complete website")));
});

test("ignores external links and in-page anchors", () => {
  const files = base.map((file) => file.path === "index.html"
    ? { ...file, content: '<a href="https://example.com">External</a><a href="#top">Top</a>' }
    : file);
  const result = validateGeneratedProject(files, { prompt: "Build a company website", projectType: "Website" });
  assert.equal(result.passed, true);
});
