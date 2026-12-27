import test from "node:test";
import assert from "node:assert/strict";
import { normalizeFiles } from "./normalize.js";

test("keeps server and source files in full-stack projects", () => {
  const paths = normalizeFiles(["index.html", "server/app.js", "src/main.js", "js/script.js"]
    .map((path) => ({ path, content: "x" }))).map((file) => file.path);
  for (const expected of ["server/app.js", "src/main.js", "app.js"]) assert.ok(paths.includes(expected), expected);
});

test("rewrites only shared asset links", () => {
  const content = '<head><link href="css/style.css"></head><body><script src="domain.js"></script><script src="./main.js"></script></body>';
  const [page] = normalizeFiles([{ path: "index.html", content }]);
  assert.ok(page.content.includes('href="styles.css"'));
  assert.ok(page.content.includes('src="domain.js"'));
  assert.ok(page.content.includes('src="app.js"'));
});
