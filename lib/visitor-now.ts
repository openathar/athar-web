/**
 * The visitor's clock. In development, `?ramadan=2027-02-20` (or `…T17:31`, local time) simulates that moment, so
 * the days before, during and after Ramadan can be looked at. The simulated clock keeps running from there.
 * In production builds the branch is compiled out and this is `new Date()`.
 */
export function visitorNow(): Date {
  if (process.env.NODE_ENV === "development" && typeof window !== "undefined") {
    const at = new URLSearchParams(window.location.search).get("ramadan")?.match(/^(\d{4}-\d{2}-\d{2})(T\d{2}:\d{2})?$/);
    if (at) return new Date(new Date(`${at[1]}${at[2] ?? "T12:00"}:00`).getTime() + performance.now());
  }
  return new Date();
}
