import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";

const root = join(import.meta.dirname, "..");
const sources = ["lib", "components", "app"].flatMap((dir) =>
  readdirSync(join(root, dir), { recursive: true, encoding: "utf8" })
    .filter((f) => /\.tsx?$/.test(f) && !f.endsWith(".test.ts"))
    .map((f) => join(dir, f)),
);

// "Kibla" sounds like "kibel", a crude word for a toilet. The site says "kierunek modlitwy", as the app does.
// Turkish "kıble" has a dotless ı and does not match.
test('Polish never says "Kibla"', () => {
  assert.ok(sources.includes(join("lib", "landing-copy.ts")));
  for (const f of sources) assert.doesNotMatch(readFileSync(join(root, f), "utf8"), /\bkibl[aeioąęy]/i, f);
});
