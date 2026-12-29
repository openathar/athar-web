"use client";

import { useEffect, useId, useMemo, useState } from "react";
import { API_BASE_URL } from "~/lib/api-config";
import { dateTag, type Locale } from "~/lib/i18n";
import { toArabicDigits } from "~/lib/prayer-times";
import {
  METHOD_IDS,
  icsLang,
  isMethodId,
  ramadanIcsUrl,
  webcalUrl,
  type Adjust,
  type MethodId,
  type RamadanTable,
} from "~/lib/ramadan";
import { fill, type RamadanCopy } from "~/lib/ramadan-copy";
import type { Place } from "~/components/ramadan/ramadan-tools";

/**
 * Imsakiyya: Ort waehlen (Ort, Methode und Tabelle gehoeren ramadan-tools.tsx,
 * Lichterbogen und Hilal-Karte nutzen sie mit; Staedtesuche ueber /v1/places oder — erst nach
 * ausdruecklichem Tippen — Browser-Standort), Methode, ±1 Tag Sichtung.
 * Gerechnet wird ganz im Browser (lib/ramadan). Nichts wird gespeichert;
 * ins Netz geht nur der getippte Suchtext.
 */

type PlaceHit = { name: string; country: string; latitude: number; longitude: number; timezone: string };

type Search =
  | { state: "idle" }
  | { state: "searching" }
  | { state: "done"; hits: PlaceHit[] }
  | { state: "failed" };

const ADJUSTS: Adjust[] = [-1, 0, 1];

export function Imsakiyya({
  locale,
  copy: c,
  table,
  today,
  place,
  onPlace: setPlace,
  onMethod: setMethod,
  adjust,
  onAdjust: setAdjust,
}: {
  locale: Locale;
  copy: RamadanCopy;
  table: RamadanTable;
  /** "Heute" am gewaehlten Ort, erst nach dem Mount bekannt. */
  today: string | null;
  place: Place;
  onPlace: (p: Place) => void;
  onMethod: (m: MethodId) => void;
  adjust: Adjust;
  onAdjust: (a: Adjust) => void;
}) {
  const ids = useId();
  const num = (v: string | number) => (locale === "ar" ? toArabicDigits(v) : String(v));

  const [query, setQuery] = useState("");
  const [search, setSearch] = useState<Search>({ state: "idle" });
  const [locating, setLocating] = useState(false);
  const [denied, setDenied] = useState(false);

  // Staedtesuche, entprellt; eine neue Eingabe bricht die alte Anfrage ab.
  useEffect(() => {
    const q = query.trim();
    if (q.length < 2) {
      setSearch({ state: "idle" });
      return;
    }
    const ctrl = new AbortController();
    const timer = setTimeout(async () => {
      setSearch({ state: "searching" });
      try {
        const res = await fetch(`${API_BASE_URL}/v1/places?${new URLSearchParams({ q, limit: "6" })}`, {
          signal: ctrl.signal,
        });
        if (!res.ok) throw new Error(String(res.status));
        const body = (await res.json()) as { places: PlaceHit[] };
        setSearch({ state: "done", hits: body.places });
      } catch {
        if (!ctrl.signal.aborted) setSearch({ state: "failed" });
      }
    }, 250);
    return () => {
      clearTimeout(timer);
      ctrl.abort();
    };
  }, [query]);

  const { hijriYear: year, method } = table;
  const icsUrl = ramadanIcsUrl({ base: API_BASE_URL, lat: place.lat, lon: place.lon, method, hijriYear: year, adjust, lang: icsLang(locale) });

  const region = useMemo(() => new Intl.DisplayNames([dateTag(locale)], { type: "region" }), [locale]);
  const fmtDay = useMemo(
    () => new Intl.DateTimeFormat(dateTag(locale), { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" }),
    [locale],
  );
  const fmtLong = useMemo(
    () => new Intl.DateTimeFormat(dateTag(locale), { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }),
    [locale],
  );
  const yearLabel = `${num(year)} ${c.hijriSuffix}`;
  const time = (v: string | null) => (v ? num(v) : c.table.none);

  const locate = () => {
    if (!("geolocation" in navigator)) {
      setDenied(true);
      return;
    }
    setLocating(true);
    setDenied(false);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setPlace({
          label: c.place.myLocation,
          lat: pos.coords.latitude,
          lon: pos.coords.longitude,
          zone: Intl.DateTimeFormat().resolvedOptions().timeZone,
        });
        setLocating(false);
      },
      () => {
        setDenied(true);
        setLocating(false);
      },
      { timeout: 10000, maximumAge: 600_000 },
    );
  };

  const choose = (hit: PlaceHit) => {
    setPlace({ label: hit.name, detail: region.of(hit.country), lat: hit.latitude, lon: hit.longitude, zone: hit.timezone });
    setQuery("");
  };

  const placeName = place.detail ? `${place.label}, ${place.detail}` : place.label;

  return (
    <section className="lp-wrap rmd" aria-labelledby={`${ids}-caption`}>
      {/* ---------- Ort, Methode, Sichtung ---------- */}
      <div className="rmd-controls">
        <div className="rmd-field rmd-place">
          <label htmlFor={`${ids}-q`} className="rmd-label mono">
            {c.place.search}
          </label>
          <div className="rmd-search">
            <input
              id={`${ids}-q`}
              type="search"
              autoComplete="off"
              spellCheck={false}
              value={query}
              placeholder={c.place.placeholder}
              onChange={(e) => setQuery(e.target.value)}
              aria-describedby={`${ids}-privacy`}
              aria-controls={`${ids}-hits`}
            />
            <button type="button" className="rmd-locate mono" onClick={locate} aria-busy={locating}>
              <span aria-hidden>◎</span> {locating ? c.place.locating : c.place.useLocation}
            </button>
          </div>
          <div id={`${ids}-hits`} aria-live="polite">
            {search.state === "searching" && <p className="rmd-status">{c.place.searching}</p>}
            {search.state === "failed" && <p className="rmd-status">{c.place.failed}</p>}
            {search.state === "done" &&
              (search.hits.length === 0 ? (
                <p className="rmd-status">{c.place.none}</p>
              ) : (
                <>
                  <ul className="rmd-hits">
                    {search.hits.map((h) => (
                      <li key={`${h.name}-${h.latitude}-${h.longitude}`}>
                        <button type="button" onClick={() => choose(h)}>
                          <span>{h.name}</span>
                          <span className="rmd-hit-detail">{region.of(h.country)}</span>
                        </button>
                      </li>
                    ))}
                  </ul>
                  <p className="rmd-source">{c.place.source}</p>
                </>
              ))}
            {denied && <p className="rmd-status">{c.place.denied}</p>}
          </div>
          <p id={`${ids}-privacy`} className="rmd-hint">
            {c.place.privacy}
          </p>
        </div>

        <div className="rmd-field">
          <label htmlFor={`${ids}-method`} className="rmd-label mono">
            {c.method}
          </label>
          <select
            id={`${ids}-method`}
            className="rmd-select"
            value={method}
            onChange={(e) => isMethodId(e.target.value) && setMethod(e.target.value)}
          >
            {METHOD_IDS.map((m) => (
              <option key={m} value={m}>
                {c.methods[m]}
              </option>
            ))}
          </select>
        </div>

        <fieldset className="rmd-field rmd-adjust">
          <legend className="rmd-label mono">{c.sighting.label}</legend>
          <div className="rmd-seg">
            {ADJUSTS.map((a) => (
              <label key={a}>
                <input type="radio" name={`${ids}-adjust`} value={a} checked={adjust === a} onChange={() => setAdjust(a)} />
                <span>{a === -1 ? c.sighting.earlier : a === 1 ? c.sighting.later : c.sighting.calculated}</span>
              </label>
            ))}
          </div>
        </fieldset>
      </div>

      {/* ---------- Eckdaten (Datumstexte: die ICU von Server und Browser schreibt sie nicht immer gleich) ---------- */}
      <dl className="rmd-facts">
        <div>
          <dt>{c.facts.start}</dt>
          <dd suppressHydrationWarning>{fmtLong.format(table.start)}</dd>
        </div>
        <div>
          <dt>{c.facts.eid}</dt>
          <dd suppressHydrationWarning>{fmtLong.format(table.eidAlFitr)}</dd>
        </div>
        <div>
          <dt>{c.facts.days}</dt>
          <dd>{num(table.days)}</dd>
        </div>
      </dl>

      {/* ---------- Tabelle ---------- */}
      <table className="rmd-table">
        <caption id={`${ids}-caption`}>
          <span className="rmd-caption-title">{fill(c.table.caption, { year: yearLabel, place: placeName })}</span>
          <span className="rmd-caption-meta">{c.methods[method]}</span>
        </caption>
        <thead>
          <tr>
            <th scope="col">{c.table.day}</th>
            <th scope="col">{c.table.date}</th>
            <th scope="col">{c.table.suhur}</th>
            <th scope="col">{c.table.iftar}</th>
            <th scope="col">{c.table.isha}</th>
          </tr>
        </thead>
        <tbody>
          {table.rows.map((r) => {
            const isToday = r.date === today;
            return (
              <tr key={r.date} id={`day-${r.day}`} className={isToday ? "is-today" : undefined} aria-current={isToday ? "date" : undefined}>
                <th scope="row">{num(r.day)}</th>
                <td>
                  <time dateTime={r.date} suppressHydrationWarning>{fmtDay.format(new Date(`${r.date}T00:00:00Z`))}</time>
                  {isToday && <span className="rmd-today mono">{c.table.today}</span>}
                </td>
                <td className="rmd-time">{time(r.suhurEnds)}</td>
                <td className="rmd-time rmd-iftar">{time(r.iftar)}</td>
                <td className="rmd-time">{time(r.isha)}</td>
              </tr>
            );
          })}
        </tbody>
      </table>

      {/* ---------- Kalender, Drucken ---------- */}
      <div className="rmd-actions">
        <h2 className="rmd-label mono">{c.subscribe.title}</h2>
        <p className="lp-actions">
          <a href={webcalUrl(icsUrl)} className="lp-btn">
            {c.subscribe.button}
          </a>
          <a href={icsUrl} className="lp-link">
            {c.subscribe.file}
          </a>
          <button type="button" className="lp-link rmd-print" onClick={() => window.print()}>
            {c.print}
          </button>
        </p>
        <p className="rmd-hint">{c.subscribe.hint}</p>
      </div>

      <ul className="rmd-notes">
        {c.notes.map((n) => (
          <li key={n}>{n}</li>
        ))}
      </ul>
    </section>
  );
}
