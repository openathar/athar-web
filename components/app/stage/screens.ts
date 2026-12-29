import type { Locale } from "~/lib/i18n";

/**
 * What is where on the app's screens, in points of the iPhone's screen (440 × 956). The numbers belong to the real
 * captures in `public/app/screenshots` (tools/shots.mjs): measured in the pictures and taken from the app's layout
 * (`mobile/src/app/(tabs)`). What leaves the screen on the app page starts exactly here, so new captures need new
 * numbers. Pure data, no DOM.
 */
export const SCREEN = { w: 440, h: 956 } as const;
/** Width of the drawn frame round the screen. */
export const FRAME = 10;

/** Today at three scroll positions: the captures join at `from`, where the older one still shows the same content. */
export const TODAY = [
  { key: "moon", at: 0, from: 0 },
  { key: "times", at: 330, from: 627 },
  { key: "dua", at: 930, from: 1080 },
] as const;
export type ShotKey = (typeof TODAY)[number]["key"] | "qibla" | "tasbih";

/** Status bar and tab bar stay where they are while Today scrolls. */
export const BARS = { top: 60, tab: { x: 21, y: 870, w: 398, h: 65, r: 32.5 } } as const;

/** The app's prayer list, in its order. Heights of the sun and hours come from the captures' city and day. */
export const PRAYERS = ["fajr", "sunrise", "dhuhr", "asr", "maghrib", "isha"] as const;

type City = { lat: number; lng: number; bearing: number; km: number };
type Screens = {
  city: City;
  moon: { y: number };
  /** Baseline of the first time and the distance of the rows, on the screen at scroll position 330. */
  rows: { y: number; step: number };
  /** Top of the du'a card's picture (400 × 220 at x 20), at scroll position 930. */
  card: { y: number };
  /** Seconds since the picture began, when the capture was taken: the sand stands at the same height. */
  cardTime: number;
  /** The moon of the capture: share of the lunation (17 February 2027, 16:40 local) and turn in radians. */
  moonPhase: number;
  moonTurn: number;
  /** Top of the tree's drawing (416 × 341 at x 12) and centre of the beads, scrolled by 112. */
  tree: { y: number };
  beads: { y: number };
  names: readonly string[];
  times: readonly string[];
};

export const MOON = { x: 220, size: 220 } as const;
export const CARD = { x: 20, w: 400, h: 220, r: 14 } as const;
export const QIBLA = { x: 220, y: 472, ring: 400, globe: 288 } as const;
export const TREE = { x: 12, w: 416, view: { y: 170, h: 820 }, seed: 20261122, grown: 23, count: 97 } as const;
export const BEADS = { x: 220, ring: 72, r: 5.2, of: 34, count: 31, gap: 0.32 } as const;

export const KAABA = { lat: 21.4225241, lng: 39.8261818 } as const;

/** The languages the app was captured in; the others show the English captures (and stills). */
export type ShotLocale = "de" | "en" | "ar";
export const shotLocale = (l: Locale): ShotLocale => (l === "de" || l === "ar" ? l : "en");

const CAPTURED: Record<ShotLocale, Screens> = {
  de: {
    city: { lat: 52.52, lng: 13.405, bearing: 137, km: 4130 },
    moon: { y: 275 },
    rows: { y: 366.6, step: 59.4 },
    card: { y: 162 },
    cardTime: 16.2,
    moonPhase: 0.3774,
    moonTurn: 0.362,
    tree: { y: 128.3 },
    beads: { y: 724 },
    names: ["Fadschr", "Sonnenaufgang", "Dhuhr", "Asr", "Maghrib", "Ischa"],
    times: ["05:25", "07:19", "12:20", "14:51", "17:23", "19:10"],
  },
  en: {
    city: { lat: 51.5074, lng: -0.1278, bearing: 119, km: 4794 },
    moon: { y: 275 },
    rows: { y: 366.6, step: 59.4 },
    card: { y: 162 },
    cardTime: 14.3,
    moonPhase: 0.3788,
    moonTurn: 0.36,
    tree: { y: 128.3 },
    beads: { y: 724 },
    names: ["Fajr", "Sunrise", "Dhuhr", "Asr", "Maghrib", "Isha"],
    times: ["05:19", "07:11", "12:14", "14:48", "17:20", "19:04"],
  },
  ar: {
    city: { lat: 25.2048, lng: 55.2708, bearing: 258, km: 1631 },
    moon: { y: 284 },
    rows: { y: 372.3, step: 57.67 },
    card: { y: 158.7 },
    cardTime: 12.4,
    moonPhase: 0.3732,
    moonTurn: 0.388,
    tree: { y: 105.4 },
    beads: { y: 680 },
    names: ["الفجر", "الشروق", "الظهر", "العصر", "المغرب", "العشاء"],
    times: ["05:33", "06:52", "12:33", "15:48", "18:15", "19:45"],
  },
};

/** English captures, so English positions, city and hours; what leaves the phone is named in the page's language. */
export const SCREENS: Record<Locale, Screens> = {
  ...CAPTURED,
  pl: { ...CAPTURED.en, names: ["Fadżr", "Wschód słońca", "Zuhr", "Asr", "Maghrib", "Isza"] },
  tr: { ...CAPTURED.en, names: ["Sabah", "Güneş", "Öğle", "İkindi", "Akşam", "Yatsı"] },
};
