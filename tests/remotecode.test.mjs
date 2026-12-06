// Sklepy z wtyczkami (Manifest V3) odrzucają paczkę, w której kodzie jest adres do kodu z sieci (CDN),
// nawet gdy ta ścieżka nigdy się nie wykonuje. Ten test pilnuje, żeby żaden plik JS wtyczki takiego adresu nie miał.
import test from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, dirname, relative } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const SKIP = new Set(["dist", "tests", "scripts", "docs", "node_modules", ".git", ".github"]);
const CDN = /https?:\/\/(cdn\.jsdelivr\.net|unpkg\.com|cdnjs\.cloudflare\.com|esm\.sh|cdn\.skypack\.dev|ga\.jspm\.io|esm\.run)\b/;

function* jsFiles(dir) {
  for (const name of readdirSync(dir)) {
    if (SKIP.has(name)) continue;
    const p = join(dir, name);
    if (statSync(p).isDirectory()) yield* jsFiles(p);
    else if (/\.(m?js)$/.test(name)) yield p;
  }
}

test("żaden plik JS wtyczki nie odwołuje się do kodu z CDN", () => {
  const hits = [];
  for (const f of jsFiles(ROOT)) {
    const m = readFileSync(f, "utf8").match(CDN);
    if (m) hits.push(`${relative(ROOT, f)}: ${m[0]}`);
  }
  assert.deepEqual(hits, []);
});
