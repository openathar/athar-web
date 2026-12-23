/*
 * The app page's screenshots: store PNGs (1320 × 2868) → public/app/screenshots/<locale>/<key>-<width>.avif, plus one WebP.
 *   node components/app/tools/shots.mjs <dir>     <dir>/<locale>/{moon,times,dua,qibla,tasbih}.png
 * All five are real captures of the 1.4.0 Release build in the simulator, made with the app's own
 * scripts/store/screenshots.sh (clock 2027-02-17T16:40). moon, dua and qibla are its shots 01, 02 and 09; `times`
 * is Today at `-athar.y 330`, `tasbih` the tree tab at `-athar.y 112`. moon, times and dua are the same screen at
 * the scroll positions 0, 330 and 930 pt: the phone on the page really scrolls through them (stage/screens.ts).
 */
import { mkdir, readdir, rm } from "node:fs/promises";
import { join } from "node:path";
import sharp from "sharp";

const from = process.argv[2];
if (!from) throw new Error("usage: node components/app/tools/shots.mjs <dir>");
const out = join(import.meta.dirname, "../../../public/app/screenshots");

for (const locale of ["de", "en", "ar"]) {
  const dir = join(out, locale);
  await mkdir(dir, { recursive: true });
  for (const f of await readdir(dir)) await rm(join(dir, f));
  for (const key of ["moon", "times", "dua", "qibla", "tasbih"]) {
    const png = sharp(join(from, locale, `${key}.png`)).removeAlpha();
    for (const width of [660, 990]) {
      // 4:4:4 keeps the thin gold type and the exact page colour (#0b0f17) at the picture's edge.
      await png.clone().resize({ width }).avif({ quality: 62, effort: 3, chromaSubsampling: "4:4:4" }).toFile(join(dir, `${key}-${width}.avif`));
    }
    await png.clone().resize({ width: 660 }).webp({ quality: 84, smartSubsample: true }).toFile(join(dir, `${key}-660.webp`));
  }
}
