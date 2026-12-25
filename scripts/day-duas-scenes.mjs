/**
 * The drawn scenes of "Du'as through the day" (components/lp/day-duas/scenes/) and "Two books" (components/lp/signs/), checked and photographed in a real
 * WebGL 2 context (headless Chrome, no dependency):
 *
 *   node scripts/day-duas-scenes.mjs check  [path/to/mobile]   compiles all of them and compares each picture with the
 *                                                              app's own (its SkSL, run by its CanvasKit)
 *   node scripts/day-duas-scenes.mjs stills [id …]             writes public/day-duas/ and public/signs/: what is shown
 *                                                              without WebGL or JavaScript
 *
 * CHROME names the browser when it is not in its usual place. Own artwork, no third-party material.
 */
import { spawnSync } from "node:child_process";
import { existsSync, globSync, mkdirSync, mkdtempSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { homedir, tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import sharp from "sharp";
import { fragmentSource, VERTEX } from "../components/lp/day-duas/program.ts";
import { STILL_T } from "../components/lp/day-duas/scenes/prelude.ts";
import { ROOT, appRoot } from "./sync-day-duas.mjs";

const chrome =
  process.env.CHROME ??
  ["/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "/usr/bin/google-chrome", "/usr/bin/chromium"].find(existsSync) ??
  globSync(join(homedir(), ".omp/puppeteer/chrome/*/*/*.app/Contents/MacOS/*"))[0];
if (!chrome) throw new Error("no Chrome found: set CHROME");

const dir = join(ROOT, "components/lp/day-duas/scenes");
const scenes = {};
for (const f of readdirSync(dir)) if (f !== "prelude.ts") Object.assign(scenes, (await import(join(dir, f))).SCENES);
const signs = (await import(join(ROOT, "components/lp/signs/scenes.ts"))).SCENES;
Object.assign(scenes, signs);
/** The stills: public/day-duas/<du'a>.webp, public/signs/<sura>-<verse>.webp. */
const stillPath = (id) => (id in signs ? `public/signs/${id.replace(":", "-")}.webp` : `public/day-duas/${id}.webp`);

/** Draws every scene once in the browser; returns id → { error } or { rgba }. */
function photograph(ids, w, h, at, scale = 1) {
  const work = mkdtempSync(join(tmpdir(), "day-duas-"));
  const page = join(work, "page.html");
  const job = { w: w * scale, h: h * scale, at, vs: VERTEX, fs: Object.fromEntries(ids.map((id) => [id, fragmentSource(scenes[id])])) };
  writeFileSync(
    page,
    `<!doctype html><meta charset=utf-8><canvas></canvas><pre id=out></pre><script>
const job = ${JSON.stringify(job).replaceAll("<", "\\u003c")};
const c = document.querySelector("canvas"); c.width = job.w; c.height = job.h;
const gl = c.getContext("webgl2", { antialias: false, preserveDrawingBuffer: true });
const out = {};
const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
if (gl) {
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const vs = sh(gl.VERTEX_SHADER, job.vs);
  for (const [id, src] of Object.entries(job.fs)) {
    const fs = sh(gl.FRAGMENT_SHADER, src), p = gl.createProgram();
    gl.attachShader(p, vs); gl.attachShader(p, fs); gl.bindAttribLocation(p, 0, "pos"); gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { out[id] = { error: gl.getShaderInfoLog(fs) + gl.getProgramInfoLog(p) }; continue; }
    gl.useProgram(p); gl.viewport(0, 0, job.w, job.h);
    gl.uniform2f(gl.getUniformLocation(p, "res"), job.w, job.h);
    gl.uniform1f(gl.getUniformLocation(p, "t"), job.at);
    gl.uniform1f(gl.getUniformLocation(p, "p"), Math.min(1, job.at / 3));
    gl.uniform1f(gl.getUniformLocation(p, "light"), 0);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    out[id] = { png: c.toDataURL("image/png").slice(22) };
    gl.deleteProgram(p); gl.deleteShader(fs);
  }
}
document.getElementById("out").textContent = gl ? JSON.stringify(out) : "no WebGL 2";
</script>`,
  );
  const r = spawnSync(
    chrome,
    ["--headless=new", "--no-first-run", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist", `--user-data-dir=${join(work, "profile")}`, "--timeout=240000", "--dump-dom", pathToFileURL(page).href],
    { encoding: "utf8", maxBuffer: 1 << 30, timeout: 280_000 },
  );
  rmSync(work, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
  const text = r.stdout?.match(/<pre id="out">([\s\S]*?)<\/pre>/)?.[1];
  if (!text?.startsWith("{")) throw new Error(`the browser gave no pictures: ${text ?? r.stderr?.slice(-600) ?? r.error}`);
  return JSON.parse(text.replaceAll("&lt;", "<").replaceAll("&gt;", ">").replaceAll("&amp;", "&"));
}

const [mode, ...rest] = process.argv.slice(2);

if (mode === "check") {
  const W = 170;
  const H = 110;
  const app = appRoot(rest[0]);
  if (!app) throw new Error("the app was not found: pass its path, or set ATHAR_MOBILE");
  const ids = Object.keys(scenes);
  const shots = photograph(ids, W, H, STILL_T);
  const { PRELUDE, POST } = await import(join(app, "src/components/prophet-shaders.ts"));
  const CK = await createRequire(join(app, "package.json"))("canvaskit-wasm")();
  const own = {};
  for (let i = 1; i <= 7; i++) Object.assign(own, (await import(join(app, `src/components/duas/scenes-${i}.ts`)))[`SCENES_${i}`]);
  for (const x of ["a", "b", "c"]) Object.assign(own, (await import(join(app, `src/components/books/scenes-${x}.ts`)))[`SCENES_${x.toUpperCase()}`]);
  const surface = CK.MakeSurface(W, H);
  const info = { width: W, height: H, colorType: CK.ColorType.RGBA_8888, alphaType: CK.AlphaType.Unpremul, colorSpace: CK.ColorSpace.SRGB };
  let failed = 0;
  const rows = [];
  for (const id of ids) {
    if (shots[id].error) {
      failed++;
      console.error(`✗ ${id} does not compile\n${shots[id].error}`);
      continue;
    }
    const web = await sharp(Buffer.from(shots[id].png, "base64")).ensureAlpha().raw().toBuffer();
    const paint = new CK.Paint();
    paint.setShader(CK.RuntimeEffect.Make(PRELUDE + own[id] + POST).makeShader([W, H, STILL_T, 1, 0]));
    surface.getCanvas().drawPaint(paint);
    const image = surface.makeImageSnapshot();
    const skia = image.readPixels(0, 0, info);
    image.delete();
    paint.delete();
    let sum = 0;
    let far = 0;
    for (let i = 0; i < web.length; i += 4) {
      const d = Math.max(Math.abs(web[i] - skia[i]), Math.abs(web[i + 1] - skia[i + 1]), Math.abs(web[i + 2] - skia[i + 2]));
      sum += d;
      if (d > 16) far++;
    }
    const mean = sum / (W * H);
    const share = (far / (W * H)) * 100;
    rows.push([id, mean, share]);
    // A star or a drop of a hashed field may fall differently; a picture may not.
    const ok = mean < 3 && share < 3;
    if (!ok) failed++;
    console.log(`${ok ? "✓" : "✗"} ${id.padEnd(16)} mean difference ${mean.toFixed(2)} of 255, ${share.toFixed(2)} % of the pixels off by more than 16`);
  }
  console.log(`${ids.length - failed} of ${ids.length} scenes compile and match the app; largest mean ${Math.max(...rows.map((r) => r[1])).toFixed(2)}`);
  process.exitCode = failed ? 1 : 0;
} else if (mode === "stills") {
  const ids = rest.length ? rest : Object.keys(scenes);
  for (const d of ["day-duas", "signs"]) mkdirSync(join(ROOT, "public", d), { recursive: true });
  let total = 0;
  for (let i = 0; i < ids.length; i += 12) {
    const shots = photograph(ids.slice(i, i + 12), 1200, 560, STILL_T);
    for (const [id, s] of Object.entries(shots)) {
      if (s.error) throw new Error(`${id}: ${s.error}`);
      const info = await sharp(Buffer.from(s.png, "base64")).webp({ quality: 62, effort: 6 }).toFile(join(ROOT, stillPath(id)));
      total += info.size;
    }
  }
  console.log(`${ids.length} stills, ${(total / 1024).toFixed(0)} KB`);
} else {
  throw new Error("check or stills?");
}
