/**
 * Skia's shader language (SkSL, runtime effects) → GLSL ES 3.00, for the app's drawn scenes.
 *
 * The app's programs use a small, regular part of SkSL: `floatN`/`halfN` vectors, `half` scalars, square
 * matrices, `saturate`, and `half4 main(float2 xy)` as the entry point. Everything else is the same language.
 * What could go wrong silently is refused loudly: a type or intrinsic without a translation throws, and a name
 * that is reserved in GLSL ES 3.00 but free in SkSL is renamed.
 *
 * Pure text in, text out: run by `scripts/sync-day-duas.mjs`, tested in `lib/dua-day-sync.test.ts`.
 */

/** Reserved in GLSL ES 3.00 (keywords and built-in functions), harmless in SkSL. */
const RESERVED = new Set(
  ("sample input output active filter common partition resource patch smooth flat centroid layout invariant " +
    "attribute varying coherent restrict readonly writeonly atomic_uint superp hvec2 hvec3 hvec4 fvec2 fvec3 fvec4 " +
    "row_major packed template this using union enum class typedef cast namespace external interface extern public " +
    "static volatile goto switch case default long short double fixed unsigned sizeof noinline asm " +
    "texture round trunc roundEven sinh cosh tanh asinh acosh atanh modf outerProduct transpose determinant inverse").split(" "),
);

/** SkSL that has no meaning in WebGL, or that the scenes must not use without a translation being written. */
const UNSUPPORTED = /\b(?:unpremul|toLinearSrgb|fromLinearSrgb|sk_\w+|eval|ushort\d?|short\d?|uint\d?|colorFilter|blender)\b|\.eval\s*\(/;

const uncomment = (src: string) => src.replace(/\/\*[\s\S]*?\*\//g, " ").replace(/\/\/[^\n]*/g, "");

/** The body of a program (functions, constants, uniforms), translated; comments are dropped. */
export function skslToGlsl(sksl: string): string {
  const src = uncomment(sksl);
  const odd = src.match(UNSUPPORTED);
  if (odd) throw new Error(`SkSL without a translation: ${odd[0]}`);
  return src
    .replace(/\b(?:float|half)([234])x\1\b/g, "mat$1")
    .replace(/\b(?:float|half)([234])x([234])\b/g, "mat$1x$2")
    .replace(/\b(?:float|half)([234])\b/g, "vec$1")
    .replace(/\bint([234])\b/g, "ivec$1")
    .replace(/\bbool([234])\b/g, "bvec$1")
    .replace(/\bhalf\b/g, "float")
    .replace(/\bsaturate\s*\(/g, "skSaturate(")
    .replace(/(^|[^.\w])([A-Za-z_]\w*)/g, (all, before: string, name: string) => (RESERVED.has(name) ? `${before}${name}_` : all));
}

/** The entry point: `half4 main(float2 xy)` becomes a function; WebGL's own `main` calls it, y pointing down as in Skia. */
export function skslPost(sksl: string): string {
  const src = skslToGlsl(sksl);
  if (!/\bvec4\s+main\s*\(\s*vec2\s+(\w+)\s*\)/.test(src)) throw new Error("no `half4 main(float2 …)`");
  return src.replace(/\bvec4\s+main\s*\(/, "vec4 skMain(");
}

/** What every translated program begins with. */
export const GLSL_HEAD = `#version 300 es
precision highp float;
precision highp int;
#define skSaturate(x) clamp(x,0.0,1.0)
`;

/** The smallest text that is still the same program: whitespace only where two words meet. */
export function squeeze(glsl: string): string {
  return glsl
    .replace(/\s+/g, " ")
    .replace(/ ?([{}();,=+*/<>?:!&|[\]]) ?/g, "$1")
    // A minus keeps its space next to another one: `a - -b` must not become a decrement.
    .replace(/ ?- ?(?!-)/g, (m, at: number, all: string) => (all[at - 1] === "-" || all[at + m.length] === "-" ? " - " : "-"))
    .trim();
}
