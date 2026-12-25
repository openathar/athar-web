import { OliveTree } from "./olive-tree";

/**
 * The stage the tree grows on: a light falls, and while the page scrolls the tree grows out of the place where it
 * landed, under tonight's moon. The section is only the way and the words; the lights and the tree are drawn by the
 * swarm (components/light/swarm-home.ts, `data-light="birth"`). Without it, or with reduced motion, a still image of
 * the grown tree stands here and the section is one screen high.
 */
export function TreeStage({ copy, alt }: { copy: { title: string; lead: string; hint: string }; alt: string }) {
  return (
    <section className="lp-birth" data-light="birth" aria-labelledby="lp-birth-title">
      <div className="lp-birth-hold">
        <div className="lp-wrap lp-birth-row">
          <div className="lp-birth-text">
            <h2 className="title-l" id="lp-birth-title">{copy.title}</h2>
            <p className="lp-lead">{copy.lead}</p>
            <p className="lp-birth-hint">{copy.hint}</p>
          </div>
          <div className="lp-birth-tree" role="img" aria-label={alt}>
            <OliveTree />
          </div>
        </div>
      </div>
    </section>
  );
}
