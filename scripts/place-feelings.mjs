/**
 * Verteilt die Gefuehle auf Krone und Wurzeln des Baums an der Wasserlinie und schreibt data/feeling-places.json.
 * Einmal nach jeder Aenderung an den Listen in lib/emotion-map.ts:
 *
 *   node scripts/place-feelings.mjs && node scripts/render-light.mjs
 */
import { writeFileSync } from "node:fs";

/** So viele Eintraege haben chestRows und bellyRows. */
const COUNTS = { chest: 80, belly: 53 };

/** Wie weit Krone und Wurzeln reichen und wie weit die Lichter auseinander stehen, in Breiten der Buehne (vgl. STAGE). */
const ROOM = {
  wide: { crown: [0.47, 0.355], gap: 0.052, depth: 0.31, rootGap: 0.046 },
  tall: { crown: [0.455, 1.05], gap: 0.092, depth: 0.8, rootGap: 0.09 },
};

/**
 * Jedes Gefuehl bekommt den Platz seiner Reihenfolge (links stark, rechts schwach) in Krone oder Wurzelwerk; danach
 * druecken sich die Lichter gegenseitig auf Abstand, damit jedes einzeln zu treffen ist.
 */
function settle(n, zone, stage) {
  const s = ROOM[stage];
  const [rx, ry] = s.crown;
  const shells = [0.98, 0.6, 0.82, 0.42, 0.93, 0.7];
  // Wurzeln: oben breit, in der Tiefe schmal; dort liegen die Texte zu beiden Seiten.
  const reach = (depth) => stage === "wide" ? 0.4 - 0.2 * depth ** 0.35 : 0.47 - 0.2 * depth ** 0.7;
  const gap = zone === "chest" ? s.gap : s.rootGap;
  const low = stage === "wide" ? 0.05 : 0.1;
  const all = Array.from({ length: n }, (_, i) => {
    const u = (i + 0.5) / n;
    // Unten der Goldene Schnitt: jede Tiefe kommt einmal vor, keine Reihen.
    const k = zone === "belly" ? 0.03 + 0.97 * ((i * 0.618034 + 0.4) % 1) : shells[i % shells.length];
    if (zone === "belly") return { x: (u - 0.5) * 2 * reach(k), y: -low - k * (s.depth - low) };
    const a = (u - 0.5) * Math.PI * 0.98;
    return { x: Math.sin(a) * rx * k ** 0.7, y: low + Math.cos(a) * (ry - low) * k };
  });
  const home = all.map((p) => ({ ...p }));
  for (let round = 0; round < 160; round++) {
    for (let i = 0; i < n; i++) {
      for (let j = i + 1; j < n; j++) {
        const dx = all[j].x - all[i].x;
        const dy = all[j].y - all[i].y;
        const near = dx * dx + dy * dy;
        if (near >= gap * gap) continue;
        const d = Math.sqrt(near) || 1e-6;
        const push = ((gap - d) / d) * 0.5;
        all[i].x -= dx * push;
        all[i].y -= dy * push;
        all[j].x += dx * push;
        all[j].y += dy * push;
      }
    }
    for (let i = 0; i < n; i++) {
      const p = all[i];
      p.x += (home[i].x - p.x) * 0.02;
      p.y += (home[i].y - p.y) * 0.02;
      if (zone === "chest") {
        // In der Krone bleiben, den Stamm frei lassen.
        const out = Math.hypot(p.x / rx, (p.y - low) / (ry - low));
        if (out > 1) {
          p.x /= out;
          p.y = low + (p.y - low) / out;
        }
        const bare = Math.hypot(p.x / 0.13, p.y / (ry * 0.4));
        if (bare < 1) {
          p.x /= bare;
          p.y /= bare;
        }
        p.y = Math.max(low, p.y);
      } else {
        p.y = Math.min(-low, Math.max(-s.depth, p.y));
        const depth = (-p.y - low) / (s.depth - low);
        p.x = Math.min(reach(depth), Math.max(-reach(depth), p.x));
      }
    }
  }
  return all.map((p) => [Math.round(p.x * 1e4) / 1e4, Math.round(p.y * 1e4) / 1e4]);
}

const places = Object.fromEntries(
  Object.keys(ROOM).map((stage) => [stage, [...settle(COUNTS.chest, "chest", stage), ...settle(COUNTS.belly, "belly", stage)]]),
);
writeFileSync("data/feeling-places.json", `${JSON.stringify(places)}\n`);
