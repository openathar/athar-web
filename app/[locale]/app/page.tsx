import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { locales, type Locale } from "~/lib/i18n";
import { appCopy, APP_STORE_ID, APP_STORE_URL, APP_VERSION_LIVE, APP_VERSION_SHOWN, isLive, PLAY_LIVE, PLAY_STORE_URL, versionLabel } from "~/lib/app-copy";
import { StoreQr } from "~/components/lp/store-qr";
import { LpShell } from "~/components/lp/shell";
import { Brands, pad } from "~/components/lp/parts";
import { StoreButtons } from "~/components/lp/app-store";
import { Journey, Since } from "~/components/app/journey";
import { ForceDark } from "~/components/force-dark";

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!locales.includes(locale as Locale)) return {};
  const c = appCopy[locale as Locale];
  return {
    title: c.metaTitle,
    description: c.metaDescription,
    alternates: {
      canonical: `/${locale}/app`,
      languages: Object.fromEntries(locales.map((l) => [l, `/${l}/app`])),
    },
    openGraph: {
      title: c.metaTitle,
      description: c.metaDescription,
      url: `https://openathar.org/${locale}/app`,
      siteName: "Athar",
      type: "website",
      images: [{ url: "/app/icon.png", width: 320, height: 320, alt: c.iconAlt }],
    },
    // Safari's Smart App Banner — a plain meta tag, no script.
    other: { "apple-itunes-app": `app-id=${APP_STORE_ID}` },
  };
}

/** Die App: eine Reise durch einen Tag mit ihr, dann Funktionen, Datenschutz, Download. Text: lib/app-copy.ts. */
export default async function AppPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!locales.includes(locale as Locale)) notFound();
  const l = locale as Locale;
  const c = appCopy[l];

  const Head = ({ k, n }: { k: keyof typeof c.chapters; n: number }) => (
    <header className="lp-chap">
      <p className="lp-chap-n mono">
        {pad(n, l)} · {c.chapters[k].name}
      </p>
      <h2 className="title-l">{c.chapters[k].title}</h2>
    </header>
  );

  /** Both stores as QR codes, for someone reading this page on a computer. */
  const Codes = () => (
    <div className="lp-qr-row">
      <StoreQr url={APP_STORE_URL} label="App Store" aria={c.qrAria.replace("{store}", "App Store")} />
      {PLAY_LIVE && (
        <StoreQr url={PLAY_STORE_URL} label="Google Play" aria={c.qrAria.replace("{store}", "Google Play")} />
      )}
    </div>
  );

  return (
    <LpShell locale={l} variant="2" home path="/app" current="app">
      <ForceDark />
      <script dangerouslySetInnerHTML={{ __html: 'document.documentElement.setAttribute("data-theme","dark")' }} />

      <Journey
        locale={l}
        hero={
          <>
            <p className="lp-eyebrow mono"><Brands text={c.eyebrow} /></p>
            <h1 className="title-xl">
              {c.title[0]}
              <br />
              <span className="lp-dim">{c.title[1]}</span>
            </h1>
            <p className="lp-lead">{c.lead}</p>
            <StoreButtons locale={l} />
          </>
        }
      />

      {/* ---------- Eckdaten + QR-Codes ---------- */}
      <section className="lp-wrap ap-after" aria-label={c.appName}>
        <div className="lp-app-card">
          <div className="lp-app-id">
            <img src="/app/icon.png" alt={c.iconAlt} width={320} height={320} loading="lazy" decoding="sync" className="lp-app-icon" />
            <p className="lp-app-name">{c.appName}</p>
          </div>
          <dl className="lp-app-facts">
            {c.facts.map((f) => (
              <div key={f.k}>
                <dt>{f.k}</dt>
                <dd className={/^[0-9٠-٩]+$/.test(f.v) ? "mono" : undefined}>{f.v}</dd>
              </div>
            ))}
          </dl>
          <div className="lp-app-codes">
            <Codes />
            <p className="lp-app-note lp-qr-hint">{c.qrHint}</p>
          </div>
        </div>
        <p className="lp-app-note">{c.note}</p>
        {!isLive(APP_VERSION_SHOWN) && (
          <p className="lp-app-note">
            {c.versionNote.replaceAll("{shown}", versionLabel(APP_VERSION_SHOWN, l)).replaceAll("{live}", versionLabel(APP_VERSION_LIVE, l))}
          </p>
        )}
      </section>

      <div className="lp-wrap lp-app-body">
        {/* ---------- Was sonst noch darin ist ---------- */}
        <section className="lp-chapter" id="features">
          <Head k="features" n={1} />
          <ol className="lp-list ap-list">
            {c.features.map((f, i) => (
              <li key={f.title}>
                <span className="lp-list-n mono">{pad(i + 1, l)}</span>
                <h3>{f.title}</h3>
                <div>
                  <p>{f.body}</p>
                  <Since locale={l} since={f.since} note={f.sinceNote} />
                </div>
              </li>
            ))}
          </ol>
          <p className="lp-app-sources">{c.sources}</p>
        </section>

        {/* ---------- Datenschutz ---------- */}
        <section className="lp-chapter" id="privacy">
          <Head k="privacy" n={2} />
          <div className="lp-app-privacy">
            <div>
              <p className="lp-app-nodata-big">{c.noData.label}</p>
              <p className="lp-app-note">{c.noData.body}</p>
            </div>
            <div>
              <p className="lp-lead">{c.privacyLead}</p>
              <ul className="lp-points lp-app-points">
                {c.privacyPoints.map((p) => (
                  <li key={p.slice(0, 24)}>{p}</li>
                ))}
              </ul>
              <p>
                <Link href={`/${l}/privacy`} className="lp-link">
                  {c.privacyLink} <span aria-hidden className="lp-app-arrow">→</span>
                </Link>
              </p>
            </div>
          </div>
        </section>

        {/* ---------- Schluss: noch einmal der Download ---------- */}
        <section className="lp-app-closing">
          <h2 className="title-l">{c.closing}</h2>
          <div className="lp-app-closing-cta">
            <StoreButtons locale={l} />
            <Codes />
          </div>
        </section>
      </div>
    </LpShell>
  );
}
