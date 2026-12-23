/** The olive tree of light as a still image (public/light/tree.webp, own artwork: scripts/render-light.mjs). */
export function OliveTree({ className }: { className?: string }) {
  return (
    <div className={`lp-olive${className ? ` ${className}` : ""}`} aria-hidden>
      <img src="/light/tree.webp" alt="" width={900} height={933} loading="lazy" decoding="async" className="light-still" />
    </div>
  );
}
