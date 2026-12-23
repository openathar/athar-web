import type { CSSProperties, ReactNode } from "react";
import type { Locale } from "~/lib/i18n";
import { ShotImage, screenshotsFor } from "~/components/lp/app-store";
import { BARS, BEADS, SCREEN, SCREENS, TODAY, TREE, type ShotKey } from "./stage/screens";

/** Lengths on the phone are points of its screen; `--u` (journey.css) is one point. */
const box = (x: number, y: number, w: number, h: number, r = 0): CSSProperties =>
  Object.fromEntries(Object.entries({ insetInlineStart: x, insetBlockStart: y, width: w, height: h, borderRadius: r }).map(([k, v]) => [k, `calc(var(--u) * ${v})`]));

const SIZES = "(max-width: 860px) 58vw, 360px";

/**
 * The phone of the journey: a drawn body with real thickness and the app's real screens. Today is put together from
 * three captures of the same screen, so it scrolls; status bar and tab bar stay. The empty patches (`data-gap`) hide
 * what has left the screen. Decoration for the eye: the texts beside it say what it shows.
 */
export function JourneyPhone({ locale }: { locale: Locale }) {
  const shots = Object.fromEntries(screenshotsFor(locale).map((s) => [s.key, s]));
  const s = SCREENS[locale];
  const image = (key: ShotKey, first = false) => <ShotImage shot={shots[key]} alt="" sizes={SIZES} priority={first} />;
  /** A cut-out of a capture: `x`/`y` where it begins on the screen, `at` how far the capture was scrolled. */
  const Slice = ({ children, x = 0, y, w = SCREEN.w, h, at = 0, r = 0 }: { children: ReactNode; x?: number; y: number; w?: number; h: number; at?: number; r?: number }) => (
    <div className="ap-slice" style={box(x, y, w, h, r)}>
      <div style={box(-x, at - y, SCREEN.w, SCREEN.h)}>{children}</div>
    </div>
  );

  return (
    <div className="ap-phone" data-phone>
      {[5, 4, 3, 2, 1].map((n) => (
        <span key={n} className="ap-side" style={{ transform: `translateZ(calc(var(--u) * ${n * -2.6}))` }} />
      ))}
      <div className="ap-front">
        <div className="ap-screen">
          <div className="ap-layer" data-today>
            {TODAY.map((t, i) => (
              <Slice key={t.key} y={t.from} h={(TODAY[i + 1]?.from ?? t.at + SCREEN.h) - t.from} at={t.at}>
                {image(t.key, i === 0)}
              </Slice>
            ))}
            {s.names.flatMap((name, i) => [
              <span key={name} className="ap-gap" data-gap="name" style={box(17, 330 + s.rows.y + i * s.rows.step - 18, 80, 26)} />,
              <span key={s.times[i]} className="ap-gap" data-gap="time" style={box(locale === "ar" ? 17 : 363, 330 + s.rows.y + i * s.rows.step - 18, 60, 26)} />,
            ])}
            <span className="ap-gap is-round" data-gap="moon" style={box(108, s.moon.y - 112, 224, 224, 112)} />
          </div>
          {TODAY.map((t, i) => (
            <div key={t.key} className="ap-layer" data-bars style={i ? { opacity: 0 } : undefined}>
              <Slice y={0} h={BARS.top}>{image(t.key, i === 0)}</Slice>
              <Slice {...BARS.tab}>{image(t.key, i === 0)}</Slice>
            </div>
          ))}
          <div className="ap-layer ap-tab" data-tab="qibla">
            {image("qibla")}
            <span className="ap-gap" style={box(24, 268, 396, 396)} />
          </div>
          <div className="ap-layer ap-tab" data-tab="tasbih">
            {image("tasbih")}
            <span className="ap-gap" data-gap="tree" style={box(8, s.tree.y, 424, 341.4)}>
              <svg viewBox="-10 170 1020 820" preserveAspectRatio="none">
                <path d="M0 980Q500 910 1000 980Z" fill="#111925" />
              </svg>
            </span>
            <svg className="ap-gap is-beads" data-gap="beads" viewBox="-98 -98 196 196" style={box(BEADS.x - 98, s.beads.y - 98, 196, 196)}>
              <circle r={BEADS.ring} strokeWidth="17" strokeDasharray="429 24" transform="rotate(99.3)" />
              <circle r={BEADS.ring} className="is-thread" strokeDasharray="429 24" transform="rotate(99.3)" />
            </svg>
          </div>
          <span className="ap-layer ap-dim" data-dim />
          <span className="ap-island" style={box(157, 14, 126, 37, 18.5)} />
        </div>
      </div>
    </div>
  );
}
