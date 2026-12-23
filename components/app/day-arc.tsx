import { isRtl, type Locale } from "~/lib/i18n";
import { SCREENS } from "./stage/screens";
import { sunPath } from "./stage/sun-path";

/** The day's path of the sun as a still drawing, for readers without motion; the same path as on the stage. */
export function DayArc({ locale, label }: { locale: Locale; label: string }) {
  const s = SCREENS[locale];
  const path = sunPath(locale, { x: 0, w: 1100, top: 70, horizon: 330, depth: 150 }, isRtl(locale));
  return (
    <figure className="ap-still is-arc">
      <svg viewBox="0 0 1100 520" role="img" aria-label={label}>
        <line x1="0" x2="1100" y1={path.horizon} y2={path.horizon} className="ap-horizon" />
        <path d={path.d} className="ap-path is-still" />
        {path.stations.map((p, i) => {
          const above = i > 0 && i < 5;
          const x = Math.min(1100 - 70, Math.max(70, p.x + (i === 1 ? -1 : i === 4 ? 1 : 0) * (isRtl(locale) ? -1 : 1) * 58));
          const y = above ? p.y - 48 : p.y + 40;
          return (
            <g key={s.names[i]} className="is-passed">
              <circle cx={p.x} cy={p.y} r="5" />
              <text x={x} y={y} textAnchor="middle" className="ap-name">{s.names[i]}</text>
              <text x={x} y={y + 25} textAnchor="middle" className="ap-time">{s.times[i]}</text>
            </g>
          );
        })}
      </svg>
    </figure>
  );
}
