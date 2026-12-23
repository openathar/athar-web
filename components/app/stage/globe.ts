import { KAABA } from "./screens";

/** The Qibla's geometry, as in `mobile/src/lib/globe.ts` and `mobile/src/components/earth.tsx`. */
const DEG = Math.PI / 180;
export const wrap180 = (deg: number) => ((((deg + 180) % 360) + 360) % 360) - 180;
type Place = { lat: number; lng: number };

/** Place on the round view (unit disc, y up), `tilt` brings that latitude to the middle; z > 0 faces the reader. */
export function project(lat: number, lng: number, lon0: number, tilt: number) {
  const [phi, lam, t] = [lat * DEG, (lng - lon0) * DEG, tilt * DEG];
  const s = Math.sin(phi);
  const w = Math.cos(phi) * Math.cos(lam);
  return { x: Math.cos(phi) * Math.sin(lam), y: s * Math.cos(t) - w * Math.sin(t), z: s * Math.sin(t) + w * Math.cos(t) };
}

/** Points on the shortest way over the globe. */
export function greatCircle(a: Place, b: Place, steps = 48): Place[] {
  const v = (p: Place) => [Math.cos(p.lat * DEG) * Math.cos(p.lng * DEG), Math.cos(p.lat * DEG) * Math.sin(p.lng * DEG), Math.sin(p.lat * DEG)];
  const [va, vb] = [v(a), v(b)];
  const om = Math.acos(Math.min(1, va[0] * vb[0] + va[1] * vb[1] + va[2] * vb[2]));
  return Array.from({ length: steps + 1 }, (_, i) => {
    const [k1, k2] = [Math.sin((1 - i / steps) * om) / Math.sin(om), Math.sin((i / steps) * om) / Math.sin(om)];
    const p = va.map((n, j) => k1 * n + k2 * vb[j]);
    return { lat: Math.asin(p[2]) / DEG, lng: Math.atan2(p[1], p[0]) / DEG };
  });
}

/** Bearing to the Kaaba from true north, degrees. */
export function bearingFrom(p: Place): number {
  const [a, b, d] = [p.lat * DEG, KAABA.lat * DEG, (KAABA.lng - p.lng) * DEG];
  return (Math.atan2(Math.sin(d) * Math.cos(b), Math.cos(a) * Math.sin(b) - Math.sin(a) * Math.cos(b) * Math.cos(d)) / DEG + 360) % 360;
}

const at = (r: number, deg: number) => {
  const a = (deg - 90) * DEG;
  return `${(r * Math.cos(a)).toFixed(1)} ${(r * Math.sin(a)).toFixed(1)}`;
};

/** The dial of the app's compass, round 0/0, in points (ring 400, `mobile/src/app/(tabs)/qibla.tsx`). */
export function dial(letters: readonly string[], digits: (n: number) => string): string {
  const R = 186;
  const ticks = { fine: "", mid: "", major: "", cardinal: "" };
  for (let deg = 0; deg < 360; deg += 5) {
    const kind = deg % 90 === 0 ? "cardinal" : deg % 30 === 0 ? "major" : deg % 15 === 0 ? "mid" : "fine";
    ticks[kind] += `M${at(R, deg)}L${at(R - { cardinal: 16, major: 12, mid: 9, fine: 5 }[kind], deg)}`;
  }
  const text = (r: number, deg: number, dy: number, cls: string, s: string) => {
    const [x, y] = at(r, deg).split(" ").map(Number);
    return `<g transform="translate(${x} ${y})"><text class="${cls}" data-upright="${deg}" y="${dy}">${s}</text></g>`;
  };
  return `<circle r="${R}" class="ap-dial-line"/><path d="${ticks.fine}" class="ap-tick" stroke-width="1.3" stroke-opacity=".6"/><path d="${ticks.mid}" class="ap-tick" stroke-width="1.8" stroke-opacity=".85"/><path d="${ticks.major}" class="ap-tick is-ink" stroke-width="2.4" stroke-opacity=".9"/><path d="${ticks.cardinal}" class="ap-tick is-ink" stroke-width="3.2"/>${[30, 60, 120, 150, 210, 240, 300, 330].map((d) => text(R - 24, d, 3.5, "ap-deg", digits(d))).join("")}${letters.map((l, i) => text(R - 30, i * 90, 5, i ? "ap-wind" : "ap-wind is-north", l)).join("")}`;
}

/** Home and Kaaba, the app's two small isometric bodies (`mobile/src/components/qibla-icons.tsx`), foot at 0/0. */
export const HOME_ICON = `<g transform="translate(-12 -22.5)"><ellipse cx="12" cy="22.5" rx="10" ry="3" fill="#232c3b"/><path d="M4 17.6L12 22L12 14L4 9.6Z" fill="#d9cfb8"/><path d="M12 22L20 17.6L20 9.6L12 14Z" fill="#efe7d4"/><path d="M14 21L16.4 19.7L16.4 15.2L14 16.5Z" fill="#8a6a2e"/><path d="M4 9.6L12 14L12 3.6Z" fill="#c99a48"/><path d="M12 14L20 9.6L12 3.6Z" fill="#e0b15c"/></g>`;
export const KAABA_ICON = `<g transform="translate(-12 -15)"><path d="M3 18.4L12 23L12 11L3 6.4Z" fill="#151515"/><path d="M12 23L21 18.4L21 6.4L12 11Z" fill="#232323"/><path d="M3 6.4L12 11L21 6.4L12 1.8Z" fill="#3a3a3a"/><path d="M3 10L12 14.6L12 13.2L3 8.6Z" fill="#b8893a"/><path d="M12 14.6L21 10L21 8.6L12 13.2Z" fill="#d4a95f"/><path d="M16.2 18.1L18.4 16.9L18.4 12.7L16.2 13.9Z" fill="#d4a95f"/></g>`;
