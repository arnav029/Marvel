import { readFileSync, readdirSync, existsSync } from "node:fs";
import path from "node:path";
import assert from "node:assert/strict";

const root = path.resolve("out");
const pages = readdirSync(root, { recursive: true }).filter((file) =>
  file.endsWith("index.html"),
);
assert(pages.length >= 140);
const targets = new Set();
for (const page of pages) {
  const html = readFileSync(path.join(root, page), "utf8");
  assert.match(html, /<title[^>]*>[^<]+<\/title>/, page);
  for (const [, link] of html.matchAll(/(?:href|src)="(\/[^"]*)"/g)) {
    targets.add(link.split("?")[0]);
  }
}
for (const target of targets) {
  const file = path.join(
    root,
    target,
    target.endsWith("/") ? "index.html" : "",
  );
  assert(existsSync(file), "Missing export for " + target);
}
console.log(
  "Checked titles on",
  pages.length,
  "pages and resolved",
  targets.size,
  "internal links and assets.",
);
