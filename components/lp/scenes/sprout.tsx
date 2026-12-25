/** A shoot that grows beside each way to help once it is on screen (scenes.css, `.reveal.is-visible`). */
export function Sprout({ step }: { step: number }) {
  return (
    <svg viewBox="0 0 80 140" aria-hidden className="sp" style={{ ["--d" as string]: `${step * 0.35}s` }}>
      <path pathLength={1} className="sp-ground" d="M8 126Q40 118 72 126" />
      <path pathLength={1} className="sp-stem" d={step === 0 ? "M40 122Q38 100 41 84" : step === 1 ? "M40 122Q36 92 42 58" : "M40 122Q34 84 42 24"} />
      {[[41, 96, -1], [41, 88, 1], [40, 72, -1], [41, 60, 1], [40, 42, -1], [42, 30, 1]].slice(0, 2 + step * 2).map(([x, y, s], i) => (
        <path key={i} className="sp-leaf" style={{ ["--l" as string]: `${0.7 + i * 0.16}s`, transformOrigin: `${x}px ${y}px` }} d={`M${x} ${y}q${s * 6}-14 ${s * 24}-14q${s * -4} 14 ${s * -24} 14Z`} />
      ))}
    </svg>
  );
}
