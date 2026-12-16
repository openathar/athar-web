"use client";

import { useEffect, useId, useMemo, useState } from "react";
import { API_BASE_URL } from "~/lib/api-config";
import { CITIES, ZONE_HINTS } from "~/lib/cities";
import type { Locale } from "~/lib/i18n";
import { toArabicDigits } from "~/lib/prayer-times";
import {
  METHOD_IDS,
  buildRamadanTable,
  defaultRamadanYear,
  isMethodId,
  ramadanIcsUrl,
  todayIsoInZone,
  webcalUrl,
  type Adjust,
  type MethodId,
} from "~/lib/ramadan";
import { fill, type RamadanCopy } from "~/lib/ramadan-copy";

/**
 * Imsakiyya: Ort waehlen (Staedtesuche ueber /v1/places oder — erst nach
 * ausdruecklichem Tippen — Browser-Standort), Methode, ±1 Tag Sichtung.
 * Gerechnet wird ganz im Browser (lib/ramadan). Nichts wird gespeichert;
 * ins Netz geht nur der getippte Suchtext.
 */

type Place = { label: string; detail?: string; lat: number; lon: number; zone: string };

type PlaceHit = { name: string; country: string; latitude: number; longitude: number; timezone: string };

type Search =
  | { state: "idle" }
  | { state: "searching" }
  | { state: "done"; hits: PlaceHit[] }
  | { state: "failed" };

const ADJUSTS: Adjust[] = [-1, 0, 1];

const dateTag = (l: Locale) => (l === "de" ? "de-DE" : l === "ar" ? "ar-JO" : "en-GB");

export function Imsakiyya({
  locale,
  copy: c,
  initialYear,
}: {
  locale: Locale;
  copy: RamadanCopy;
  /** Vom Server (UTC) — der Client rechnet mit dem Datum des gewaehlten Ortes nach. */
  initialYear: number;
}) {
  const ids = useId();
  const num = (v: string | number) => (locale === "ar" ? toArabicDigits(v) : String(v));

  const mecca = CITIES.mecca;
  const [place, setPlace] = useState<Place>({ label: mecca.name[locale], lat: mecca.lat, lon: mecca.lon, zone: mecca.zone });
  const [method, setMethod] = useState<MethodId>("MWL");
  const [adjust, setAdjust] = useState<Adjust>(0);
  const [today, setToday] = useState<string | null>(null);

  const [query, setQuery] = useState("");
  const [search, setSearch] = useState<Search>({ state: "idle" });
  const [locating, setLocating] = useState(false);
  const [denied, setDenied] = useState(false);

  // Startort ohne Standortabfrage: die Stadt, die zur Browser-Zeitzone passt.
  useEffect(() => {
    const zone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    const hint = ZONE_HINTS.find(([re]) => re.test(zone))?.[1];
    if (hint) {
      const city = CITIES[hint];
      setPlace({ label: city.name[locale], lat: city.lat, lon: city.lon, zone: city.zone });
    }
  }, [locale]);

  // "Heute" am gewaehlten Ort — erst im Browser, damit Server und Client gleich rendern.
  useEffect(() => {
    setToday(todayIsoInZone(place.zone));
  }, [place.zone]);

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

  const year = today ? defaultRamadanYear(today, adjust) : initialYear;
  const table = useMemo(
    () => buildRamadanTable({ hijriYear: year, adjust, lat: place.lat, lon: place.lon, method, timeZone: place.zone }),
    [year, adjust, place, method],
  );
  const icsUrl = ramadanIcsUrl({ base: API_BASE_URL, lat: place.lat, lon: place.lon, method, hijriYear: year, adjust, lang: locale });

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

      {/* ---------- Eckdaten ---------- */}
      <dl className="rmd-facts">
        <div>
          <dt>{c.facts.start}</dt>
          <dd>{fmtLong.format(table.start)}</dd>
        </div>
        <div>
          <dt>{c.facts.eid}</dt>
          <dd>{fmtLong.format(table.eidAlFitr)}</dd>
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
              <tr key={r.date} className={isToday ? "is-today" : undefined} aria-current={isToday ? "date" : undefined}>
                <th scope="row">{num(r.day)}</th>
                <td>
                  <time dateTime={r.date}>{fmtDay.format(new Date(`${r.date}T00:00:00Z`))}</time>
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
