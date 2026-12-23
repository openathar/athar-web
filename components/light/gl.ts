/** Compiles and links; null when the driver refuses, and the still images stay. */
export function link(gl: WebGL2RenderingContext, vertex: string, fragment: string, name: string): WebGLProgram | null {
  const program = gl.createProgram()!;
  for (const [type, src] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, src);
    gl.compileShader(s);
    gl.attachShader(program, s);
    if (process.env.NODE_ENV !== "production" && !gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.warn(`${name} shader:`, gl.getShaderInfoLog(s));
    gl.deleteShader(s);
  }
  gl.linkProgram(program);
  return gl.getProgramParameter(program, gl.LINK_STATUS) ? program : null;
}

/** Uniform locations, looked up once each. */
export function uniforms(gl: WebGL2RenderingContext, program: WebGLProgram) {
  const known = new Map<string, WebGLUniformLocation | null>();
  return (name: string) => {
    let at = known.get(name);
    if (at === undefined) known.set(name, (at = gl.getUniformLocation(program, name)));
    return at;
  };
}

/** The quiet zones as shader input, the same for lights and backdrop. */
export const ZONES = 28;
export const ZONE_GLSL = `
uniform vec4 zone[${ZONES}];
uniform vec2 zoneLook[${ZONES}]; // keep, feather
uniform int zones;
float quiet(vec2 p) {
  float k = 1.0;
  for (int i = 0; i < zones; i++) {
    vec4 z = zone[i];
    vec2 d = max(z.xy - p, p - z.xy - z.zw);
    k *= mix(zoneLook[i].x, 1.0, smoothstep(0.0, zoneLook[i].y, max(d.x, d.y)));
  }
  return k;
}
`;
