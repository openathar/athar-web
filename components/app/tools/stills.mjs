/*
 * The still pictures of the app page (public/app/stills), for readers without motion, scripts or WebGL 2.
 *   node components/app/tools/stills.mjs <dir>     <dir>/<name>-<locale>.png, square, name = hero | dua | qibla | tasbih
 * The squares are cut from the live stage itself, so both versions show the same thing. On the dev server open
 * /<locale>/app?held at 1440 × 900 (scale 2), hide texts and header, and draw single frames with
 *   journey.show("hero", 0) · journey.show("dua", 0.5) · journey.show("qibla", 0.85) · journey.show("tasbih", 0.72)
 * Cut 880 × 880 from x 560, 540, 560, 490 and y 20, 20, 10, 20 (Arabic: mirrored, x = 1440 − x − 880).
 * New screenshots need new stills.
 */
import { mkdir } from "node:fs/promises";
import { join } from "node:path";
import sharp from "sharp";

const from = process.argv[2];
if (!from) throw new Error("usage: node components/app/tools/stills.mjs <dir>");
const out = join(import.meta.dirname, "../../../public/app/stills");
await mkdir(out, { recursive: true });

for (const locale of ["de", "en", "ar"]) {
  for (const name of ["hero", "dua", "qibla", "tasbih"]) {
    const png = sharp(join(from, `${name}-${locale}.png`)).removeAlpha().resize(1200, 1200);
    await png.clone().avif({ quality: 52, effort: 3, chromaSubsampling: "4:4:4" }).toFile(join(out, `${name}-${locale}.avif`));
    await png.clone().webp({ quality: 78, smartSubsample: true }).toFile(join(out, `${name}-${locale}.webp`));
  }
}
