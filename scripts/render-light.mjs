/**
 * Renders the still images in public/light/ from the same geometry the live swarm uses
 * (lib/light-forms.ts). They stand in without JavaScript or WebGL and with reduced motion.
 *
 *   node scripts/render-light.mjs [out-dir]
 *
 * Every light is a soft dot added up in linear light, then written with alpha, so the page's own ground
 * shows through. Own artwork, no third-party material.
 */
import { mkdirSync } from "node:fs";
import sharp from "sharp";
import { FEELINGS } from "../lib/emotion-map.ts";
import { branches, rings, sphere, tree, twins } from "../lib/light-forms.ts";
import { waterTree } from "../lib/light-water.ts";

const dir = process.argv[2] ?? "public/light";
mkdirSync(dir, { recursive: true });

const INK = [0xe9, 0xe3, 0xd4].map((v) => v / 255);
const GOLD = [0xd4, 0xa9, 0x5f].map((v) => v / 255);
const GREEN = [0x3f, 0xa9, 0x62].map((v) => v / 255);

/** `scale` = pixels per reference size, origin at (cx, cy); `dot` = radius of a size-1 light in pixels. */
async function render(name, form, { w, h, scale, cx, cy, dot, level = 1.5, skip }) {
  const rgb = new Float32Array(w * h * 3);
  for (let i = 0; i < form.n; i++) {
    const o = i * 4;
    const x = cx + form.a[o] * scale;
    const y = cy - form.a[o + 1] * scale;
    const look = form.b[o + 3];
    const size = Math.floor(look) / 32;
    const tint = (look % 1) / 0.48;
    if (skip?.(form.a[o + 3])) continue;
    const d = [form.b[o], form.b[o + 1], form.b[o + 2]];
    const full = Math.hypot(...d) || 1;
    const flat = Math.hypot(d[0], d[1]) / full;
    const stretch = 1 + (full - 1) * flat;
    const ang = Math.atan2(-d[1], d[0]);
    const ca = Math.cos(ang);
    const sa = Math.sin(ang);
    const minor = Math.max(0.55, dot * size);
    const major = minor * stretch;
    const light = level * Math.min(1.25, Math.max(0.2, 0.75 + form.a[o + 2] * 1.1)) * Math.min(1, dot * size / 0.55);
    const reach = Math.ceil(major * 2.6);
    for (let py = Math.max(0, Math.floor(y - reach)); py <= Math.min(h - 1, y + reach); py++) {
      for (let px = Math.max(0, Math.floor(x - reach)); px <= Math.min(w - 1, x + reach); px++) {
        const ex = px + 0.5 - x;
        const ey = py + 0.5 - y;
        const u = (ex * ca + ey * sa) / major;
        const v = (-ex * sa + ey * ca) / minor;
        const q = u * u + v * v;
        if (q > 6.8) continue;
        const g = light * (Math.exp(-q * 1.6) * 0.8 + Math.exp(-q * 0.55) * 0.1);
        const at = (py * w + px) * 3;
        for (let c = 0; c < 3; c++) rgb[at + c] += g * (tint < 1 ? INK[c] + (GOLD[c] - INK[c]) * tint : GOLD[c] + (GREEN[c] - GOLD[c]) * (tint - 1));
      }
    }
  }
  const px = Buffer.alloc(w * h * 4);
  for (let i = 0; i < w * h; i++) {
    const c = [0, 1, 2].map((k) => 1 - Math.exp(-rgb[i * 3 + k] * 1.15));
    const a = Math.max(...c);
    for (let k = 0; k < 3; k++) px[i * 4 + k] = a ? Math.round((c[k] / a) * 255) : 0;
    px[i * 4 + 3] = Math.round(a * 255);
  }
  const info = await sharp(px, { raw: { width: w, height: h, channels: 4 } }).webp({ quality: 70, alphaQuality: 72, effort: 6 }).toFile(`${dir}/${name}.webp`);
  console.log(`${name}.webp ${w}×${h} ${(info.size / 1024).toFixed(0)} KB`);
}

await render("tree", tree(12000), { w: 900, h: 933, scale: 890, cx: 450, cy: 728, dot: 0.95 });
await render("rings", rings(6000), { w: 1200, h: 694, scale: 1130, cx: 600, cy: 347, dot: 1.15 });
await render("branches", branches(6000), { w: 1200, h: 522, scale: 1160, cx: 600, cy: 262, dot: 1.15 });
await render("sphere", sphere(6000), { w: 900, h: 900, scale: 880, cx: 450, cy: 450, dot: 1.1 });
await render("twins", twins(7000), { w: 1200, h: 600, scale: 1120, cx: 600, cy: 372, dot: 1.05 });
// Without the lights that only a chosen feeling brings: reflection and thread.
const calm = (kind) => kind >= 6;
await render("water", waterTree(16000, FEELINGS, false), { w: 1400, h: 1120, scale: 1400, cx: 700, cy: 602, dot: 1, skip: calm });
await render("water-tall", waterTree(9000, FEELINGS, true), { w: 780, h: 1630, scale: 780, cx: 390, cy: 905, dot: 1.15, skip: calm });
