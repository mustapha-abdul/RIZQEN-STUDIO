import test from "node:test";
import assert from "node:assert/strict";
import { buildUserMessage, mergeFiles, readExistingFiles } from "./brief.js";

test("an update keeps untouched files and replaces changed ones", () => {
  const merged = mergeFiles(
    [{ path: "index.html", content: "old" }, { path: "app.js", content: "keep" }],
    [{ path: "./index.html", content: "new" }, { path: "app.js", content: " " }]
  );
  assert.deepEqual(merged, [{ path: "index.html", content: "new" }, { path: "app.js", content: "keep" }]);
});

test("rejects oversized or invalid projects", () => {
  assert.ok(readExistingFiles([{ path: "a", content: "x".repeat(150001) }]).error);
  assert.ok(readExistingFiles("nope").error);
  assert.equal(readExistingFiles(undefined).files, null);
});

test("sends the current files when updating or repairing", () => {
  const existing = [{ path: "index.html", content: "hello-marker" }];
  for (const repair of [false, true]) {
    assert.ok(buildUserMessage({ prompt: "p", projectType: "Website", existing, repair }).includes("hello-marker"));
  }
});
