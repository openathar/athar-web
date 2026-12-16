/**
 * Single source of truth for the public API reference.
 *
 * Deliberately English-only: the marketing pages are translated, the
 * developer reference is not. Endpoint names, parameters and JSON field
 * names are English anyway, and a half-translated reference is worse than
 * an honest monolingual one. Only the page chrome around it (nav, theme,
 * language switch) stays localized.
 *
 * Everything on /developers is rendered from this file — the section index,
 * the endpoint panels, the code samples. Adding an endpoint here adds it to
 * the navigation and the docs body in one step, so the page can never drift
 * from the list it advertises.
 */

export const API_BASE = "https://api.openathar.org";

/*
 * Arabic in the Qur'an samples, written as escapes on purpose: Tanzil's text may not be changed, and an
 * editor or tool that normalises Unicode would silently reorder the marks (shadda before fatha) of
 * typed Arabic. Copied code point for code point from the API's bundled Tanzil text.
 */
const FATIHA_NAME = "\u0627\u0644\u0641\u0627\u062a\u062d\u0629";
const FATIHA_1 =
  "\u0628\u0650\u0633\u0652\u0645\u0650 \u0671\u0644\u0644\u0651\u064e\u0647\u0650 \u0671\u0644\u0631\u0651\u064e\u062d\u0652\u0645\u064e\u0670\u0646\u0650 \u0671\u0644\u0631\u0651\u064e\u062d\u0650\u064a\u0645\u0650";
const IKHLAS_1 =
  "\u0628\u0650\u0633\u0652\u0645\u0650 \u0671\u0644\u0644\u0651\u064e\u0647\u0650 \u0671\u0644\u0631\u0651\u064e\u062d\u0652\u0645\u064e\u0670\u0646\u0650 \u0671\u0644\u0631\u0651\u064e\u062d\u0650\u064a\u0645\u0650 \u0642\u064f\u0644\u0652 \u0647\u064f\u0648\u064e \u0671\u0644\u0644\u0651\u064e\u0647\u064f \u0623\u064e\u062d\u064e\u062f\u064c";

export type Param = {
  name: string;
  type: "number" | "string" | "date" | "enum";
  required: boolean;
  default?: string;
  example: string;
  notes: string;
  /** Allowed values, for enum-ish params. Rendered as a hint row. */
  values?: string[];
};

export type Field = { name: string; type: string; notes: string };

export type Endpoint = {
  id: string;
  method: "GET" | "POST";
  path: string;
  title: string;
  /** One line, shown in the index rail and as the panel subtitle. */
  summary: string;
  description: string;
  /** "path": the key itself is the path segment, no header involved. */
  auth: "none" | "optional" | "path";
  params: Param[];
  /** Request body sample for POST endpoints. */
  body?: string;
  response: { fields: Field[]; sample: string };
};

/* ------------------------------------------------------------------ *
 * Live endpoints
 * ------------------------------------------------------------------ */

export const endpoints: Endpoint[] = [
  {
    id: "prayer-times",
    method: "GET",
    path: "/v1/prayer-times",
    title: "Prayer times",
    summary: "Five daily prayers, sunrise, midnight and the Duha window.",
    description:
      "Computes the prayer times for one location, one date and one calculation method. Times come back as local wall-clock strings (HH:mm) already shifted by the utcOffset you pass — no timezone database needed on your side. The maths is the same athan-core code that runs inside the Athar apps, so a client and the server always agree. At high latitudes in summer, when the sun never sinks far enough for Fajr or Isha, both are placed by the middle-of-the-night rule. Where an event does not happen at all — polar day or polar night — its field is null, never a made-up time.",
    auth: "optional",
    params: [
      { name: "lat", type: "number", required: true, example: "52.52", notes: "Latitude in decimal degrees, −90 to 90." },
      { name: "lon", type: "number", required: true, example: "13.405", notes: "Longitude in decimal degrees, −180 to 180." },
      { name: "date", type: "date", required: true, example: "2026-09-14", notes: "Gregorian date, ISO 8601 (YYYY-MM-DD)." },
      {
        name: "method",
        type: "enum",
        required: false,
        default: "MWL",
        example: "MWL",
        notes: "Twilight angle set used for Fajr and Isha.",
        values: ["MWL", "ISNA", "EGYPT", "MAKKAH", "KARACHI", "TEHRAN", "JAFARI", "FRANCE", "RUSSIA", "MALAYSIA", "SINGAPORE"],
      },
      {
        name: "utcOffset",
        type: "number",
        required: false,
        default: "0",
        example: "2",
        notes: "Hours offset applied to render local times, −12 to 14. Fractional offsets (5.5) are allowed.",
      },
    ],
    response: {
      fields: [
        { name: "date", type: "string", notes: "The requested date, echoed back." },
        { name: "method", type: "string", notes: "Calculation method actually used." },
        { name: "latitude / longitude", type: "number", notes: "Coordinates echoed back." },
        { name: "utcOffsetHours", type: "number", notes: "Offset applied to the wall-clock strings." },
        { name: "dhuhr", type: "string", notes: "HH:mm local time. Always present." },
        { name: "fajr / asr / maghrib / isha", type: "string | null", notes: "HH:mm local time; null where the prayer does not occur (polar day or night)." },
        { name: "sunrise / sunset", type: "string | null", notes: "Solar events bounding the day; null during polar day or night." },
        { name: "midnight", type: "string | null", notes: "Islamic midnight. Standard methods: solar midnight, always present. TEHRAN / JAFARI: midpoint of sunset and Fajr, null where either is missing." },
        { name: "duhaStart / duhaBest / duhaEnd", type: "string | null", notes: "Forenoon prayer window and its recommended moment; all null when there is no sunrise." },
      ],
      sample: `{
  "date": "2026-09-14",
  "method": "MWL",
  "latitude": 52.52,
  "longitude": 13.405,
  "utcOffsetHours": 2.0,
  "fajr": "04:38",
  "sunrise": "06:39",
  "dhuhr": "13:02",
  "asr": "16:30",
  "sunset": "19:24",
  "maghrib": "19:25",
  "isha": "21:17",
  "midnight": "01:02",
  "duhaStart": "06:54",
  "duhaEnd": "12:52",
  "duhaBest": "09:51"
}`,
    },
  },
  {
    id: "prayer-times-range",
    method: "GET",
    path: "/v1/prayer-times/range",
    title: "Date ranges",
    summary: "Prayer times for every day from one date to another.",
    description:
      "The same calculation as the daily endpoint for each day of an inclusive date range, in one call — a printable month costs one request instead of thirty. Every entry in days is exactly what /v1/prayer-times returns for that date. At most 62 days per call; a longer range, or a to before from, returns 400. Like the daily endpoint it is deterministic and cached forever.",
    auth: "optional",
    params: [
      { name: "lat", type: "number", required: true, example: "52.52", notes: "Latitude in decimal degrees, −90 to 90." },
      { name: "lon", type: "number", required: true, example: "13.405", notes: "Longitude in decimal degrees, −180 to 180." },
      { name: "from", type: "date", required: true, example: "2026-09-14", notes: "First day, ISO 8601 (YYYY-MM-DD)." },
      { name: "to", type: "date", required: true, example: "2026-09-15", notes: "Last day, inclusive. At most 62 days after from." },
      {
        name: "method",
        type: "enum",
        required: false,
        default: "MWL",
        example: "MWL",
        notes: "Calculation method. See /v1/methods for what each one means.",
        values: ["MWL", "ISNA", "EGYPT", "MAKKAH", "KARACHI", "TEHRAN", "JAFARI", "FRANCE", "RUSSIA", "MALAYSIA", "SINGAPORE"],
      },
      { name: "utcOffset", type: "number", required: false, default: "0", example: "2", notes: "Hours offset applied to render local times, −12 to 14." },
    ],
    response: {
      fields: [
        { name: "from / to", type: "string", notes: "The requested range, echoed back." },
        { name: "method", type: "string", notes: "Calculation method actually used." },
        { name: "latitude / longitude / utcOffsetHours", type: "number", notes: "Inputs echoed back." },
        { name: "days", type: "object[]", notes: "One entry per day, in date order, in the shape of the /v1/prayer-times response." },
      ],
      sample: `{
  "from": "2026-09-14",
  "to": "2026-09-15",
  "method": "MWL",
  "latitude": 52.52,
  "longitude": 13.405,
  "utcOffsetHours": 2.0,
  "days": [
    { "date": "2026-09-14", "method": "MWL", "fajr": "04:38", "sunrise": "06:39", "dhuhr": "13:02", "asr": "16:30", "sunset": "19:24", "maghrib": "19:25", "isha": "21:17", "midnight": "01:02", "duhaStart": "06:54", "duhaEnd": "12:52", "duhaBest": "09:51", "…": "…" },
    { "date": "2026-09-15", "…": "…" }
  ]
}`,
    },
  },
  {
    id: "prayer-times-next",
    method: "GET",
    path: "/v1/prayer-times/next",
    title: "Current & next prayer",
    summary: "Which prayer is now, which is next, and seconds until it.",
    description:
      "Answers the question every prayer app asks: which prayer has most recently started, which one comes next, and how many seconds are left. It rolls over midnight correctly — before Fajr the current prayer is yesterday’s Isha, after Isha the next one is tomorrow’s Fajr — and skips prayers that do not occur at the location (polar day or night). Without at the answer is for the current moment and is not cached; with an explicit at it is deterministic and cached forever.",
    auth: "optional",
    params: [
      { name: "lat", type: "number", required: true, example: "52.52", notes: "Latitude in decimal degrees, −90 to 90." },
      { name: "lon", type: "number", required: true, example: "13.405", notes: "Longitude in decimal degrees, −180 to 180." },
      {
        name: "method",
        type: "enum",
        required: false,
        default: "MWL",
        example: "MWL",
        notes: "Calculation method. See /v1/methods.",
        values: ["MWL", "ISNA", "EGYPT", "MAKKAH", "KARACHI", "TEHRAN", "JAFARI", "FRANCE", "RUSSIA", "MALAYSIA", "SINGAPORE"],
      },
      { name: "utcOffset", type: "number", required: false, default: "0", example: "2", notes: "Hours offset of the location, −12 to 14. Decides the local date and time." },
      { name: "at", type: "string", required: false, default: "now", example: "2026-09-14T15:30:00Z", notes: "The moment to answer for, as an ISO 8601 instant. Useful for testing; defaults to now." },
    ],
    response: {
      fields: [
        { name: "localTime", type: "string", notes: "The moment the answer is for, as local date-time (utcOffset applied)." },
        { name: "current", type: "object", notes: "The latest prayer that has started: name (fajr, dhuhr, asr, maghrib, isha), date and HH:mm time." },
        { name: "next", type: "object", notes: "The next prayer to start, same shape. Can be on the following date." },
        { name: "secondsUntilNext", type: "number", notes: "Seconds from localTime until next starts." },
        { name: "method / latitude / longitude / utcOffsetHours", type: "string | number", notes: "Inputs echoed back." },
      ],
      sample: `{
  "method": "MWL",
  "latitude": 52.52,
  "longitude": 13.405,
  "utcOffsetHours": 2.0,
  "localTime": "2026-09-14T17:30:00",
  "current": { "name": "asr", "date": "2026-09-14", "time": "16:30" },
  "next": { "name": "maghrib", "date": "2026-09-14", "time": "19:25" },
  "secondsUntilNext": 6900
}`,
    },
  },
  {
    id: "methods",
    method: "GET",
    path: "/v1/methods",
    title: "Calculation methods",
    summary: "Every accepted method with its angles and rules.",
    description:
      "The catalogue behind the method parameter: each accepted id with its authority, the Fajr angle, the Isha and Maghrib rules and the midnight rule. Build a settings picker from this instead of hardcoding a list that goes stale. Fajr is always an angle below the horizon; Isha and Maghrib are either an angle or a fixed number of minutes. All methods use the standard Asr shadow rule and place Fajr and Isha by the middle-of-the-night rule where the sun does not sink far enough. Cached for a day.",
    auth: "optional",
    params: [],
    response: {
      fields: [
        { name: "methods[].id", type: "string", notes: "Value for the method parameter." },
        { name: "methods[].name", type: "string", notes: "The authority or convention behind it." },
        { name: "methods[].fajrAngle", type: "number", notes: "Sun depression angle for Fajr, in degrees." },
        { name: "methods[].isha / maghrib", type: "object", notes: "{ type: \"angle\" | \"minutes\", value } — degrees below the horizon, or minutes (after Maghrib for Isha, after sunset for Maghrib)." },
        { name: "methods[].midnight", type: "string", notes: "STANDARD (solar midnight) or JAFARI (midpoint of sunset and Fajr)." },
        { name: "asr / highLatitude", type: "string", notes: "Rules shared by every method: STANDARD and NIGHT_MIDDLE." },
      ],
      sample: `{
  "methods": [
    {
      "id": "MWL",
      "name": "Muslim World League",
      "fajrAngle": 18.0,
      "isha": { "type": "angle", "value": 17.0 },
      "maghrib": { "type": "minutes", "value": 1.0 },
      "midnight": "STANDARD"
    },
    { "id": "MAKKAH", "name": "Umm al-Qura University, Makkah", "fajrAngle": 18.5, "isha": { "type": "minutes", "value": 90.0 }, "…": "…" }
  ],
  "asr": "STANDARD",
  "highLatitude": "NIGHT_MIDDLE"
}`,
    },
  },
  {
    id: "prayer-times-batch",
    method: "POST",
    path: "/v1/prayer-times/batch",
    title: "Batch prayer times",
    summary: "One date and method, up to 50 locations, one request.",
    description:
      "For mosque directories, dashboards and multi-city widgets: send many locations in one body and get the prayer times back in the same order, each with the label you sent. At most 50 locations per call. The whole request is rejected if one location is invalid, and the message names its index (locations[3]: latitude out of range). One batch counts as one request against the rate limit. POST responses are not cached.",
    auth: "optional",
    params: [],
    body: `{
  "date": "2026-09-14",
  "method": "MWL",
  "locations": [
    { "label": "berlin", "lat": 52.52, "lon": 13.405, "utcOffset": 2 },
    { "label": "makkah", "lat": 21.4225, "lon": 39.8262, "utcOffset": 3 }
  ]
}`,
    response: {
      fields: [
        { name: "date / method", type: "string", notes: "Echoed back." },
        { name: "results[].label", type: "string | null", notes: "The label you sent for that location." },
        { name: "results[].times", type: "object", notes: "Same shape as the /v1/prayer-times response." },
      ],
      sample: `{
  "date": "2026-09-14",
  "method": "MWL",
  "results": [
    { "label": "berlin", "times": { "date": "2026-09-14", "fajr": "04:38", "dhuhr": "13:02", "…": "…" } },
    { "label": "makkah", "times": { "date": "2026-09-14", "…": "…" } }
  ]
}`,
    },
  },
  {
    id: "prayer-times-ics",
    method: "GET",
    path: "/v1/prayer-times.ics",
    title: "Calendar feed (iCalendar)",
    summary: "Prayer times as a subscribable calendar.",
    description:
      "An iCalendar feed (text/calendar) that Apple Calendar, Google Calendar and Outlook can subscribe to by URL, so prayer times show up in a calendar people already use. One short event per prayer, optionally sunrise, for days days from from (default: today, 30 days, at most 62). Event times are written in UTC and are therefore right on every device. Calendar apps refresh the feed on their own; because the window starts today, it keeps rolling forward. With an explicit from the feed is cached forever, otherwise for an hour.",
    auth: "optional",
    params: [
      { name: "lat", type: "number", required: true, example: "52.52", notes: "Latitude in decimal degrees." },
      { name: "lon", type: "number", required: true, example: "13.405", notes: "Longitude in decimal degrees." },
      { name: "from", type: "date", required: false, default: "today", example: "2026-09-14", notes: "First day, ISO 8601." },
      { name: "days", type: "number", required: false, default: "30", example: "30", notes: "Number of days, 1 to 62." },
      { name: "method", type: "enum", required: false, default: "MWL", example: "MWL", notes: "Calculation method. See /v1/methods.", values: ["MWL", "ISNA", "EGYPT", "MAKKAH", "KARACHI", "TEHRAN", "JAFARI", "FRANCE", "RUSSIA", "MALAYSIA", "SINGAPORE"] },
      { name: "utcOffset", type: "number", required: false, default: "0", example: "2", notes: "Hours offset of the location, −12 to 14." },
      { name: "lang", type: "enum", required: false, default: "en", example: "en", notes: "Language of the event names.", values: ["en", "de", "ar"] },
      { name: "sunrise", type: "string", required: false, default: "false", example: "false", notes: "true adds a sunrise event." },
    ],
    response: {
      fields: [
        { name: "(body)", type: "text/calendar", notes: "A VCALENDAR with one VEVENT per prayer: SUMMARY is the prayer name, DTSTART in UTC, ten minutes long, marked as free time." },
      ],
      sample: `BEGIN:VCALENDAR
VERSION:2.0
PRODID:-//Athar//Prayer times//EN
X-WR-CALNAME:Prayer times
REFRESH-INTERVAL;VALUE=DURATION:PT12H
BEGIN:VEVENT
UID:fajr-2026-09-14-52.52,13.405-MWL@openathar.org
DTSTART:20260914T023800Z
DTEND:20260914T024800Z
SUMMARY:Fajr
TRANSP:TRANSPARENT
END:VEVENT
…
END:VCALENDAR`,
    },
  },
  {
    id: "ramadan",
    method: "GET",
    path: "/v1/ramadan",
    title: "Ramadan timetable",
    summary: "Suhur end and iftar for every day of one Ramadan.",
    description:
      "Every day of one Ramadan with the end of suhur (Fajr), iftar (Maghrib) and Isha as local HH:mm strings — exactly what /v1/prayer-times returns for each of those days, so a fasting calendar costs one request. The month is the Umm al-Qura month 9; adjust shifts it by one day either way where the local moon sighting differs — start, Eid and every date move together, the length stays. Without year it is the Ramadan running today (in the location's local date) or, if none is, the next one; on Eid day that is already next year's. Where Fajr, Maghrib or Isha does not occur (polar day or night) the field is null. With year the response is cached forever, otherwise for an hour.",
    auth: "optional",
    params: [
      { name: "lat", type: "number", required: true, example: "52.52", notes: "Latitude in decimal degrees, −90 to 90." },
      { name: "lon", type: "number", required: true, example: "13.405", notes: "Longitude in decimal degrees, −180 to 180." },
      { name: "method", type: "enum", required: false, default: "MWL", example: "MWL", notes: "Calculation method. See /v1/methods.", values: ["MWL", "ISNA", "EGYPT", "MAKKAH", "KARACHI", "TEHRAN", "JAFARI", "FRANCE", "RUSSIA", "MALAYSIA", "SINGAPORE"] },
      { name: "utcOffset", type: "number", required: false, default: "0", example: "1", notes: "Hours offset applied to render local times, −12 to 14." },
      { name: "year", type: "number", required: false, default: "current or next", example: "1448", notes: "Hijri year, 1300 to 1600." },
      { name: "adjust", type: "enum", required: false, default: "0", example: "0", notes: "Shift the calculated month by a day for a local moon sighting.", values: ["-1", "0", "1"] },
    ],
    response: {
      fields: [
        { name: "hijriYear", type: "number", notes: "Hijri year of this Ramadan." },
        { name: "method / lat / lon / utcOffset / adjust", type: "string | number", notes: "The inputs actually used, echoed back." },
        { name: "start", type: "string", notes: "Gregorian date of 1 Ramadan, after adjust." },
        { name: "eidAlFitr", type: "string", notes: "Gregorian date of Eid al-Fitr (1 Shawwal), after adjust." },
        { name: "days[].day / date / weekday", type: "number | string", notes: "Day of Ramadan, Gregorian date, English weekday (upper case)." },
        { name: "days[].suhurEnds / iftar / isha", type: "string | null", notes: "HH:mm local time of Fajr, Maghrib and Isha; null where the event does not occur." },
      ],
      sample: `{
  "hijriYear": 1448,
  "method": "MWL",
  "lat": 52.52,
  "lon": 13.405,
  "utcOffset": 1.0,
  "adjust": 0,
  "start": "2027-02-08",
  "eidAlFitr": "2027-03-09",
  "days": [
    { "day": 1, "date": "2027-02-08", "weekday": "MONDAY", "suhurEnds": "05:40", "iftar": "17:06", "isha": "18:55" },
    { "day": 2, "date": "2027-02-09", "weekday": "TUESDAY", "suhurEnds": "05:39", "iftar": "17:08", "isha": "18:57" },
    "…"
  ]
}`,
    },
  },
  {
    id: "ramadan-ics",
    method: "GET",
    path: "/v1/ramadan.ics",
    title: "Ramadan calendar feed",
    summary: "Suhur and iftar as a subscribable calendar.",
    description:
      "An iCalendar feed (text/calendar) with two short events for every day of one Ramadan: the end of suhur (Fajr) and iftar (Maghrib). Apple Calendar, Google Calendar and Outlook subscribe to it by URL. Event times are in UTC, so no utcOffset is needed. year and adjust work as on /v1/ramadan; without year it is the current or next Ramadan by today's UTC date. A day without Fajr or Maghrib (polar day or night) has no event for it. With year the feed is cached forever, otherwise for an hour.",
    auth: "optional",
    params: [
      { name: "lat", type: "number", required: true, example: "52.52", notes: "Latitude in decimal degrees." },
      { name: "lon", type: "number", required: true, example: "13.405", notes: "Longitude in decimal degrees." },
      { name: "method", type: "enum", required: false, default: "MWL", example: "MWL", notes: "Calculation method. See /v1/methods.", values: ["MWL", "ISNA", "EGYPT", "MAKKAH", "KARACHI", "TEHRAN", "JAFARI", "FRANCE", "RUSSIA", "MALAYSIA", "SINGAPORE"] },
      { name: "year", type: "number", required: false, default: "current or next", example: "1448", notes: "Hijri year, 1300 to 1600." },
      { name: "adjust", type: "enum", required: false, default: "0", example: "0", notes: "Shift the calculated month by a day for a local moon sighting.", values: ["-1", "0", "1"] },
      { name: "lang", type: "enum", required: false, default: "en", example: "en", notes: "Language of the event names.", values: ["en", "de", "ar"] },
    ],
    response: {
      fields: [
        { name: "(body)", type: "text/calendar", notes: "A VCALENDAR named \"Ramadan <year>\" with two VEVENTs per day, \"Suhur ends\" and \"Iftar\" plus the day of Ramadan, DTSTART in UTC, ten minutes long, marked as free time." },
      ],
      sample: `BEGIN:VCALENDAR
VERSION:2.0
PRODID:-//Athar//Ramadan//EN
X-WR-CALNAME:Ramadan 1448
REFRESH-INTERVAL;VALUE=DURATION:PT12H
BEGIN:VEVENT
UID:suhur-2027-02-08-52.52,13.405-MWL-0@openathar.org
DTSTART:20270208T044000Z
DTEND:20270208T045000Z
SUMMARY:Suhur ends · Ramadan 1
TRANSP:TRANSPARENT
END:VEVENT
BEGIN:VEVENT
UID:iftar-2027-02-08-52.52,13.405-MWL-0@openathar.org
DTSTART:20270208T160600Z
DTEND:20270208T161600Z
SUMMARY:Iftar · Ramadan 1
TRANSP:TRANSPARENT
END:VEVENT
…
END:VCALENDAR`,
    },
  },
  {
    id: "moon",
    method: "GET",
    path: "/v1/moon",
    title: "Moon phase",
    summary: "Phase, illumination, age and the next new and full moon.",
    description:
      "The moon at an instant (default: now): phase name, illuminated fraction, age in days, and the next new and full moon as UTC instants. It is calculated from the true times of new and full moon (Meeus), accurate to a couple of minutes — the same astronomy that drives the visuals on openathar.org. It is astronomy, not a moon sighting: a Hijri month begins with the observed crescent, not with the conjunction. With at the answer is cached forever, without it not at all.",
    auth: "optional",
    params: [
      { name: "at", type: "string", required: false, default: "now", example: "2026-09-14T15:30:00Z", notes: "ISO 8601 instant." },
    ],
    response: {
      fields: [
        { name: "phase", type: "string", notes: "new, waxing-crescent, first-quarter, waxing-gibbous, full, waning-gibbous, last-quarter or waning-crescent." },
        { name: "illumination", type: "number", notes: "Illuminated fraction of the disc, 0 to 1." },
        { name: "ageDays", type: "number", notes: "Days since the last new moon." },
        { name: "phaseAngleDegrees", type: "number", notes: "0 = new, 180 = full, along the lunation." },
        { name: "previousNewMoon / nextNewMoon / nextFullMoon", type: "string", notes: "UTC instants." },
      ],
      sample: `{
  "at": "2026-09-14T15:30:00Z",
  "phase": "waxing-crescent",
  "illumination": 0.1326,
  "ageDays": 3.5,
  "phaseAngleDegrees": 42.7,
  "previousNewMoon": "2026-09-11T03:26:58Z",
  "nextNewMoon": "2026-10-10T15:49:58Z",
  "nextFullMoon": "2026-09-26T16:48:56Z"
}`,
    },
  },
  {
    id: "events",
    method: "GET",
    path: "/v1/events",
    title: "Islamic observances",
    summary: "Upcoming Ramadan, Eids, Ashura and more, with countdowns.",
    description:
      "The next observances from a date, in order, each with its Hijri date, Gregorian date and the days until it: Islamic New Year, Ashura, Mawlid, start of Ramadan, Laylat al-Qadr, Eid al-Fitr and Eid al-Adha. These are calendar facts from the Umm al-Qura calendar; a local moon sighting may differ by a day, and two entries are worded neutrally on purpose — Mawlid is a date, not a call to observe it, and the night of Laylat al-Qadr is stated as unknown. With from the answer is cached forever, otherwise for an hour.",
    auth: "optional",
    params: [
      { name: "from", type: "date", required: false, default: "today", example: "2026-09-14", notes: "Count days from here, ISO 8601." },
      { name: "count", type: "number", required: false, default: "5", example: "3", notes: "How many observances, 1 to 20." },
      { name: "locale", type: "enum", required: false, default: "en", example: "en", notes: "Language of names and notes.", values: ["en", "ar", "de"] },
    ],
    response: {
      fields: [
        { name: "events[].key", type: "string", notes: "Stable identifier, e.g. ramadan-start." },
        { name: "events[].name / note", type: "string", notes: "Localized name and a one-line note." },
        { name: "events[].hijriDay / hijriMonth / hijriYear", type: "number", notes: "The Hijri date." },
        { name: "events[].gregorianDate", type: "string", notes: "The Gregorian date." },
        { name: "events[].daysUntil", type: "number", notes: "Days from from; 0 on the day itself." },
      ],
      sample: `{
  "from": "2026-09-14",
  "locale": "en",
  "events": [
    {
      "key": "ramadan-start",
      "name": "Start of Ramadan",
      "note": "Subject to moon sighting; the calculated date may shift by a day.",
      "hijriDay": 1, "hijriMonth": 9, "hijriYear": 1448,
      "gregorianDate": "2027-02-08",
      "daysUntil": 147
    }
  ]
}`,
    },
  },
  {
    id: "calendar-hijri",
    method: "GET",
    path: "/v1/calendar/hijri",
    title: "Hijri month grid",
    summary: "One Hijri month, day by day with Gregorian dates.",
    description:
      "A whole Umm al-Qura month with the Gregorian date and weekday of every day — enough to draw a Hijri calendar without shipping any conversion logic. Years 1300 to 1600 AH are supported (the span of the table); anything else returns 400. Cached forever.",
    auth: "optional",
    params: [
      { name: "year", type: "number", required: true, example: "1448", notes: "Hijri year, 1300 to 1600." },
      { name: "month", type: "number", required: true, example: "4", notes: "Hijri month, 1 to 12." },
      { name: "locale", type: "enum", required: false, default: "en", example: "en", notes: "Language of the month name.", values: ["en", "ar", "de"] },
    ],
    response: {
      fields: [
        { name: "year / month / monthName", type: "number | string", notes: "The month, with its localized name." },
        { name: "length", type: "number", notes: "29 or 30." },
        { name: "days[]", type: "object[]", notes: "day, gregorianDate and weekday (English, upper case) for every day." },
      ],
      sample: `{
  "year": 1448,
  "month": 4,
  "monthName": "Rabi' al-thani",
  "length": 30,
  "days": [
    { "day": 1, "gregorianDate": "2026-09-12", "weekday": "SATURDAY" },
    { "day": 2, "gregorianDate": "2026-09-13", "weekday": "SUNDAY" },
    { "day": 3, "gregorianDate": "2026-09-14", "weekday": "MONDAY" },
    "…"
  ]
}`,
    },
  },
  {
    id: "calendar-gregorian",
    method: "GET",
    path: "/v1/calendar/gregorian",
    title: "Hijri to Gregorian",
    summary: "The reverse conversion.",
    description:
      "Converts a Hijri (Umm al-Qura) date to its Gregorian date — the counterpart of /v1/hijri. The response has the same shape. A day that does not exist in that month (the 30th of a 29-day month) returns 400. Cached forever.",
    auth: "optional",
    params: [
      { name: "year", type: "number", required: true, example: "1448", notes: "Hijri year, 1300 to 1600." },
      { name: "month", type: "number", required: true, example: "4", notes: "1 to 12." },
      { name: "day", type: "number", required: true, example: "3", notes: "1 to 30." },
      { name: "locale", type: "enum", required: false, default: "en", example: "en", notes: "Language of monthName.", values: ["en", "ar", "de"] },
    ],
    response: {
      fields: [
        { name: "gregorianDate", type: "string", notes: "The Gregorian date." },
        { name: "day / month / year / monthName", type: "number | string", notes: "The Hijri date that was converted." },
      ],
      sample: `{
  "gregorianDate": "2026-09-14",
  "day": 3,
  "month": 4,
  "year": 1448,
  "monthName": "Rabi' al-thani"
}`,
    },
  },
  {
    id: "places",
    method: "GET",
    path: "/v1/places",
    title: "City lookup",
    summary: "City name to coordinates, time zone and UTC offset.",
    description:
      "Most integrations start from a city name, not from coordinates. This resolves a name — Latin or Arabic script, accents ignored — to the latitude, longitude, IANA time zone and the UTC offset on a date, daylight saving included, which are exactly the inputs the prayer-time endpoints need. It covers cities above 15,000 people and runs on a bundled dataset, so no query is ever sent to a third-party geocoder. Best match first: exact name, then prefix, then contained; larger cities first within a tier. Data: GeoNames, CC BY 4.0 — the response names it as source. Cached for a day.",
    auth: "optional",
    params: [
      { name: "q", type: "string", required: true, example: "berlin", notes: "City name, at least 2 characters." },
      { name: "limit", type: "number", required: false, default: "10", example: "5", notes: "Maximum results, 1 to 25." },
      { name: "date", type: "date", required: false, default: "today", example: "2026-09-14", notes: "Date for the UTC offset (daylight saving)." },
    ],
    response: {
      fields: [
        { name: "source", type: "string", notes: "Attribution required by the data licence." },
        { name: "places[].name / country", type: "string", notes: "City and ISO country code." },
        { name: "places[].latitude / longitude", type: "number", notes: "Coordinates." },
        { name: "places[].timezone", type: "string", notes: "IANA time zone." },
        { name: "places[].utcOffsetHours", type: "number", notes: "Offset on the requested date — pass it as utcOffset." },
        { name: "places[].population", type: "number", notes: "Inhabitants, used for ranking." },
      ],
      sample: `{
  "query": "berlin",
  "source": "GeoNames (CC BY 4.0), https://www.geonames.org/",
  "places": [
    {
      "name": "Berlin",
      "country": "DE",
      "latitude": 52.52437,
      "longitude": 13.41053,
      "timezone": "Europe/Berlin",
      "utcOffsetHours": 2.0,
      "population": 3426354
    }
  ]
}`,
    },
  },
  {
    id: "qibla",
    method: "GET",
    path: "/v1/qibla",
    title: "Qibla",
    summary: "Great-circle bearing to the Kaaba, clockwise from true north.",
    description:
      "Returns the direction of prayer for a location as a bearing in degrees from true north. It is a great-circle bearing, not a flat-map heading — compass apps should correct for magnetic declination themselves before drawing an arrow.",
    auth: "optional",
    params: [
      { name: "lat", type: "number", required: true, example: "52.52", notes: "Latitude in decimal degrees, −90 to 90." },
      { name: "lon", type: "number", required: true, example: "13.405", notes: "Longitude in decimal degrees, −180 to 180." },
    ],
    response: {
      fields: [
        { name: "latitude / longitude", type: "number", notes: "Coordinates echoed back." },
        { name: "bearingDegrees", type: "number", notes: "0 = true north, 90 = east. Range 0–360, full precision — round for display." },
      ],
      sample: `{
  "latitude": 52.52,
  "longitude": 13.405,
  "bearingDegrees": 136.6848865372571
}`,
    },
  },
  {
    id: "hijri",
    method: "GET",
    path: "/v1/hijri",
    title: "Hijri date",
    summary: "Gregorian → Hijri (Umm al-Qura) conversion with month names.",
    description:
      "Converts a Gregorian date into the Umm al-Qura calendar — the precomputed astronomical table Saudi Arabia uses as its civil calendar. A local moon sighting may legitimately differ by a day, so treat the result as the civil reference rather than a religious ruling. Supported range is the span of that table: 1882-11-12 to 2174-11-25 (1300–1600 AH); dates outside it return 400. With an explicit date the response is cached forever; without one it means “today” and is cached for five minutes only.",
    auth: "optional",
    params: [
      { name: "date", type: "date", required: false, default: "today", example: "2026-09-14", notes: "Gregorian date to convert, 1882-11-12 to 2174-11-25. Defaults to today (UTC)." },
      { name: "locale", type: "enum", required: false, default: "en", example: "en", notes: "Language of monthName. de uses the same transliteration as en.", values: ["en", "ar", "de"] },
    ],
    response: {
      fields: [
        { name: "gregorianDate", type: "string", notes: "The date that was converted." },
        { name: "day / month / year", type: "number", notes: "Hijri components. Month is 1–12." },
        { name: "monthName", type: "string", notes: "Localized month name, per locale." },
      ],
      sample: `{
  "gregorianDate": "2026-09-14",
  "day": 3,
  "month": 4,
  "year": 1448,
  "monthName": "Rabi' al-thani"
}`,
    },
  },
  {
    id: "quran-surahs",
    method: "GET",
    path: "/v1/quran",
    title: "Qur'an: surahs",
    summary: "The 114 surahs with names, verse counts and revelation.",
    description:
      "All 114 surahs in mushaf order with their Arabic, transliterated and English names, Meccan or Medinan, the order of revelation and the number of verses. Data: Tanzil Quran Metadata (CC BY 3.0), credited in source. Cached for a day.",
    auth: "optional",
    params: [],
    response: {
      fields: [
        { name: "surahs[].number / name / transliteration / englishName", type: "number | string", notes: "Mushaf number, Arabic name, transliteration, English name." },
        { name: "surahs[].revelationType / revelationOrder", type: "string | number", notes: "Meccan or Medinan, and the position in the order of revelation." },
        { name: "surahs[].ayahs / rukus", type: "number", notes: "Number of verses and of rukus." },
        { name: "source", type: "object", notes: "name, credit, url, licence and copyright of the metadata." },
      ],
      sample: `{
  "surahs": [
    {
      "number": 1,
      "name": "${FATIHA_NAME}",
      "transliteration": "Al-Faatiha",
      "englishName": "The Opening",
      "revelationType": "Meccan",
      "revelationOrder": 5,
      "ayahs": 7,
      "rukus": 1
    },
    "…"
  ],
  "source": {
    "name": "Tanzil Quran Metadata (ver 1.0)",
    "credit": "Tanzil Project",
    "url": "https://tanzil.net/docs/quran_metadata",
    "licence": "Creative Commons Attribution 3.0",
    "copyright": "Copyright (C) 2008-2009 Tanzil.info"
  }
}`,
    },
  },
  {
    id: "quran-translations",
    method: "GET",
    path: "/v1/quran/translations",
    title: "Qur'an: translations",
    summary: "The translations you can request next to the Arabic.",
    description:
      "The editions that can be added to a surah or verse with translation=<key>: English (Saheeh International), German (Bubenheim & Elyas) and the Arabic tafsir al-Muyassar, all from QuranEnc.com. Each entry carries the credit, version and source URL that QuranEnc's terms require wherever the text is shown, and the terms themselves — they apply to your app as well. Cached for a day.",
    auth: "optional",
    params: [],
    response: {
      fields: [
        { name: "translations[].key", type: "string", notes: "Pass as translation." },
        { name: "translations[].language / type", type: "string", notes: "ISO 639-1 language; translation or tafsir." },
        { name: "translations[].title / credit", type: "string", notes: "Edition title and the publisher/translator to credit." },
        { name: "translations[].version / lastUpdate", type: "string", notes: "QuranEnc version and its date — show the version with the text." },
        { name: "translations[].source / url / terms", type: "string", notes: "QuranEnc.com, the edition page, and its republishing terms." },
      ],
      sample: `{
  "translations": [
    {
      "key": "english_saheeh",
      "language": "en",
      "type": "translation",
      "title": "English Translation - Noor International Center",
      "credit": "Saheeh International · Noor International Center",
      "version": "1.1.2",
      "lastUpdate": "2025-06-24",
      "source": "QuranEnc.com",
      "url": "https://quranenc.com/en/browse/english_saheeh",
      "terms": "Republished verbatim from QuranEnc.com. Its terms: no modification, addition or deletion of the content (footnotes included); …"
    },
    "…"
  ]
}`,
    },
  },
  {
    id: "quran-surah",
    method: "GET",
    path: "/v1/quran/{surah}",
    title: "Qur'an: a surah",
    summary: "Every verse of a surah, Arabic verbatim, with translations.",
    description:
      "Every verse of a surah: the Arabic text exactly as the Tanzil Project publishes it (Uthmani script, version 1.1) — its licence allows verbatim copies only, so nothing is normalised, and the basmala Tanzil places at the start of the first verse of every surah except 1 and 9 stays where it is. Each verse also has its juz, its page in the 604-page Medina Mushaf and a sajda mark on verses of prostration. translation adds QuranEnc.com editions, text and footnotes exactly as published. sources carries the credit, licence, version, URL and terms of everything in the response — show them where you show the text. A surah outside 1–114 or an unknown translation returns 400. Cached for a day.",
    auth: "optional",
    params: [
      { name: "surah", type: "number", required: true, example: "1", notes: "Path segment: surah number, 1 to 114." },
      { name: "translation", type: "string", required: false, default: "none", example: "english_saheeh", notes: "Edition key(s) from /v1/quran/translations, comma-separated or repeated. Without it: Arabic only." },
    ],
    response: {
      fields: [
        { name: "surah", type: "object", notes: "The surah's metadata, as in /v1/quran." },
        { name: "from / to", type: "number", notes: "First and last verse returned." },
        { name: "verses[].key / surah / ayah", type: "string | number", notes: "e.g. 1:1." },
        { name: "verses[].arabic", type: "string", notes: "Tanzil Uthmani text, verbatim." },
        { name: "verses[].juz / page", type: "number", notes: "Juz (1–30) and Medina Mushaf page (1–604)." },
        { name: "verses[].sajda", type: "string | null", notes: "recommended or obligatory on a verse of prostration, else null." },
        { name: "verses[].translations.<key>", type: "object", notes: "text (with footnote markers) and footnotes (null when none), as QuranEnc publishes them." },
        { name: "sources.arabic / metadata", type: "object", notes: "Tanzil credit, url, licence and the copyright notice that must stay with the text." },
        { name: "sources.translations[]", type: "object[]", notes: "Each requested edition with credit, version, source, url and terms." },
      ],
      sample: `{
  "surah": { "number": 1, "name": "${FATIHA_NAME}", "transliteration": "Al-Faatiha", "englishName": "The Opening", "revelationType": "Meccan", "revelationOrder": 5, "ayahs": 7, "rukus": 1 },
  "from": 1,
  "to": 7,
  "verses": [
    {
      "key": "1:1",
      "surah": 1,
      "ayah": 1,
      "arabic": "${FATIHA_1}",
      "juz": 1,
      "page": 1,
      "sajda": null,
      "translations": {
        "english_saheeh": {
          "text": "In the name of Allāh,[2] the Entirely Merciful, the Especially Merciful.[3]",
          "footnotes": "[2] Allāh is a proper name belonging only to the one Almighty God, …"
        }
      }
    },
    "…"
  ],
  "sources": {
    "arabic": {
      "name": "Tanzil Quran Text (Uthmani, Version 1.1)",
      "credit": "Tanzil Project",
      "url": "https://tanzil.net",
      "licence": "Creative Commons Attribution 3.0, verbatim copies only — changing the text is not allowed: https://tanzil.net/docs/text_license",
      "copyright": "# PLEASE DO NOT REMOVE OR CHANGE THIS COPYRIGHT BLOCK\\n…"
    },
    "metadata": { "name": "Tanzil Quran Metadata (ver 1.0)", "credit": "Tanzil Project", "…": "…" },
    "translations": [
      { "key": "english_saheeh", "credit": "Saheeh International · Noor International Center", "version": "1.1.2", "source": "QuranEnc.com", "url": "https://quranenc.com/en/browse/english_saheeh", "…": "…" }
    ]
  }
}`,
    },
  },
  {
    id: "quran-verses",
    method: "GET",
    path: "/v1/quran/{surah}/{ayah}",
    title: "Qur'an: verses",
    summary: "One verse or a range, with translations.",
    description:
      "The same as /v1/quran/{surah}, limited to one verse (255) or an inclusive range (1-7). A malformed verse or range returns 400; a verse past the end of the surah returns 404. The Arabic is verbatim — in the example, 112:1 starts with the basmala, as in Tanzil's text. Cached for a day.",
    auth: "optional",
    params: [
      { name: "surah", type: "number", required: true, example: "112", notes: "Path segment: surah number, 1 to 114." },
      { name: "ayah", type: "string", required: true, example: "1", notes: "Path segment: a verse number, or a range like 1-4." },
      { name: "translation", type: "string", required: false, default: "none", example: "english_saheeh", notes: "Edition key(s) from /v1/quran/translations, comma-separated or repeated." },
    ],
    response: {
      fields: [
        { name: "(same as a surah)", type: "object", notes: "surah, from, to, verses[] and sources, for the requested verses only." },
      ],
      sample: `{
  "surah": { "number": 112, "transliteration": "Al-Ikhlaas", "englishName": "Sincerity", "ayahs": 4, "…": "…" },
  "from": 1,
  "to": 1,
  "verses": [
    {
      "key": "112:1",
      "surah": 112,
      "ayah": 1,
      "arabic": "${IKHLAS_1}",
      "juz": 30,
      "page": 604,
      "sajda": null,
      "translations": {
        "english_saheeh": {
          "text": "Say, \\"He is Allāh, [who is] One,[2011]",
          "footnotes": "[2011] Alone, without another, indivisible with absolute and permanent unity and distinct from all else. The one and only true deity, unique in His essence, attributes and deeds."
        }
      }
    }
  ],
  "sources": { "arabic": { "credit": "Tanzil Project", "…": "…" }, "metadata": { "…": "…" }, "translations": [ { "key": "english_saheeh", "version": "1.1.2", "…": "…" } ] }
}`,
    },
  },
  {
    id: "api-keys",
    method: "POST",
    path: "/v1/api-keys",
    title: "Issue an API key",
    summary: "Create a key for the higher rate limit. No account needed.",
    description:
      "Issues an API key instantly — no sign-up, no email, no billing. The key is shown exactly once in the response; lose it and you simply issue another one. The optional label (max 64 characters, default “unlabeled”) is only there to tell your keys apart. A mistyped or unknown key in X-API-Key is never rejected — the request simply counts as anonymous.",
    auth: "none",
    params: [],
    body: `{
  "label": "my-prayer-widget"
}`,
    response: {
      fields: [
        { name: "apiKey", type: "string", notes: "Send as the X-API-Key header. Shown once." },
        { name: "label", type: "string", notes: "Your label, max 64 characters; “unlabeled” if omitted." },
        { name: "createdAt", type: "string", notes: "ISO 8601 timestamp." },
      ],
      sample: `{
  "apiKey": "ath_x7Kp2mQ9vLr4TnW8bYc3HdF6jZs1Ne5A",
  "label": "my-prayer-widget",
  "createdAt": "2026-09-14T09:12:03Z"
}`,
    },
  },
  {
    id: "api-key-usage",
    method: "GET",
    path: "/v1/api-keys/{apiKey}/usage",
    title: "Key usage",
    summary: "Request count for one key since it was issued.",
    description:
      "A usage snapshot for a single key. Counting is per key, not per user — Athar stores no identity to attach it to.",
    auth: "path",
    params: [
      { name: "apiKey", type: "string", required: true, example: "ath_YOUR_KEY", notes: "Path segment, not a query parameter or header." },
    ],
    response: {
      fields: [
        { name: "label", type: "string", notes: "Label given at creation." },
        { name: "createdAt", type: "string", notes: "When the key was issued." },
        { name: "requestCount", type: "number", notes: "Total requests made with this key." },
      ],
      sample: `{
  "label": "my-prayer-widget",
  "createdAt": "2026-09-14T09:12:03Z",
  "requestCount": 1423
}`,
    },
  },
];

/* ------------------------------------------------------------------ *
 * Errors & limits
 * ------------------------------------------------------------------ */

export const errorCodes: { status: string; meaning: string; fix: string }[] = [
  { status: "400", meaning: "Bad request", fix: "A required parameter is missing or does not parse, a value is out of range (latitude, longitude, utcOffset, a Hijri date outside 1882–2174, adjust other than −1/0/1, a surah outside 1–114), the method or Qur'an translation is unknown, the JSON body is malformed, or a key label exceeds 64 characters. The message says which." },
  { status: "404", meaning: "Not found", fix: "Unknown path — or, on the usage endpoint, a key that does not exist (\"unknown API key\"), or a Qur'an verse past the end of its surah." },
  { status: "405", meaning: "Method not allowed", fix: "Wrong HTTP method for the path. The Allow header lists the right one." },
  { status: "415", meaning: "Unsupported media type", fix: "POST bodies must be sent as Content-Type: application/json. A bare curl -d sends form data and lands here." },
  { status: "429", meaning: "Rate limited", fix: "You crossed the window limit. Wait for the seconds given in the Retry-After header, or send an API key for the higher ceiling. Watch X-RateLimit-Remaining on normal answers to see it coming." },
  { status: "500", meaning: "Server error", fix: "Something broke on the Athar side; the message is deliberately generic. Worth an issue on GitHub — include the full request URL." },
];

export const rateLimits = [
  { tier: "Anonymous", key: "by IP address", limit: "60 requests / minute", tone: "muted" as const },
  { tier: "With X-API-Key", key: "by key", limit: "600 requests / minute", tone: "gold" as const },
];

/* ------------------------------------------------------------------ *
 * Roadmap — endpoints under consideration
 *
 * Kept in the docs on purpose: the honest state of a young API is more
 * useful to a developer deciding to build on it than a polished page that
 * hides the gaps. Status distinguishes what is already computable from the
 * existing core from what needs new data.
 * ------------------------------------------------------------------ */

export type Proposal = {
  method: string;
  path: string;
  title: string;
  why: string;
  status: "next" | "planned" | "exploring";
};

export const roadmap: Proposal[] = [
  {
    method: "GET",
    path: "/v1/adhkar",
    title: "Adhkar content",
    why: "The Qur'an text is live; morning and evening adhkar and du'as are the remaining content. They need the same care before they can be promised: Arabic cut from the classical hadith collections with their references, and meanings written and reviewed for Athar, since no free translation exists in every language.",
    status: "exploring",
  },
];

/* ------------------------------------------------------------------ *
 * Code sample generation
 * ------------------------------------------------------------------ */

export type Lang = "curl" | "javascript" | "python" | "swift" | "kotlin";

export const langLabels: Record<Lang, string> = {
  curl: "cURL",
  javascript: "JavaScript",
  python: "Python",
  swift: "Swift",
  kotlin: "Kotlin",
};

/** Example query string built from each parameter's documented example. */
function exampleQuery(e: Endpoint): string {
  const pairs = e.params
    .filter((p) => !e.path.includes(`{${p.name}}`))
    .filter((p) => p.required || p.default === undefined || p.example !== p.default)
    .map((p) => `${p.name}=${encodeURIComponent(p.example)}`);
  return pairs.join("&");
}

function examplePath(e: Endpoint): string {
  return e.path.replace(/\{(\w+)\}/g, (_, name: string) => {
    const p = e.params.find((x) => x.name === name);
    return p ? p.example : `{${name}}`;
  });
}

/** Fully-qualified example URL for an endpoint, used by every sample. */
export function exampleUrl(e: Endpoint): string {
  const q = exampleQuery(e);
  return `${API_BASE}${examplePath(e)}${q ? `?${q}` : ""}`;
}

/**
 * Renders a runnable snippet per language. Samples are generated rather
 * than written by hand so they cannot contradict the parameter table
 * directly above them.
 */
export function codeSample(e: Endpoint, lang: Lang): string {
  const url = exampleUrl(e);
  const isPost = e.method === "POST";
  const bodyJson = (e.body ?? "{}").trim();
  const bodyOneLine = bodyJson.replace(/\n\s*/g, " ");

  switch (lang) {
    case "curl":
      if (isPost) {
        return `curl -X POST "${url}" \\\n  -H "Content-Type: application/json" \\\n  -d '${(e.body ?? "{}").replace(/\n\s*/g, " ")}'`;
      }
      return `curl "${url}"`;

    case "javascript":
      if (isPost) {
        return `const res = await fetch("${url}", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(${bodyJson.replace(/\n/g, "\n  ")}),
});
const data = await res.json();`;
      }
      return `const res = await fetch("${url}");
const data = await res.json();`;

    case "python":
      if (isPost) {
        return `import requests

res = requests.post(
    "${url}",
    json=${bodyJson.replace(/\n/g, "\n    ")},
)
data = res.json()`;
      }
      return `import requests

res = requests.get("${url}")
data = res.json()`;

    case "swift":
      if (isPost) {
        return `var request = URLRequest(url: URL(string: "${url}")!)
request.httpMethod = "POST"
request.setValue("application/json", forHTTPHeaderField: "Content-Type")
request.httpBody = Data(#"""
${bodyJson}
"""#.utf8)
let (data, _) = try await URLSession.shared.data(for: request)
let json = try JSONSerialization.jsonObject(with: data)`;
      }
      return `let url = URL(string: "${url}")!
let (data, _) = try await URLSession.shared.data(from: url)
let json = try JSONSerialization.jsonObject(with: data)`;

    case "kotlin":
      if (isPost) {
        return `import okhttp3.MediaType.Companion.toMediaType
import okhttp3.RequestBody.Companion.toRequestBody

val body = """${bodyOneLine}"""
    .toRequestBody("application/json".toMediaType())
val request = Request.Builder()
    .url("${url}")
    .post(body)
    .build()
OkHttpClient().newCall(request).execute().use { response ->
    val json = response.body?.string()
}`;
      }
      return `val client = OkHttpClient()
val request = Request.Builder()
    .url("${url}")
    .build()
client.newCall(request).execute().use { response ->
    val json = response.body?.string()
}`;
  }
}
