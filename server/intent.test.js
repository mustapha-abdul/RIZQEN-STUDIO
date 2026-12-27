import test from "node:test";
import assert from "node:assert/strict";
import { wantsNewSite } from "../src/intent.js";

test("recognises requests for a different website", () => {
  for (const text of [
    "Create a restaurant website with a menu", "A car dealership website with a showroom.",
    "I want a website for my school", "build me an online store for shoes", "make another portfolio"
  ]) assert.equal(wantsNewSite(text), true, text);
});

test("treats changes as edits", () => {
  for (const text of [
    "make the header blue", "Add a contact page", "change the website colours",
    "make the site look more modern", "create a menu page for this website", "add a new shop page"
  ]) assert.equal(wantsNewSite(text), false, text);
});
