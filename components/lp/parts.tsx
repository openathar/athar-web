import type { ReactNode } from "react";
import type { Locale } from "~/lib/i18n";
import { toArabicDigits } from "~/lib/prayer-times";

/** Zweistellige Nummer, im Arabischen mit arabisch-indischen Ziffern. */
export const pad = (n: number, l: Locale) => {
  const s = String(n).padStart(2, "0");
  return l === "ar" ? toArabicDigits(s) : s;
};

/** Product names keep their own capitals where the text is set in capitals: Turkish would write "İPHONE". */
export const Brands = ({ text }: { text: string }) =>
  text.split(/(iPhone|iPad)/).map((part, i) =>
    i % 2 ? (
      <span key={i} lang="en">
        {part}
      </span>
    ) : (
      part
    ),
  );

export function Section({
  id,
  eyebrow,
  title,
  children,
}: {
  id?: string;
  eyebrow?: string;
  title?: string;
  children: ReactNode;
}) {
  return (
    <section id={id} className="lp-section">
      <div className="lp-wrap">
        {(eyebrow || title) && (
          <header className="lp-section-head">
            {eyebrow && <p className="lp-eyebrow mono">{eyebrow}</p>}
            {title && <h2 className="title-l">{title}</h2>}
          </header>
        )}
        {children}
      </div>
    </section>
  );
}
