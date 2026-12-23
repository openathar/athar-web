import { GLSL_HEAD } from "./sksl.ts";
import { POST, PRELUDE } from "./scenes/prelude.ts";

/** One triangle over the whole canvas. */
export const VERTEX = `#version 300 es
in vec2 pos;void main(){gl_Position=vec4(pos,0.0,1.0);}`;

/** One scene as a whole fragment program with the app's uniforms (res, t, p, light); y points down, as in Skia. */
export const fragmentSource = (scene: string): string =>
  `${GLSL_HEAD}out vec4 outColor;${PRELUDE}${scene}${POST}void main(){outColor=skMain(vec2(gl_FragCoord.x,res.y-gl_FragCoord.y));}`;
