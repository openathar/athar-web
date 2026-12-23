/**
 * "Du'as through the day" is the app's: these tests fail when the site's copy and the app drift apart, or when a
 * generated file was edited here. Fix: change the app, then `node scripts/sync-day-duas.mjs`.
 */
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { skslPost, skslToGlsl, squeeze } from "../components/lp/day-duas/sksl.ts";
import { MANIFEST, ROOT, appRoot, generate, manifestOf, sha } from "../scripts/sync-day-duas.mjs";
import { DUAS_SPECIAL, DUA_AFTER_PRAYER } from "../data/duas.ts";
import { DAY_CARDS, DAY_SLOTS, DAY_DUAS } from "./dua-day.ts";

const here = (path: string) => readFileSync(join(ROOT, path), "utf8");

test("no generated file was changed by hand", () => {
  const { files } = JSON.parse(here(MANIFEST)) as { files: Record<string, string> };
  assert.ok(Object.keys(files).length > 10);
  for (const [path, print] of Object.entries(files)) assert.equal(sha(here(path)), print, `${path} was edited: change the app and run scripts/sync-day-duas.mjs`);
});

const app = appRoot();
test("du'as, dhikr, logic, strings and scenes are the app's, word for word", { skip: app ? false : "the app is not beside this repo" }, async () => {
  const made = await generate(app!);
  for (const [path, content] of Object.entries(made.files)) assert.ok(content === here(path), `${path} differs from the app: run scripts/sync-day-duas.mjs`);
  assert.equal(manifestOf(made), here(MANIFEST));
});

test("every card has a scene and a still of its own, no scene is without a card", async () => {
  const scenes: Record<string, string> = {};
  for (const name of [...DAY_SLOTS, "moment"]) {
    const file = (await import(`../components/lp/day-duas/scenes/${name}.ts`)) as { SCENES: Record<string, string> };
    for (const [id, src] of Object.entries(file.SCENES)) {
      assert.ok(!scenes[id], `${id} twice`);
      scenes[id] = src;
    }
    // A time's scenes load together: what it shows must be in its own file.
    if (name !== "moment") assert.deepEqual(Object.keys(file.SCENES).sort(), DAY_DUAS[name as keyof typeof DAY_DUAS].map((e) => e.id).sort());
  }
  const cards = new Set([...DAY_CARDS.map((c) => c.entry.id), DUA_AFTER_PRAYER, ...DUAS_SPECIAL.map((r) => r.key)]);
  assert.deepEqual(Object.keys(scenes).sort(), [...cards].sort());
  for (const [id, src] of Object.entries(scenes)) {
    assert.match(src, /vec3 scene\(vec2 \w+,float \w+,float \w+\)/, id);
    assert.doesNotMatch(src, /\b(?:float|half)[234]\b|\bhalf\b|\/\/|\/\*/, id);
    assert.ok(existsSync(join(ROOT, "public/day-duas", `${id}.webp`)), `${id} has no still: node scripts/day-duas-scenes.mjs stills ${id}`);
  }
});

test("SkSL becomes GLSL without changing what it says", () => {
  assert.equal(skslToGlsl("half4 a = half4(half3(b.xyz), 1.0); // note"), "vec4 a = vec4(vec3(b.xyz), 1.0); ");
  assert.equal(skslToGlsl("float2x2 m; float3x3 n; int2 i; half h = saturate(x);"), "mat2 m; mat3 n; ivec2 i; float h = skSaturate(x);");
  // Names that GLSL keeps for itself; a swizzle or field of the same spelling stays.
  assert.equal(skslToGlsl("float round = sample + p.x;"), "float round_ = sample_ + p.x;");
  assert.throws(() => skslToGlsl("return child.eval(xy);"), /without a translation/);
  assert.match(skslPost("half4 main(float2 xy) { return half4(1.0); }"), /^vec4 skMain\(vec2 xy\)/);
  assert.throws(() => skslPost("float f() { return 1.0; }"), /half4 main/);
  assert.equal(squeeze("float a = b - -c;\n  if (a > 1.0) { a -= 1.0; }"), "float a=b- - c;if(a>1.0){a-=1.0;}");
});
