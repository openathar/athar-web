/** The lit part of the moon as an SVG path; `f` 0 = new, 0.5 = full, waxing lit on the right. */
export function litPath(f: number, r: number) {
  const bow = Math.cos(f * Math.PI * 2);
  const rx = Math.max(0.01, Math.abs(bow) * r).toFixed(2);
  const waxing = f <= 0.5;
  const outer = `A${r} ${r} 0 0 ${waxing ? 1 : 0} 0 ${r}`;
  const inner = `A${rx} ${r} 0 0 ${waxing === bow > 0 ? 0 : 1} 0 ${-r}`;
  return `M0 ${-r}${outer}${inner}Z`;
}
