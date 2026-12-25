/** Every card of "two books" has the app's picture and a still for it. */
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { test } from "node:test";
import { SCENES } from "../components/lp/signs/scenes.ts";

test("every verse of the seed has its scene and its still", () => {
  const { entries } = JSON.parse(readFileSync(new URL("../data/reflections.json", import.meta.url), "utf8")) as { entries: { verse: string }[] };
  for (const { verse } of entries) {
    assert.match(SCENES[verse] ?? "", /vec3 scene\(vec2 \w+,float \w+,float \w+\)/, verse);
    assert.ok(existsSync(new URL(`../public/signs/${verse.replace(":", "-")}.webp`, import.meta.url)), `${verse}: node scripts/day-duas-scenes.mjs stills ${verse}`);
  }
});
