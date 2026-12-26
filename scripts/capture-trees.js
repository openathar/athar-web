/*
 * The still images of the trees (public/light/tree.webp, water.webp, water-tall.webp, twins.webp, grove.webp), taken from the live canvas,
 * so reduced motion, no WebGL and no JavaScript show the same trees. Runs in the page, not in Node:
 *
 *   1. Add this file as an init script of the start page (it keeps the drawn frame and leaves out the broad backdrop).
 *   2. tree:       2600 × 1500, scale 2, scrolled to #dev            → await captureTree()
 *      water:      1440 × 1000, scale 2, stage of the feelings in view → await captureWater(1400)
 *      water-tall:  500 × 1200, scale 2, the same                     → await captureWater(780)
 *      twins:      1440 × 1000, scale 2, in view for 16 seconds         → await captureForm("twins", 1200)
 *      grove:      1440 × 1000, scale 2, in view for 12 seconds         → await captureForm("grove", 1000)
 *   3. Each call returns a PNG data URL; save it as WebP (quality 66, alpha 60) under the name above.
 */
(() => {
  const open = HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext = function (kind, options) {
    return open.call(this, kind, this.isConnected ? options : { ...options, preserveDrawingBuffer: true });
  };
  const draw = WebGL2RenderingContext.prototype.drawArrays;
  WebGL2RenderingContext.prototype.drawArrays = function (mode, first, count) {
    if (mode === this.TRIANGLES && count === 3) return; // backdrop-pass.ts
    draw.call(this, mode, first, count);
  };

  /** The canvas without the quiet zones, cut to a rectangle in CSS pixels. */
  const cut = async (x, y, w, h, width, height) => {
    const box = Element.prototype.getBoundingClientRect;
    Element.prototype.getBoundingClientRect = function () {
      return this.matches(".lp-chap, .reveal, .lp-sub-block, .lp-grow-names, .lp-header, .fl-head, .fl-panel, .fl-find, .fl-name, .lp-closing2-text, .lp-footer") ? new DOMRect() : box.call(this);
    };
    await new Promise((done) => setTimeout(done, 400));
    const from = document.querySelector(".light-sky canvas");
    const k = from.width / from.clientWidth;
    const to = document.createElement("canvas");
    to.width = width;
    to.height = height;
    to.getContext("2d").drawImage(from, x * k, y * k, w * k, h * k, 0, 0, width, height);
    Element.prototype.getBoundingClientRect = box;
    return to.toDataURL("image/png");
  };

  // The tree stands beside the chapters as in swarm-home.ts, `treeAt`; in the picture one unit is 890 pixels, its foot at (450, 728).
  window.captureTree = () => {
    const box = document.querySelector('[data-light="tree"]').getBoundingClientRect();
    const room = document.querySelector(".lp-grow-body").getBoundingClientRect().left - 12;
    const scale = Math.min(box.height, room / 0.98, 820);
    const x = Math.min(room - scale * 0.48, room / 2 + 40);
    const y = box.top + (box.height - scale) / 2 + scale * 0.79;
    const k = scale / 890;
    return cut(x - 450 * k, y - 728 * k, 900 * k, 933 * k, 900, 933);
  };
  const box = (selector, width) => {
    const r = document.querySelector(selector).getBoundingClientRect();
    return cut(r.left, r.top, r.width, r.height, width, Math.round((width * r.height) / r.width));
  };
  window.captureWater = (width) => box(".fl-stage", width);
  window.captureForm = (form, width) => box(`[data-light="${form}"]`, width);
})();
