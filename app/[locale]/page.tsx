import Link from "next/link";
import { notFound } from "next/navigation";
import { locales, isRtl, dateTag, type Locale } from "~/lib/i18n";
import { dictionaries } from "~/lib/dictionaries";
import { landingCopy } from "~/lib/landing-copy";
import { lpCopy } from "~/lib/lp-copy";
import { upcomingIslamicDates } from "~/lib/islamic-dates";
import { defaultRamadanYear } from "~/lib/ramadan";
import { fill, ramadanCopy } from "~/lib/ramadan-copy";
import { toArabicDigits } from "~/lib/prayer-times";
import { getVerse } from "~/lib/quran";
import { API_BASE_URL } from "~/lib/api-config";
import reflections from "~/data/reflections.json";
import { LpShell, GITHUB_ORG } from "~/components/lp/shell";
import { MoonStage } from "~/components/lp/moon-lazy";
import { TreeGrow } from "~/components/lp/tree-grow";
import { CosmosTabs } from "~/components/cosmos-tabs";
import { MoonFaces } from "~/components/lp/moon-faces";
import { TreeStage } from "~/components/lp/tree-stage";
import { pad } from "~/components/lp/parts";
import { Reveal } from "~/components/reveal";
import { DailySign } from "~/components/daily-sign";
import { DayDuas } from "~/components/lp/day-duas/day-duas";
import { NameOfDay } from "~/components/lp/name-of-day";
import { YourMoon } from "~/components/lp/your-moon";
import { PrayerCountdown } from "~/components/lp/prayer-countdown";
import { RamadanSoon } from "~/components/lp/ramadan-soon";
import { ramadanMoment } from "~/lib/ramadan-soon";
import { Feelings } from "~/components/lp/feelings";
import { Girih } from "~/components/light/girih";
import { HomeLight } from "~/components/light/home-light";
import { LightForm } from "~/components/light/light-form";
import { ForceDark } from "~/components/force-dark";
import { appCopy } from "~/lib/app-copy";
import { Phone, StoreButtons, screenshotsFor } from "~/components/lp/app-store";

export const revalidate = 3600;

const CHAPTERS = ["roots", "trunk", "branches", "crown", "fruit", "seeds"] as const;

/**
 * Startseite — "Baum unter dem Mond" (frueher Variante 2).
 *
 * Hero: der echte Mond (heutige Phase); aus der Ramadan-Laterne steigen Lichter
 * zu ihm auf. Danach waechst aus ihnen auf eigener Buehne der Baum, und jedes Kapitel ist ein Teil
 * von ihm: Wurzeln (rechnet lokal), Stamm (was traegt), Aeste (zueinander),
 * Krone (Kalender), Fruechte (API), Samen (mitmachen); die Navigation nennt sie sachlich.
 * Was die Seite selbst kann, steht im Stamm-Kapitel; was es nur in der App gibt (Tasbih, Qibla …), im App-Abschnitt.
 */
export default async function Home({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!locales.includes(locale as Locale)) notFound();
  const l = locale as Locale;
  const rtl = isRtl(l);
  const t = dictionaries[l];
  const c = landingCopy[l];
  const p = lpCopy[l];
  const ch = p.v2.chapters;
  const dates = upcomingIslamicDates(l, 4);
  const todayUtc = new Date().toISOString().slice(0, 10);
  const ramadanYear = defaultRamadanYear(todayUtc);
  const ramadanLink = fill(ramadanCopy[l].teaser, { year: l === "ar" ? toArabicDigits(ramadanYear) : String(ramadanYear) });
  // Server-Stand (UTC); der Client rechnet nach dem Mount mit seinem Ortsdatum nach.
  const moment = ramadanMoment(todayUtc);
  const fmt = new Intl.DateTimeFormat(dateTag(l), {
    weekday: "short", day: "numeric", month: "long", year: "numeric", timeZone: "UTC",
  });
  const dayIndex = Math.floor(Date.now() / 86_400_000) % reflections.entries.length;
  const verses = await Promise.all(reflections.entries.map((e) => getVerse(e.verse, l)));
  const stat = c.hero.stats[0];
  const moonLabels = { ...t.cosmos.moonView, hijri: t.dates.label };
  const iso = new Date().toISOString();
  const app = appCopy[l];
  const appShot = screenshotsFor(l).find((s) => s.key === "tasbih");

  const Head = ({ i }: { i: number }) => (
    <header className="lp-chap" id={`chapter-${CHAPTERS[i]}`} data-chapter={i}>
      <p className="lp-chap-n mono">
        {pad(i + 1, l)} · {ch[CHAPTERS[i]].name}
      </p>
      <h2 className="title-l">{ch[CHAPTERS[i]].title}</h2>
    </header>
  );

  return (
    <LpShell locale={l} variant="2" home>
      <ForceDark />
      <script dangerouslySetInnerHTML={{ __html: 'document.documentElement.setAttribute("data-theme","dark")' }} />

      {/* ---------- Ein Licht wandert durch die Seite: Laterne, Mond, Baum, Muster ---------- */}
      <HomeLight />

      {/* ---------- Hero: die Laterne vor dem Mond von heute ---------- */}
      <section className="lp-wrap lp-hero2" data-lantern={moment ? "on" : undefined}>
        {/* Hier haengt die Laterne (components/light); das Bild zeigt sie ohne WebGL. */}
        <div className="lp-lamp" data-light="lamp" aria-hidden>
          <img src="/light/lantern.webp" alt="" width={900} height={944} loading="lazy" decoding="async" />
        </div>
        <div className="lp-hero2-text">
          <p className="lp-eyebrow mono">{c.hero.eyebrow}</p>
          <h1 className="title-xl">
            {l !== "ar" && <span className="sr-only">Athar — </span>}
            {c.hero.title[0]}
            <br />
            <span className="lp-dim">{c.hero.title[1]}</span>
          </h1>
          <p className="lp-lead">{c.hero.lead}</p>
          <p className="lp-actions">
            <Link href={`/${l}/app`} className="lp-btn">
              {app.getApp}
            </Link>
            <a href={GITHUB_ORG} className="lp-link" rel="noopener">
              {p.common.github} →
            </a>
          </p>
          <RamadanSoon
            locale={l}
            copy={ramadanCopy[l].soon}
            eyebrow={ramadanCopy[l].eyebrow}
            initial={moment}
          />
          <p className="lp-count-wrap mono">
            <PrayerCountdown locale={l} />
          </p>
        </div>
        <div className="lp-hero2-moon">
          <div className="lp-scene">
            <MoonStage part="canvas" locale={l} initialIso={iso} labels={moonLabels} phaseNames={t.earth.phaseNames} />
          </div>
          <MoonStage part="facts" locale={l} initialIso={iso} labels={moonLabels} phaseNames={t.earth.phaseNames} />
        </div>
      </section>

      {/* ---------- Die Aya, aus der der Name kommt ---------- */}
      <section className="lp-wrap lp-ayah-sec">
        <Reveal>
          <figure className="lp-ayah">
            <blockquote>
              <p className="quran lp-ayah-ar" lang="ar" dir="rtl">
                {dictionaries.ar.ayah.text}
              </p>
              {!rtl && <p className="lp-ayah-tr">{t.ayah.text}</p>}
            </blockquote>
            <figcaption className="mono">{t.ayah.ref}</figcaption>
          </figure>
        </Reveal>
      </section>

      {/* ---------- Bittgebete durch den Tag ---------- */}
      <div id="duas">
        <DayDuas locale={l} />
      </div>

      {/* ---------- Name des Tages ---------- */}
      <section className="lp-wrap lp-pair-sec">
        <Reveal>
          <NameOfDay locale={l} />
        </Reveal>
      </section>

      {/* ---------- Dein Mond ---------- */}
      <section className="lp-wrap lp-mymoon-sec">
        <Reveal>
          <YourMoon locale={l} phaseNames={t.earth.phaseNames} />
        </Reveal>
      </section>

      {/* ---------- Der Baum waechst ---------- */}
      <TreeStage copy={p.v2.birth} alt={c.treeAlt} />
      <div className="lp-wrap">
        <TreeGrow chapters={CHAPTERS.map((k) => ({ id: `chapter-${k}`, name: ch[k].name }))} alt={c.treeAlt} label={c.menu}>
          {/* 1 Wurzeln: die Erde rechnet, der Mond zaehlt */}
          <section className="lp-chapter lp-cosmos">
            <Head i={0} />
            <Reveal>
              <p className="lp-stat">
                <b>{stat.value}</b> <span>{stat.label}</span>
              </p>
              <p className="lp-lead">{t.cosmos.intro}</p>
            </Reveal>
            <CosmosTabs locale={l} cosmos={t.cosmos} earth={t.earth} map={t.map} zoom={c.cosmos} showMoon={false} />
            <div className="lp-sub-block">
              <MoonFaces locale={l} labels={p.v2.faces} phaseNames={t.earth.phaseNames} />
            </div>
          </section>

          {/* 2 Stamm: was die Seite selbst kann */}
          <section className="lp-chapter">
            <Head i={1} />
            <LightForm form="rings" alt={c.what.imgAlt} />
            <Reveal>
              <ul className="lp-here">
                {c.what.items.map((it) => (
                  <li key={it.title}>
                    <Link href={it.href.startsWith("#") ? it.href : `/${l}${it.href}`}>
                      <h3>{it.title}</h3>
                      <p>{it.body}</p>
                    </Link>
                  </li>
                ))}
              </ul>
              <p className="lp-here-more">
                <a href="#app" className="lp-link">
                  {c.what.elsewhere} <span aria-hidden>↓</span>
                </a>
              </p>
            </Reveal>
          </section>

          {/* 3 Aeste: Lesen. Beten. Weitergeben. */}
          <section className="lp-chapter">
            <Head i={2} />
            <LightForm form="branches" alt={c.ways.imgAlt} />
            <Reveal>
              <ol className="lp-words">
                {c.ways.words.map((w, i) => (
                  <li key={w}>
                    <h3 className="title-l">{w}</h3>
                    <p>{c.ways.bodies[i]}</p>
                  </li>
                ))}
              </ol>
            </Reveal>
          </section>

          {/* 4 Krone: der Himmel */}
          <section className="lp-chapter" id="cosmos">
            <Head i={3} />
            <Reveal>
              <p className="lp-lead">{t.dates.intro}</p>
            </Reveal>
            <LightForm form="sphere" alt={c.cosmosOrbAlt} />
            <Reveal>
              <p className="lp-eyebrow mono">{t.dates.label}</p>
              <ol className="lp-dates">
                {dates.map((d) => (
                  <li key={d.key}>
                    <h3>{d.name}</h3>
                    <p className="lp-dates-when mono">{d.gregorian ? fmt.format(d.gregorian) : ""}</p>
                    <p>{d.note}</p>
                  </li>
                ))}
              </ol>
              <p className="lp-dates-more">
                <Link href={`/${l}/ramadan`} className="lp-link">
                  {ramadanLink} <span aria-hidden className="lp-app-arrow">→</span>
                </Link>
              </p>
            </Reveal>
            <Reveal>
              <p className="lp-eyebrow mono">{t.signs.label}</p>
              <h3 className="lp-sub">{t.signs.heading}</h3>
              <DailySign
                entries={reflections.entries}
                verses={verses}
                locale={l}
                labels={t.signs}
                model={reflections.provenance.draftModel}
                initialDayIndex={dayIndex}
              />
            </Reveal>
          </section>

          {/* 5 Fruechte: API und Versprechen */}
          <section className="lp-chapter" id="dev">
            <Head i={4} />
            <Reveal>
              <p className="lp-lead">{c.dev.lead}</p>
              <pre className="lp-code mono" dir="ltr" lang="en">
                <code>{`curl "${API_BASE_URL}/v1/prayer-times\\
  ?lat=52.52&lon=13.405\\
  &date=2026-09-14\\
  &method=MWL&utcOffset=2"`}</code>
              </pre>
              <p>
                <Link href={`/${l}/developers`} className="lp-link">
                  {c.dev.cta}
                </Link>
              </p>
            </Reveal>
            <Reveal>
              <aside className="lp-aside">
              <p className="lp-aside-title mono">{c.promise.title}</p>
              <p>{c.promise.lead}</p>
              <ul>
                {c.promise.badges.map((b) => (
                  <li key={b} className="mono">
                    {b}
                  </li>
                ))}
              </ul>
            </aside>
            </Reveal>
          </section>

          {/* 6 Samen: mitmachen */}
          <section className="lp-chapter">
            <Head i={5} />
            <LightForm form="twins" alt={c.take.bridgeAlt} />
            <Reveal>
              <p className="lp-lead">{c.take.lead}</p>
              <ol className="lp-ways lp-ways--stack">
                {c.take.cards.map((card, i) => (
                  <li key={card.title}>
                    <h3>{card.title}</h3>
                    <p>{card.body}</p>
                    <Link href={i === 0 ? `/${l}/app` : i === 1 ? GITHUB_ORG : `/${l}/developers`} className="lp-link">
                      {card.cta}
                    </Link>
                  </li>
                ))}
              </ol>
            </Reveal>
          </section>
        </TreeGrow>
      </div>

      {/* ---------- Uebergang: die Lichter zeichnen ein achtzaehliges Muster ---------- */}
      <Girih />

      {/* ---------- Gefuehle: der Baum an der Wasserlinie ---------- */}
      <section className="lp-wrap fl-sec" id="feelings" aria-labelledby="fl-title">
        <div className="fl-head">
          <p className="lp-eyebrow mono">{p.v3.emotions.eyebrow}</p>
          <h2 className="title-l" id="fl-title">{p.v3.emotions.title}</h2>
          <p className="lp-lead">{p.v3.emotions.lead}</p>
        </div>
        <Feelings copy={p.v3.emotions} locale={l} />
      </section>

      {/* ---------- Nur in der App ---------- */}
      <section className="lp-wrap" id="app" aria-labelledby="lp-appband-title">
        <div className="lp-appband">
          <div>
            <p className="lp-eyebrow mono">{app.band.eyebrow}</p>
            <h2 className="title-l" id="lp-appband-title">{app.band.title}</h2>
            <p className="lp-lead">{app.band.lead}</p>
            <dl className="lp-only">
              {app.band.only.map((it) => (
                <div key={it.title}>
                  <dt>{it.title}</dt>
                  <dd>{it.body}</dd>
                </div>
              ))}
            </dl>
            <StoreButtons locale={l} />
            <p className="lp-appband-more">
              <Link href={`/${l}/app`} className="lp-link">
                {app.band.more} <span aria-hidden className="lp-app-arrow">→</span>
              </Link>
            </p>
          </div>
          {appShot && <Phone shot={appShot} alt={app.shots.tasbih} />}
        </div>
      </section>

      {/* ---------- Abschluss ---------- */}
      <section className="lp-closing2">
        <div className="lp-closing2-text">
          <p className="title-xl">{t.campaign.closing}</p>
          <p className="lp-actions">
            <a href={GITHUB_ORG} className="lp-btn" rel="noopener">
              {t.campaign.cta}
            </a>
          </p>
        </div>
      </section>
    </LpShell>
  );
}
