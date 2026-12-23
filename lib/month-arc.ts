/**
 * Place of day `i` (0-based) of `days` on the arc of /ramadan: unit circle, y up. The month rises on one side and
 * sets on the other, open at the bottom; mirrored for right-to-left pages. Shared by the arc itself and its lights.
 */
export function dayAt(i: number, days: number, rtl: boolean): [number, number] {
  const open = 0.62;
  const a = -Math.PI / 2 - open - (i / (days - 1)) * (Math.PI * 2 - 2 * open);
  return [Math.cos(a) * (rtl ? -1 : 1), Math.sin(a)];
}
