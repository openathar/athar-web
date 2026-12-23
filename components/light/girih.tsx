import { GIRIH_CELL, girihLines } from "~/lib/light-forms";
import "./light.css";

const COLS = 7;
const ROWS = 3;

/**
 * Between the tree and the feelings: an eight-fold pattern, constructed line by line (lib/light-forms.ts). The
 * hairlines are always there; the swarm draws them with light.
 */
export function Girih() {
  const w = COLS * GIRIH_CELL;
  const h = ROWS * GIRIH_CELL;
  const f = (v: number) => v.toFixed(3);
  const d = girihLines(COLS, ROWS)
    .map((l) => `M${f(l.x1)} ${f(l.y1)}L${f(l.x2)} ${f(l.y2)}`)
    .join("");
  return (
    <div className="light-girih" data-light="girih" aria-hidden>
      <svg viewBox={`${f(-w / 2)} ${f(-h / 2)} ${f(w)} ${f(h)}`} preserveAspectRatio="xMidYMid slice">
        <path d={d} />
      </svg>
    </div>
  );
}
