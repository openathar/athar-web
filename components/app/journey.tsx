import type { ReactNode } from "react";
import { isRtl, type Locale } from "~/lib/i18n";
import { APP_VERSION_SHOWN, appCopy, isLive, qiblaLine, versionLabel, type StopKey } from "~/lib/app-copy";
import { shotLocale } from "./stage/screens";
import { DayArc } from "./day-arc";
import { JourneyLive } from "./journey-live";
import { JourneyPhone } from "./phone";
import "./journey.css";

/** The letters of the app's compass, north first and clockwise (`mobile/src/lib/i18n.ts`). */
const WINDS: Record<Locale, readonly string[]> = { en: ["N", "E", "S", "W"], de: ["N", "O", "S", "W"], ar: ["ش", "ق", "ج", "غ"], pl: ["N", "E", "S", "W"], tr: ["K", "D", "G", "B"] };

/** "From version 1.4" at what the App Store does not have yet; gone once APP_VERSION_LIVE says so. */
export function Since({ locale, since, note }: { locale: Locale; since?: string; note?: string }) {
  if (isLive(since)) return null;
  return <p className="ap-since">{(note ?? appCopy[locale].from).replace("{v}", versionLabel(since ?? APP_VERSION_SHOWN, locale))}</p>;
}

/** A stop as it looks without motion: the phone and what has come out of it, one picture (tools/stills.mjs). */
function Still({ locale, name, alt }: { locale: Locale; name: "hero" | Exclude<StopKey, "times">; alt: string }) {
  const base = `/app/stills/${name}-${shotLocale(locale)}`;
  return (
    <figure className={`ap-still is-${name}`}>
      <picture>
        <source type="image/avif" srcSet={`${base}.avif`} />
        <img src={`${base}.webp`} alt={alt} width={1200} height={1200} loading={name === "hero" ? "eager" : "lazy"} decoding="sync" />
      </picture>
    </figure>
  );
}

/**
 * The journey through the app: one phone, one day and one night (stage/engine.ts). `hero` is the page's head, it
 * stands over the first stop. The text of every stop is ordinary page content; the stage behind it is decoration.
 */
export function Journey({ locale, hero }: { locale: Locale; hero: ReactNode }) {
  const c = appCopy[locale];
  const Text = ({ k, children }: { k: StopKey; children?: ReactNode }) => (
    <div className="ap-text" data-text>
      <h2 className="title-l">{c.stops[k].title}</h2>
      <p>{c.stops[k].body}</p>
      {children}
      <Since locale={locale} since={c.stops[k].since} note={c.stops[k].sinceNote} />
    </div>
  );

  return (
    <div className="ap-journey" data-journey>
      <div className="ap-stage" data-stage aria-hidden dir="ltr">
        <svg className="ap-drawing" data-day />
        <JourneyPhone locale={locale} />
        <canvas className="ap-drawing" data-light />
        <svg className="ap-drawing" data-over lang={locale} />
      </div>
      <div className="ap-stops">
        <section className="ap-stop is-hero" data-stop="hero">
          <div className="lp-wrap">
            <div data-text className="ap-hero-text">{hero}</div>
            <Still locale={locale} name="hero" alt={c.shots.moon} />
          </div>
        </section>
        <section className="ap-stop is-times" data-stop="times">
          <div className="lp-wrap">
            <Text k="times" />
            <DayArc locale={locale} label={c.sunAria} />
          </div>
        </section>
        <section className="ap-stop is-dua" data-stop="dua">
          <div className="lp-wrap">
            <Text k="dua" />
            <Still locale={locale} name="dua" alt={c.shots.dua} />
          </div>
        </section>
        <section className="ap-stop is-qibla" data-stop="qibla">
          <div className="lp-wrap">
            <Text k="qibla">
              <p className="ap-fact">{qiblaLine(locale)}</p>
            </Text>
            <Still locale={locale} name="qibla" alt={c.shots.qibla} />
          </div>
        </section>
        <section className="ap-stop is-tasbih" data-stop="tasbih">
          <div className="lp-wrap">
            <Text k="tasbih" />
            <Still locale={locale} name="tasbih" alt={c.shots.tasbih} />
          </div>
        </section>
      </div>
      <JourneyLive locale={locale} rtl={isRtl(locale)} winds={WINDS[locale]} />
    </div>
  );
}
