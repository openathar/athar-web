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
import { API_BASE_URL } from "~/lib/api-config";
import { LpShell, GITHUB_ORG } from "~/components/lp/shell";
import { MoonStage } from "~/components/lp/moon-lazy";
import { TreeGrow } from "~/components/lp/tree-grow";
import { CosmosTabs } from "~/components/cosmos-tabs";
import { MoonOrbit } from "~/components/lp/scenes/moon-orbit";
import { Windows } from "~/components/lp/scenes/windows";
import { OliveBranches } from "~/components/lp/scenes/olive-branches";
import { Acts } from "~/components/lp/scenes/acts";
import { Kindle } from "~/components/lp/scenes/kindle";
import { YearWheel } from "~/components/lp/scenes/year-wheel";
import { LiveApi } from "~/components/lp/scenes/live-api";
import { Sprout } from "~/components/lp/scenes/sprout";
import "~/components/lp/scenes/scenes.css";
import { TreeStage } from "~/components/lp/tree-stage";
import { Brands, pad } from "~/components/lp/parts";
import { Reveal } from "~/components/reveal";
import { TwoBooks } from "~/components/lp/signs/two-books";
import { DRAFT_MODEL, signsFor } from "~/components/lp/signs/signs";
import "~/components/lp/signs/two-books.css";
import { DayDuas } from "~/components/lp/day-duas/day-duas";
import { NameOfDay } from "~/components/lp/name-of-day";
import { PrayerCountdown } from "~/components/lp/prayer-countdown";
import { PrayerMoment } from "~/components/lp/prayer-moment";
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
  const signs = await signsFor(l);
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
              {p.common.github} <span aria-hidden className="lp-app-arrow">→</span>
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
            <PrayerMoment locale={l} />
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
            <div className="lp-sub-block" id="moon">
              <MoonOrbit locale={l} phaseNames={t.earth.phaseNames} />
            </div>
          </section>

          {/* 2 Stamm: was die Seite selbst kann */}
          <section className="lp-chapter">
            <Head i={1} />
            <LightForm form="rings" alt={c.what.imgAlt} />
            <Reveal>
              <Windows items={c.what.items} locale={l} />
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
            <OliveBranches alt={c.ways.imgAlt} />
            <Acts words={c.ways.words} bodies={c.ways.bodies} />
            <Reveal>
              <Kindle locale={l} />
            </Reveal>
          </section>

          {/* 4 Krone: der Himmel */}
          <section className="lp-chapter" id="cosmos">
            <Head i={3} />
            <Reveal>
              <p className="lp-lead">{t.dates.intro}</p>
            </Reveal>
            {/* Ohne Reveal: dessen Flaeche daempft die Lichter, hier steht aber ihre Kugel. */}
            <YearWheel
                locale={l}
                dates={dates.map((d) => ({ key: d.key, name: d.name, note: d.note, when: d.gregorian ? fmt.format(d.gregorian) : "", iso: d.gregorian?.toISOString() ?? "", month: d.hijri.month, day: d.hijri.day }))}
              >
                <LightForm form="sphere" alt={c.cosmosOrbAlt} />
              </YearWheel>
            <Reveal>
              <p className="lp-dates-more">
                <Link href={`/${l}/ramadan`} className="lp-link">
                  {ramadanLink} <span aria-hidden className="lp-app-arrow">→</span>
                </Link>
              </p>
            </Reveal>
            <div className="lp-sub-block" id="signs">
              <h3 className="lp-sub">{t.signs.heading}</h3>
              <p className="lp-lead bk-intro">{t.signs.intro}</p>
              <TwoBooks
                signs={signs}
                locale={l}
                labels={{ revealed: t.signs.revealed, observed: t.signs.observed, draft: t.signs.draft.replace("{model}", DRAFT_MODEL), next: t.signs.next }}
                first={Math.floor(Date.now() / 86_400_000) % signs.length}
              />
            </div>
          </section>

          {/* 5 Fruechte: API und Versprechen */}
          <section className="lp-chapter" id="dev">
            <Head i={4} />
            <Reveal>
              <p className="lp-lead">{c.dev.lead}</p>
              <LiveApi base={API_BASE_URL} locale={l} />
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
                    <Sprout step={i} />
                    <div>
                      <h3>{card.title}</h3>
                      <p>{card.body}</p>
                      <Link href={i === 0 ? `/${l}/app` : i === 1 ? GITHUB_ORG : `/${l}/developers`} className="lp-link">
                        {card.cta}
                      </Link>
                    </div>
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
            <p className="lp-eyebrow mono"><Brands text={app.band.eyebrow} /></p>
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
          <h2 className="title-xl">{t.campaign.closing}</h2>
          <blockquote className="lp-closing2-words">
            <p className="lp-lead">{t.campaign.body[2]}</p>
            <footer className="mono">{l === "ar" ? "أحمد الزعبي" : "Ahmad Al Zoubi"}</footer>
          </blockquote>
          <p className="lp-actions">
            <Link href={`/${l}/app`} className="lp-btn">
              {app.getApp}
            </Link>
            <a href={GITHUB_ORG} className="lp-link" rel="noopener">
              {t.campaign.cta} <span aria-hidden className="lp-app-arrow">→</span>
            </a>
          </p>
        </div>
        <LightForm form="grove" alt={c.closingAlt} />
      </section>
    </LpShell>
  );
}
