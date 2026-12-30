/*
 * The ten seconds when a prayer comes in, and again at its iqama. At the adhan an eight-pointed star is drawn in light
 * and rings go out from it, as the call does; at the iqama lights come down and stand in straight rows, the first row
 * first, shoulder to shoulder. Light and geometry only.
 * The app and the website carry the same file (`mobile/src/lib`, `web/lib`).
 */

export const MOMENT_S = 10;
/** The complete picture: the still one of reduced motion. */
export const MOMENT_STILL = { adhan: 6.2, iqama: 7.6 } as const;

export const MOMENT_KEYS = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'] as const;
export type MomentKey = (typeof MOMENT_KEYS)[number];
export type Moment = { kind: 'adhan' | 'iqama'; key: MomentKey; /** When it began, ms since epoch. */ at: number };

/** Minutes from adhan to iqama where nobody has set their mosque's own. */
export const IQAMA_AFTER: Record<MomentKey, number> = { fajr: 20, dhuhr: 15, asr: 15, maghrib: 5, isha: 15 };

/**
 * The moment `now` lies in, if any. `days`: the adhan times of today and yesterday — in a northern summer Isha and its
 * iqama fall after midnight. A prayer without a time (NaN, polar day) has no moment.
 */
export function momentAt(days: readonly Record<MomentKey, number>[], iqama: Record<MomentKey, number>, now: number): Moment | null {
  for (const times of days) {
    for (const key of MOMENT_KEYS) {
      for (const kind of ['adhan', 'iqama'] as const) {
        const at = times[key] + (kind === 'iqama' ? iqama[key] * 60_000 : 0);
        if (now >= at && now < at + MOMENT_S * 1000) return { kind, key, at };
      }
    }
  }
  return null;
}

/**
 * `moment(p, t, iqama)`: the light at p (y up, 1 = half the picture's width on a phone), t seconds in. Written so that
 * SkSL takes it as it is and GLSL after `MOMENT_GLSL`.
 */
export const MOMENT_CORE = `
const float3 M_GOLD = float3(1.0, 0.77, 0.42);
const float3 M_GREEN = float3(0.25, 0.72, 0.42);

float mHash(float2 p) { return fract(sin(dot(p, float2(12.9898, 78.233))) * 43758.5453); }

/** The eight-pointed star's own measure of distance from the middle: two squares, one turned. */
float mStar(float2 p) {
  float2 q = abs(p);
  return min(max(q.x, q.y), (q.x + q.y) * 0.70710678);
}

float mLine(float d, float w) { return exp(-d * d / (w * w)) + 0.16 * exp(-abs(d) / (w * 5.0)); }

float3 mAdhan(float2 p, float t) {
  p *= 0.82;
  float r = length(p);
  float a = atan(p.x, -p.y);
  float turn = a / 6.2831853 + 0.5;
  float s = mStar(p);
  float breath = 0.9 + 0.1 * sin(t * 2.2);
  // The star is drawn once around, outside and inside against each other.
  float outer = smoothstep(0.0, 0.08, smoothstep(0.2, 2.0, t) * 1.09 - turn);
  float inner = smoothstep(0.0, 0.08, smoothstep(0.6, 2.2, t) * 1.09 - (1.0 - turn));
  float3 c = M_GOLD * mLine(s - 0.27, 0.0055) * outer * 1.25;
  c += M_GOLD * mLine(s - 0.17, 0.0045) * inner * 0.85;
  float lit = smoothstep(1.5, 2.6, t);
  c += (M_GOLD * exp(-r * r * 60.0) * 1.3 + M_GREEN * exp(-r * r * 13.0) * 0.38) * lit * breath;
  // The call goes out: rings of small lights, first shaped like the star, then round.
  for (int i = 0; i < 9; i++) {
    float k = float(i);
    float age = t - 1.9 - k * 0.8;
    if (age <= 0.0) continue;
    float radius = 0.29 + age * 0.4 + age * age * 0.045;
    float d = mix(s, r, smoothstep(0.3, 0.95, radius)) - radius;
    float level = smoothstep(0.0, 0.35, age) * exp(-age * 0.42);
    float n = 56.0;
    float along = (fract(turn * n + 0.5 * mod(k, 2.0)) - 0.5) * 6.2831853 / n * r;
    float size = 0.0065 + 0.0035 * radius;
    float bead = exp(-(d * d + along * along) / (size * size));
    float3 tint = mix(M_GOLD, M_GREEN, smoothstep(0.35, 1.7, radius));
    c += tint * (bead * 1.25 + 0.10 * exp(-abs(d) / 0.035)) * level;
  }
  return c;
}

float3 mIqama(float2 p, float t) {
  float3 c = float3(0.0);
  // An arch opens over the place where the rows will stand.
  float2 q = float2(abs(p.x), p.y - 0.02);
  float arch = q.y > 0.0 ? length(float2(q.x + 0.34, q.y)) - 0.88 : q.x - 0.54;
  float up = smoothstep(0.0, 0.12, smoothstep(0.1, 1.9, t) * 1.05 - (q.y + 0.06));
  float foot = smoothstep(-0.07, -0.01, q.y);
  c += M_GOLD * mLine(arch, 0.0055) * up * foot * 1.1;
  c += M_GOLD * mLine(arch + 0.055, 0.004) * up * foot * 0.45;
  c += M_GREEN * exp(-dot(p - float2(0.0, 0.3), p - float2(0.0, 0.3)) * 7.0) * 0.2 * smoothstep(0.8, 2.6, t) * smoothstep(0.01, -0.05, arch);
  // One light before them, then row after row from the front, each from its middle outward.
  float still = smoothstep(6.0, 7.0, t);
  for (int i = 0; i < 6; i++) {
    float row = float(i);
    float y = i == 0 ? 0.14 : -0.10 - 0.115 * (row - 1.0) - 0.012 * (row - 1.0) * (row - 1.0);
    float gap = 0.074 + 0.0085 * row;
    float size = 0.0125 + 0.0016 * row;
    float mid = floor(p.x / gap + 0.5);
    for (int j = -1; j <= 1; j++) {
      float n = mid + float(j);
      if (abs(n) > (i == 0 ? 0.5 : 5.5)) continue;
      float own = mHash(float2(n + 7.0, row + 3.0));
      float come = clamp((t - 0.9 - row * 0.62 - abs(n) * 0.1 - own * 0.3) / 1.4, 0.0, 1.0);
      if (come <= 0.0) continue;
      float e = 1.0 - pow(1.0 - come, 3.0);
      float2 at = float2(n * gap + (1.0 - e) * sin(own * 40.0 + e * 5.0) * gap * 0.8, y + (1.0 - e) * (0.45 + 0.5 * own));
      float2 v = p - at;
      // While it comes down it draws a short trail.
      v.y /= 1.0 + (v.y > 0.0 ? 5.0 : 0.6) * (1.0 - e);
      float d2 = dot(v, v) / (size * size);
      float glimmer = 0.9 + 0.1 * sin(t * (1.0 + own) + own * 40.0);
      float3 tint = mix(M_GOLD, M_GREEN, own > 0.82 ? 0.55 : 0.0);
      c += tint * (exp(-d2) * 1.3 + 0.16 * exp(-d2 * 0.12)) * smoothstep(0.0, 0.25, come) * glimmer;
    }
    // When all stand, one line runs through each row.
    if (i > 0) {
      float half_ = 5.0 * gap;
      float reach = smoothstep(0.0, 0.1, still * (half_ + 0.1) - abs(p.x)) * step(abs(p.x), half_);
      c += M_GOLD * mLine(p.y - y, 0.003) * reach * 0.34;
    }
  }
  return c;
}

float3 moment(float2 p, float t, float iqama) {
  float3 c = iqama > 0.5 ? mIqama(p, t) : mAdhan(p, t);
  return 1.0 - exp(-c * 1.3);
}
`;

/** What makes GLSL ES 3 read the core. */
export const MOMENT_GLSL = `
#define float2 vec2
#define float3 vec3
`;

/** Where the picture stands: its middle and points per unit, for a window of this size. */
export function momentPlace(width: number, height: number): { x: number; y: number; scale: number } {
  return { x: width / 2, y: height * 0.42, scale: Math.min(width / 2, height * 0.38) };
}
