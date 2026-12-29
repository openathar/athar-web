import type { Locale } from "~/lib/i18n";
import { appCopy, APP_STORE_URL, PLAY_LIVE, PLAY_STORE_URL } from "~/lib/app-copy";
import { shotLocale, type ShotKey } from "~/components/app/stage/screens";

/**
 * Bausteine der App-Werbung (App-Seite, Startseite). Server-Komponenten, kein Script.
 * Keine Apple-/Google-Badges: eigener Knopfstil, Store-Namen als Text, einfache eigene Glyphen.
 */

export type Shot = { key: ShotKey; base: string };

/**
 * Die Screenshots einer Sprache, echte Aufnahmen der App (components/app/tools/shots.mjs):
 * `public/app/screenshots/<locale>/<key>-<Breite>.avif` in 660 und 990 px, dazu ein WebP. Polnisch und Türkisch
 * zeigen die englischen Aufnahmen (`shotLocale`).
 */
export function screenshotsFor(l: Locale): Shot[] {
  return (["moon", "times", "dua", "qibla", "tasbih"] as const).map((key) => ({ key, base: `/app/screenshots/${shotLocale(l)}/${key}` }));
}

/** Pixelmaße für width/height am <img> (Seitenverhältnis 1320 × 2868). */
const SIZE = { width: 660, height: 1434 } as const;

/**
 * Ein Screenshot ohne Rahmen. `sizes`: wie breit er erscheint. `decoding="sync"`, weil WebKit ein asynchron
 * dekodiertes Bild oft erst beim nächsten Neuzeichnen malt: das Telefon bliebe leer.
 */
export function ShotImage({ shot, alt, sizes, priority = false }: { shot: Shot; alt: string; sizes: string; priority?: boolean }) {
  return (
    <picture>
      <source type="image/avif" srcSet={`${shot.base}-660.avif 660w, ${shot.base}-990.avif 990w`} sizes={sizes} />
      <img
        src={`${shot.base}-660.webp`}
        alt={alt}
        {...SIZE}
        loading={priority ? "eager" : "lazy"}
        fetchPriority={priority ? "high" : undefined}
        decoding="sync"
      />
    </picture>
  );
}

/** Ein Screenshot im schlichten Telefonrahmen (nur Linien, kein Glas). */
export function Phone({ shot, alt, className = "" }: { shot: Shot; alt: string; className?: string }) {
  return (
    <div className={`lp-phone ${className}`}>
      <ShotImage shot={shot} alt={alt} sizes="(max-width: 760px) 60vw, 240px" />
    </div>
  );
}

/** Telefon-Umriss — eine neutrale Glyphe, kein Markenlogo. */
const PhoneGlyph = () => (
  <svg aria-hidden viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.6">
    <rect x="6.5" y="2.5" width="11" height="19" rx="2.6" />
    <path d="M10.5 18.5h3" strokeLinecap="round" />
  </svg>
);

/** Abspiel-Dreieck — eine neutrale Glyphe, kein Markenlogo. */
const PlayGlyph = () => (
  <svg aria-hidden viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round">
    <path d="M7 4.5v15l12-7.5z" />
  </svg>
);

/**
 * App Store als Knopf; Google Play als Knopf, sobald PLAY_LIVE — bis dahin ein
 * nicht klickbares "demnächst" im selben Umriss (kein toter Link).
 */
export function StoreButtons({ locale }: { locale: Locale }) {
  const c = appCopy[locale];
  return (
    <div className="lp-stores">
      <a href={APP_STORE_URL} className="lp-store lp-store-main" rel="noopener" aria-label={c.ctaAria}>
        <PhoneGlyph />
        <span className="lp-store-text">
          <small>{c.storeKicker}</small>
          <b lang="en" dir="ltr">App Store</b>
        </span>
      </a>
      {PLAY_LIVE ? (
        <a href={PLAY_STORE_URL} className="lp-store" rel="noopener">
          <PlayGlyph />
          <span className="lp-store-text">
            <small>{c.playLiveKicker}</small>
            <b lang="en" dir="ltr">Google Play</b>
          </span>
        </a>
      ) : (
        <span className="lp-store lp-store-soon">
          <PlayGlyph />
          <span className="lp-store-text">
            <small>{c.playKicker}</small>
            <b lang="en" dir="ltr">Google Play</b>
          </span>
        </span>
      )}
    </div>
  );
}
