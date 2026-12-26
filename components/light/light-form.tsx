import "./light.css";

const FORMS = {
  rings: { width: 1200, height: 694 },
  sphere: { width: 900, height: 900 },
  twins: { width: 1200, height: 660 },
  grove: { width: 1000, height: 760 },
} as const;

/**
 * The place of a chapter's picture. The swarm gathers here (swarm-home.ts finds it by `data-light`); until then,
 * and wherever the swarm does not run, a still rendering of the same form is shown (scripts/render-light.mjs; the
 * trees of `twins` and `grove`: scripts/capture-trees.js).
 */
export function LightForm({ form, alt }: { form: keyof typeof FORMS; alt: string }) {
  const { width, height } = FORMS[form];
  return (
    <div className={`light-form light-form--${form}`} role="img" aria-label={alt} data-light={form} style={{ aspectRatio: `${width} / ${height}` }}>
      <img src={`/light/${form}.webp`} alt="" width={width} height={height} loading="lazy" decoding="async" className="light-still" />
    </div>
  );
}
