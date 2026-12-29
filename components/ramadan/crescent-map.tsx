"use client";

import { useEffect, useMemo, useRef, useState, type MouseEvent } from "react";
import { hijriToGregorian } from "@openathar/athan-core-ts";
import { gridSize, visibilityOf, type CrescentEvening, type GridSpec, type Visibility } from "~/lib/crescent";
import type { CrescentRequest, CrescentResponse } from "~/lib/crescent-worker";
import { hijriOf } from "~/lib/hijri-names";
import { dateTag, type Locale } from "~/lib/i18n";
import { toArabicDigits } from "~/lib/prayer-times";
import { fill, type RamadanCopy } from "~/lib/ramadan-copy";
import { cityName, nearestPlace, timezoneForCoords } from "~/lib/timezones";
import type { Place } from "~/components/ramadan/ramadan-tools";

/**
 * Hilal-Karte: vorhergesagte Sichtbarkeit der neuen Mondsichel am Abend des
 * 29. Scha'ban (Umm al-Qura) und am Abend danach — fuer jeden Ort zwischen
 * 60° S und 66° N (1°-Raster) im Web Worker (lib/crescent-worker.ts),
 * dazu das Ergebnis fuer die oben gewaehlte Stadt und fuer einen Klick auf
 * die Karte. Astronomie und Kriterien: lib/crescent.ts.
 *
 * Die Karte ist Himmel/Erde, kein Text: sie bleibt in RTL west-links (dir="ltr").
 */

const GRID: GridSpec = { latMax: 66, latMin: -60, step: 1 };
const { cols: COLS, rows: ROWS } = gridSize(GRID);
const LAT_SPAN = GRID.latMax - GRID.latMin;
/**
 * Drawn at 4× the 1° raster: both fields (margin, V) are interpolated
 * bilinearly per pixel and classified there, so zone edges are curves, not steps.
 */
const SCALE = 4;
const W = (COLS - 1) * SCALE + 1;
const H = (ROWS - 1) * SCALE + 1;
const DAY_MS = 86_400_000;

/** Map colours: one gold ramp (brighter = easier to see), dark veil where no crescent exists. */
const FILL: Record<Visibility, [number, number, number, number]> = {
  "naked-eye": [244, 208, 128, 170],
  "optics-maybe-naked": [212, 169, 95, 120],
  optics: [170, 130, 70, 80],
  "not-visible": [0, 0, 0, 0],
  impossible: [4, 6, 12, 110],
};
const LEGEND: Visibility[] = ["naked-eye", "optics-maybe-naked", "optics", "not-visible", "impossible"];

type Point = { lat: number; lon: number };

const pointKey = (date: string, p: Point) => `${date}|${p.lat.toFixed(3)}|${p.lon.toFixed(3)}`;

export function CrescentMap({
  locale,
  copy: c,
  hijriYear,
  place,
}: {
  locale: Locale;
  copy: RamadanCopy["crescent"];
  hijriYear: number;
  place: Place;
}) {
  const ar = locale === "ar";
  const num = (v: string | number) => (ar ? toArabicDigits(String(v).replace(".", "٫")) : locale === "en" ? String(v) : String(v).replace(".", ","));

  // Abend des 29. Scha'ban (Umm al-Qura) und der Abend danach.
  const evenings = useMemo(() => {
    const d29 = hijriToGregorian(hijriYear, 8, 29);
    if (!d29) return [];
    return [d29, new Date(d29.getTime() + DAY_MS)].map((d) => {
      const h = hijriOf(d, locale);
      return { iso: d.toISOString().slice(0, 10), date: d, hijri: `${num(h.day)} ${h.monthName}` };
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- num haengt nur an locale
  }, [hijriYear, locale]);

  const [evening, setEvening] = useState<string | null>(null);
  // Start auf dem Abend des 30. Scha'ban: am 29. ist der Hilal meist noch nirgends zu sehen.
  const date = evening ?? evenings.at(-1)?.iso ?? null;
  const [grids, setGrids] = useState<Record<string, { fields: Float32Array; conjunctionMs: number }>>({});
  const [points, setPoints] = useState<Record<string, CrescentEvening | null>>({});
  const [picked, setPicked] = useState<Point | null>(null);
  const worker = useRef<Worker | null>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const w = new Worker(new URL("../../lib/crescent-worker.ts", import.meta.url));
    w.onmessage = (e: MessageEvent<CrescentResponse>) => {
      const m = e.data;
      if (m.kind === "grid") setGrids((g) => ({ ...g, [m.date]: { fields: m.fields, conjunctionMs: m.conjunctionMs } }));
      else setPoints((p) => ({ ...p, [m.id]: m.result }));
    };
    worker.current = w;
    return () => {
      w.terminate();
      worker.current = null;
    };
  }, []);

  // Raster und Punkte nur anfragen, was noch fehlt (Ergebnisse bleiben je Abend im Speicher).
  // Laeuft nach dem Effekt oben (Reihenfolge der Effekte), der Worker steht also schon.
  useEffect(() => {
    const w = worker.current;
    if (!date || !w) return;
    const send = (m: CrescentRequest) => w.postMessage(m);
    if (!grids[date]) send({ kind: "grid", date, grid: GRID });
    for (const p of picked ? [place, picked] : [place]) {
      const id = pointKey(date, p);
      if (!(id in points)) send({ kind: "point", id, date, lat: p.lat, lon: p.lon });
    }
    // grids/points werden nur gelesen, um Doppelanfragen zu vermeiden
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [date, place, picked]);

  const grid = date ? grids[date] : undefined;

  useEffect(() => {
    const ctx = canvas.current?.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, W, H);
    if (grid) ctx.putImageData(renderFields(ctx.createImageData(W, H), grid.fields), 0, 0);
  }, [grid]);

  const fmtDay = useMemo(
    () => new Intl.DateTimeFormat(dateTag(locale), { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" }),
    [locale],
  );
  const fmtLong = useMemo(
    () => new Intl.DateTimeFormat(dateTag(locale), { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }),
    [locale],
  );
  const fmtUtcTime = useMemo(
    () => new Intl.DateTimeFormat(dateTag(locale), { hour: "2-digit", minute: "2-digit", hourCycle: "h23", timeZone: "UTC" }),
    [locale],
  );

  const pick = (e: MouseEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const fx = (e.clientX - r.x) / r.width;
    const fy = (e.clientY - r.y) / r.height;
    setPicked({ lat: Math.round((GRID.latMax - fy * LAT_SPAN) * 10) / 10, lon: Math.round((fx * 360 - 180) * 10) / 10 });
  };

  const current = evenings.find((e) => e.iso === date);
  const coords = (p: Point) =>
    `${num(Math.abs(p.lat).toFixed(1))}° ${p.lat >= 0 ? c.compass.n : c.compass.s}${ar ? "، " : ", "}${num(Math.abs(p.lon).toFixed(1))}° ${p.lon >= 0 ? c.compass.e : c.compass.w}`;
  const pickedNear = picked ? nearestPlace(picked.lat, picked.lon, 150) : null;

  if (!date || !current) return null;

  return (
    <section className="lp-wrap cv" aria-labelledby="cv-title">
      <p className="lp-eyebrow mono">{c.eyebrow}</p>
      <h2 className="title-l" id="cv-title">
        {c.title}
      </h2>
      <p className="lp-lead cv-lead">{c.lead}</p>

      <div className="cv-bar">
        <fieldset className="rmd-field">
          <legend className="rmd-label mono">{c.evening}</legend>
          <div className="rmd-seg">
            {evenings.map((e) => (
              <label key={e.iso}>
                <input type="radio" name="cv-evening" value={e.iso} checked={date === e.iso} onChange={() => setEvening(e.iso)} />
                <span suppressHydrationWarning>
                  {fmtDay.format(e.date)} · {e.hijri}
                </span>
              </label>
            ))}
          </div>
        </fieldset>
        <p className="cv-conj mono" aria-live="polite">
          {grid
            ? fill(c.conjunction, { date: fmtLong.format(new Date(grid.conjunctionMs)), time: num(fmtUtcTime.format(new Date(grid.conjunctionMs))) })
            : c.computing}
        </p>
      </div>

      <figure className="cv-figure">
        <div
          className="cv-map"
          dir="ltr"
          role="img"
          aria-label={fill(c.mapLabel, { date: fmtLong.format(current.date) })}
          aria-busy={!grid}
          onClick={pick}
        >
          <img src="/textures/2k_earth_daymap.jpg" alt="" width={2048} height={1024} decoding="async" className="cv-earth" />
          <canvas ref={canvas} width={W} height={H} className="cv-layer" />
          <Pin p={place} kind="place" />
          {picked && <Pin p={picked} kind="picked" />}
          {!grid && <span className="cv-busy mono">{c.computing}</span>}
        </div>
        <figcaption>
          <ul className="cv-legend">
            {LEGEND.map((v) => (
              <li key={v}>
                <span className={`cv-swatch cv-swatch--${v}`} aria-hidden />
                {c.legend[v]}
              </li>
            ))}
          </ul>
          <p className="cv-hint">
            {c.mapHint} <span className="cv-credit">{c.credit}</span>
          </p>
        </figcaption>
      </figure>

      <div className="cv-cards">
        <Result
          title={place.detail ? `${place.label}, ${place.detail}` : place.label}
          sub={coords(place)}
          result={points[pointKey(date, place)]}
          zone={place.zone}
          locale={locale}
          copy={c}
          num={num}
        />
        {picked && (
          <Result
            title={pickedNear ? `${c.pickedPlace} · ${cityName(pickedNear, locale)}` : c.pickedPlace}
            sub={coords(picked)}
            result={points[pointKey(date, picked)]}
            zone={timezoneForCoords(picked.lat, picked.lon) ?? "UTC"}
            locale={locale}
            copy={c}
            num={num}
          />
        )}
      </div>

      <ul className="rmd-notes">
        {c.notes.map((n) => (
          <li key={n}>{n}</li>
        ))}
      </ul>
    </section>
  );
}

/**
 * Bilinear interpolation of [margin, V] between the four surrounding grid
 * points, ignoring points without a value (NaN), then one colour per pixel.
 */
function renderFields(img: ImageData, f: Float32Array): ImageData {
  const corner = [0, 0, 0, 0];
  const weight = [0, 0, 0, 0];
  for (let py = 0; py < H; py++) {
    const r0 = Math.min(Math.floor(py / SCALE), ROWS - 2);
    const fy = py / SCALE - r0;
    for (let px = 0; px < W; px++) {
      const c0 = Math.min(Math.floor(px / SCALE), COLS - 2);
      const fx = px / SCALE - c0;
      corner[0] = r0 * COLS + c0;
      corner[1] = corner[0] + 1;
      corner[2] = corner[0] + COLS;
      corner[3] = corner[2] + 1;
      weight[0] = (1 - fx) * (1 - fy);
      weight[1] = fx * (1 - fy);
      weight[2] = (1 - fx) * fy;
      weight[3] = fx * fy;
      let m = 0, mw = 0, v = 0, vw = 0;
      for (let k = 0; k < 4; k++) {
        const mi = f[corner[k] * 2];
        const vi = f[corner[k] * 2 + 1];
        if (!Number.isNaN(mi)) {
          m += mi * weight[k];
          mw += weight[k];
        }
        if (!Number.isNaN(vi)) {
          v += vi * weight[k];
          vw += weight[k];
        }
      }
      if (mw === 0) continue;
      img.data.set(FILL[visibilityOf(m / mw, vw > 0 ? v / vw : Number.NEGATIVE_INFINITY)], (py * W + px) * 4);
    }
  }
  return img;
}

function Pin({ p, kind }: { p: Point; kind: "place" | "picked" }) {
  if (p.lat > GRID.latMax || p.lat < GRID.latMin) return null;
  return (
    <span
      className={`cv-pin cv-pin--${kind}`}
      style={{ insetInlineStart: `${((p.lon + 180) / 360) * 100}%`, insetBlockStart: `${((GRID.latMax - p.lat) / LAT_SPAN) * 100}%` }}
      aria-hidden
    />
  );
}

function Result({
  title,
  sub,
  result,
  zone,
  locale,
  copy: c,
  num,
}: {
  title: string;
  sub: string;
  /** undefined = wird noch berechnet, null = keine Sonnen-/Monduntergang an diesem Tag. */
  result: CrescentEvening | null | undefined;
  zone: string;
  locale: Locale;
  copy: RamadanCopy["crescent"];
  num: (v: string | number) => string;
}) {
  const time = useMemo(
    () => new Intl.DateTimeFormat(dateTag(locale), { hour: "2-digit", minute: "2-digit", hourCycle: "h23", timeZone: zone }),
    [locale, zone],
  );
  const t = (ms: number) => num(time.format(new Date(ms)));
  const hm = (minutes: number) => {
    const m = Math.round(minutes);
    const h = Math.floor(m / 60);
    return h > 0 ? `${num(h)} ${c.units.h} ${num(m % 60)} ${c.units.min}` : `${num(m)} ${c.units.min}`;
  };
  const deg = (v: number) => `${num(v.toFixed(1))}°`;
  const signed = (v: number, digits: number) => `${v >= 0 ? "+" : "−"}${num(Math.abs(v).toFixed(digits))}`;

  let verdict: string;
  let tone: Visibility | null = null;
  if (result === undefined) verdict = c.computing;
  else if (result === null) verdict = c.noSunset;
  else if (!result.best) {
    verdict = c.setsFirst;
    tone = "impossible";
  } else if (result.visibility === "impossible") {
    verdict = c.beforeConjunction;
    tone = "impossible";
  } else {
    verdict = c.legend[result.visibility];
    tone = result.visibility;
  }
  const b = result?.best;

  return (
    <article className="cv-card" aria-live="polite">
      <h3 className="cv-card-title">{title}</h3>
      <p className="cv-card-sub mono">{sub}</p>
      <p className="cv-verdict">
        {tone && <span className={`cv-swatch cv-swatch--${tone}`} aria-hidden />}
        {verdict}
      </p>
      {result && (
        <dl className="cv-facts">
          <div>
            <dt>{c.rows.sunset}</dt>
            <dd>{t(result.sunset)}</dd>
          </div>
          {result.moonset !== null && (
            <div>
              <dt>{c.rows.moonset}</dt>
              <dd>{t(result.moonset)}</dd>
            </div>
          )}
          {b && (
            <>
              <div>
                <dt>{c.rows.lag}</dt>
                <dd>{hm(b.lagMinutes)}</dd>
              </div>
              <div>
                <dt>{c.rows.best}</dt>
                <dd>{t(b.time)}</dd>
              </div>
            </>
          )}
          <div>
            <dt>{c.rows.age}</dt>
            <dd>{result.ageHours >= 0 ? hm(result.ageHours * 60) : "—"}</dd>
          </div>
          {b && (
            <>
              <div>
                <dt>{c.rows.altitude}</dt>
                <dd>{deg(b.moonAltitude)}</dd>
              </div>
              <div>
                <dt>{c.rows.elongation}</dt>
                <dd>{deg(b.arclTopo)}</dd>
              </div>
              <div>
                <dt>{c.rows.width}</dt>
                <dd>{num(b.width.toFixed(2))}′</dd>
              </div>
              {result.visibility !== "impossible" && (
                <>
                  <div>
                    <dt>{c.rows.odeh}</dt>
                    <dd>
                      <span dir="ltr">V = {signed(b.v, 2)}</span> · {b.odeh}
                    </dd>
                  </div>
                  <div>
                    <dt>{c.rows.yallop}</dt>
                    <dd>
                      <span dir="ltr">q = {signed(b.q, 3)}</span> · ({b.yallop}) {c.yallopClasses[b.yallop]}
                    </dd>
                  </div>
                </>
              )}
            </>
          )}
        </dl>
      )}
      <p className="cv-card-zone">{fill(c.timesIn, { zone })}</p>
    </article>
  );
}
