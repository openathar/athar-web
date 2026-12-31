import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { PRELOAD_FONTS } from "./fonts.ts";

const root = join(import.meta.dirname, "..");
const css = readFileSync(join(root, "app/fonts.css"), "utf8");
const used = new Set([...css.matchAll(/url\("\/fonts\/([^"]+)"\)/g)].map((m) => m[1]));
const files = readdirSync(join(root, "public/fonts")).filter((f) => f.endsWith(".woff2"));

test("every font file the CSS names exists, and none lies around unused", () => {
  assert.deepEqual([...used].sort(), files.sort());
});

test("a preloaded font is one the CSS uses, else it is downloaded twice or for nothing", () => {
  for (const href of PRELOAD_FONTS) assert.ok(used.has(href.replace("/fonts/", "")), href);
});

test("a font's name carries its content: browsers keep /fonts for a year", () => {
  for (const f of files) {
    const hash = createHash("sha256").update(readFileSync(join(root, "public/fonts", f))).digest("hex").slice(0, 8);
    assert.equal(f.split(".").at(-2), hash, f);
  }
});
