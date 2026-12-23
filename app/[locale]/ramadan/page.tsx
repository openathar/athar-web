import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { locales, type Locale } from "~/lib/i18n";
import { dictionaries } from "~/lib/dictionaries";
import { defaultRamadanYear } from "~/lib/ramadan";
import { fill, ramadanCopy } from "~/lib/ramadan-copy";
import { toArabicDigits } from "~/lib/prayer-times";
import { LpShell } from "~/components/lp/shell";
import { ForceDark } from "~/components/force-dark";
import { RamadanTools } from "~/components/ramadan/ramadan-tools";
import "~/components/ramadan/ramadan.css";

// Jahr und "heute" ruecken stuendlich nach (der Client rechnet mit dem Ortsdatum nach).
export const revalidate = 3600;

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

const todayUtc = () => new Date().toISOString().slice(0, 10);

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!locales.includes(locale as Locale)) return {};
  const c = ramadanCopy[locale as Locale];
  const year = String(defaultRamadanYear(todayUtc()));
  const title = fill(c.metaTitle, { year });
  const description = fill(c.metaDescription, { year });
  return {
    title,
    description,
    alternates: {
      canonical: `/${locale}/ramadan`,
      languages: Object.fromEntries(locales.map((l) => [l, `/${l}/ramadan`])),
    },
    openGraph: { title, description, url: `https://openathar.org/${locale}/ramadan`, siteName: "Athar", type: "website" },
  };
}

/**
 * Bogen der Fastentage, Imsakiyya (Suhur-Ende und Iftar fuer jeden Tag) und Hilal-Karte.
 * Text: lib/ramadan-copy.ts, Logik: lib/ramadan.ts und lib/crescent.ts.
 */
export default async function RamadanPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!locales.includes(locale as Locale)) notFound();
  const l = locale as Locale;
  const c = ramadanCopy[l];
  const year = defaultRamadanYear(todayUtc());
  const yearText = l === "ar" ? toArabicDigits(year) : String(year);

  return (
    <LpShell locale={l} variant="2" home path="/ramadan">
      <ForceDark />

      {/* Kopf mit dem Bogen der Fastentage, darunter Zeitplan und Hilal-Karte. */}
      <RamadanTools locale={l} copy={c} initialYear={year} phaseNames={dictionaries[l].earth.phaseNames}>
        <p className="lp-eyebrow mono">{dictionaries[l].dates.label}</p>
        <h1 className="title-xl">
          {fill(c.title[0], { year: yearText })}
          <br />
          <span className="lp-dim">{c.title[1]}</span>
        </h1>
        <p className="lp-lead">{c.lead}</p>
      </RamadanTools>
    </LpShell>
  );
}
