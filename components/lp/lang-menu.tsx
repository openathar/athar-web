"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { locales, localeNames, type Locale } from "~/lib/i18n";

/** The language choice where the row of codes has no room: a native disclosure that works without JavaScript. */
export function LangMenu({ locale, label, rest }: { locale: Locale; label: string; /** Path below the locale. */ rest: string }) {
  const root = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    const el = root.current!;
    const outside = (e: Event) => {
      if (el.open && !el.contains(e.target as Node)) el.open = false;
    };
    const escape = (e: KeyboardEvent) => {
      if (e.key !== "Escape" || !el.open) return;
      el.open = false;
      el.querySelector("summary")!.focus();
    };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
      document.removeEventListener("keydown", escape);
    };
  }, []);

  return (
    <details ref={root} className="lp-lang">
      <summary aria-label={`${label}: ${localeNames[locale]}`}>
        <span lang={locale}>{locale}</span>
        <svg aria-hidden viewBox="0 0 12 12" width="10" height="10" fill="none" stroke="currentColor" strokeWidth="1.6">
          <path d="M2.5 4.5 6 8l3.5-3.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </summary>
      <ul>
        {locales.map((code) => (
          <li key={code}>
            <Link href={`/${code}${rest}`} lang={code} aria-current={code === locale ? "page" : undefined}>
              {localeNames[code]}
            </Link>
          </li>
        ))}
      </ul>
    </details>
  );
}
