"use client";

import { useEffect, useMemo, useRef, type RefObject } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { CITIES, type CityKey } from "~/lib/cities";
import { dateTag, type Locale } from "~/lib/i18n";

/**
 * The cities on the globe: each one a light that breathes and sends out rings, with its name and its own time of day.
 * From every city a light travels to Makkah along the great circle, which is the direction of the Qibla there; the way
 * from the chosen place is the bright one. Children of the Earth, so everything turns with it.
 */
export const onGlobe = (lat: number, lon: number, r: number) => {
  const la = (lat * Math.PI) / 180;
  const lo = (lon * Math.PI) / 180;
  return new THREE.Vector3(r * Math.cos(la) * Math.cos(lo), r * Math.sin(la), -r * Math.cos(la) * Math.sin(lo));
};

/** Whose name stays when two would overlap. */
const RANK: CityKey[] = ["mecca", "berlin", "cairo", "istanbul", "karachi", "jakarta", "newyork", "lagos", "amman", "medina"];

const POINT_VERT = /* glsl */ `
  attribute float seed;
  attribute float chief;
  uniform float uSize;
  varying float vFace;
  varying float vSeed;
  varying float vMain;
  void main() {
    vec4 world = modelMatrix * vec4(position, 1.0);
    vec3 n = normalize(mat3(modelMatrix) * normalize(position));
    vFace = smoothstep(0.02, 0.3, dot(n, normalize(cameraPosition - world.xyz)));
    vSeed = seed;
    vMain = chief;
    vec4 view = viewMatrix * world;
    gl_Position = projectionMatrix * view;
    gl_PointSize = uSize * (1.0 + 0.6 * chief) / -view.z;
  }
`;
const POINT_FRAG = /* glsl */ `
  uniform float uTime;
  varying float vFace;
  varying float vSeed;
  varying float vMain;
  void main() {
    float r = length(gl_PointCoord - 0.5) * 2.0;
    if (r > 1.0 || vFace <= 0.0) discard;
    vec3 hue = mix(vec3(1.0, 0.76, 0.4), vec3(0.55, 1.0, 0.76), vMain);
    float breath = 0.82 + 0.18 * sin(uTime * 1.7 + vSeed * 40.0);
    float light = exp(-r * r * 160.0) * 1.7 + exp(-r * r * 26.0) * 0.55 * breath;
    for (int i = 0; i < 2; i++) {
      float age = fract(uTime * 0.28 + vSeed * 7.0 + float(i) * 0.5);
      light += smoothstep(0.045, 0.0, abs(r - age * 0.92)) * pow(1.0 - age, 1.6) * 0.7;
    }
    // The canvas is transparent: what is dark must stay clear.
    gl_FragColor = vec4(mix(hue, vec3(1.0, 0.97, 0.88), clamp(light - 0.8, 0.0, 1.0)), clamp(light * vFace, 0.0, 1.0));
  }
`;
const WAY_VERT = /* glsl */ `
  varying float vAlong;
  varying float vFace;
  void main() {
    vAlong = uv.x;
    vec4 world = modelMatrix * vec4(position, 1.0);
    vec3 n = normalize(mat3(modelMatrix) * normalize(position));
    vFace = smoothstep(-0.12, 0.2, dot(n, normalize(cameraPosition - world.xyz)));
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`;
const WAY_FRAG = /* glsl */ `
  uniform float uTime;
  uniform float uSeed;
  uniform float uBright;
  varying float vAlong;
  varying float vFace;
  void main() {
    float head = fract(uTime * 0.16 + uSeed) * 1.5;
    float behind = head - vAlong;
    float tail = behind > 0.0 ? exp(-behind * 7.0) : exp(behind * 90.0);
    vec3 hue = mix(vec3(1.0, 0.72, 0.36), vec3(0.6, 1.0, 0.8), smoothstep(0.55, 1.0, vAlong));
    float ends = smoothstep(0.0, 0.05, vAlong) * smoothstep(1.0, 0.97, vAlong);
    gl_FragColor = vec4(hue, clamp((0.2 + 0.25 * uBright + tail * (0.75 + 0.6 * uBright)) * ends * vFace, 0.0, 1.0));
  }
`;

const glowing = { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending } as const;

/** The great circle from a to b, lifted in its middle the more, the longer it is. */
function wayTo(from: THREE.Vector3, to: THREE.Vector3, radius: number, thick: number) {
  const [a, b] = [from.clone().normalize(), to.clone().normalize()];
  const angle = a.angleTo(b);
  if (angle < 0.03) return null;
  const lift = 0.03 + 0.15 * angle;
  const points = Array.from({ length: 49 }, (_, i) => {
    const f = i / 48;
    const p = a
      .clone()
      .multiplyScalar(Math.sin((1 - f) * angle))
      .addScaledVector(b, Math.sin(f * angle))
      .divideScalar(Math.sin(angle));
    return p.multiplyScalar(radius * (1 + lift * Math.sin(Math.PI * f)));
  });
  return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), 72, thick, 5);
}
const wayMaterial = (seed: number, bright: number) =>
  new THREE.ShaderMaterial({ uniforms: { uTime: { value: 0 }, uSeed: { value: seed }, uBright: { value: bright } }, vertexShader: WAY_VERT, fragmentShader: WAY_FRAG, ...glowing });

export function GlobeCities({ radius, place, labels, locale, reduced }: { radius: number; place: { lat: number; lon: number } | null; labels: RefObject<HTMLDivElement | null>; locale: Locale; reduced: boolean }) {
  const group = useRef<THREE.Group>(null);
  const spots = useMemo(() => RANK.map((key) => ({ key, at: onGlobe(CITIES[key].lat, CITIES[key].lon, radius * 1.006) })), [radius]);

  const points = useMemo(() => {
    const geometry = new THREE.BufferGeometry().setFromPoints(spots.map((s) => s.at));
    geometry.setAttribute("seed", new THREE.Float32BufferAttribute(spots.map((_, i) => ((i * 0.618) % 1) + 0.01), 1));
    geometry.setAttribute("chief", new THREE.Float32BufferAttribute(spots.map((s) => (s.key === "mecca" ? 1 : 0)), 1));
    const material = new THREE.ShaderMaterial({ uniforms: { uTime: { value: 0 }, uSize: { value: 300 } }, vertexShader: POINT_VERT, fragmentShader: POINT_FRAG, depthTest: false, ...glowing });
    return { geometry, material };
  }, [spots]);

  const ways = useMemo(
    () =>
      spots.slice(1).flatMap((s, i) => {
        const geometry = wayTo(s.at, spots[0].at, radius, 0.0034);
        return geometry && s.key !== "medina" ? [{ key: s.key, geometry, material: wayMaterial((i * 0.37) % 1, 0) }] : [];
      }),
    [spots, radius],
  );
  const own = useMemo(() => {
    const geometry = place && wayTo(onGlobe(place.lat, place.lon, radius * 1.006), spots[0].at, radius, 0.0062);
    return geometry ? { geometry, material: wayMaterial(0, 1) } : null;
  }, [place, radius, spots]);

  // Three.js keeps what it has uploaded until it is told otherwise.
  useEffect(() => () => [points, ...ways].forEach((x) => (x.geometry.dispose(), x.material.dispose())), [points, ways]);
  useEffect(() => () => (own?.geometry.dispose(), own?.material.dispose()), [own]);

  // Name and local time, written into the elements the section provides.
  const names = useRef<HTMLElement[]>([]);
  useEffect(() => {
    const host = labels.current;
    if (!host) return;
    names.current = spots.map(({ key }) => {
      const el = document.createElement("span");
      el.append(document.createElement("b"), document.createElement("i"));
      el.children[0].textContent = CITIES[key].name[locale];
      host.append(el);
      return el;
    });
    const tell = () =>
      spots.forEach(({ key }, i) => {
        names.current[i].children[1].textContent = new Intl.DateTimeFormat(dateTag(locale), { hour: "2-digit", minute: "2-digit", timeZone: CITIES[key].zone }).format(new Date());
      });
    tell();
    const timer = setInterval(tell, 15_000);
    return () => {
      clearInterval(timer);
      host.replaceChildren();
    };
  }, [labels, locale, spots]);

  const seen = useMemo(() => ({ p: new THREE.Vector3(), n: new THREE.Vector3(), c: new THREE.Vector3() }), []);
  useFrame(({ clock, camera, size, gl }) => {
    const t = reduced ? 3 : clock.elapsedTime;
    points.material.uniforms.uTime.value = t;
    points.material.uniforms.uSize.value = size.height * 0.62 * gl.getPixelRatio();
    for (const w of ways) w.material.uniforms.uTime.value = t;
    if (own) own.material.uniforms.uTime.value = t;

    const earth = group.current;
    if (!earth) return;
    const taken: [number, number, number, number][] = [];
    spots.forEach(({ at }, i) => {
      const el = names.current[i];
      if (!el) return;
      const { p, n, c } = seen;
      earth.localToWorld(p.copy(at));
      n.copy(p).normalize();
      const facing = n.dot(c.copy(camera.position).sub(p).normalize());
      p.project(camera);
      const x = ((p.x + 1) / 2) * size.width;
      const y = ((1 - p.y) / 2) * size.height;
      const [w, h] = [el.offsetWidth, el.offsetHeight];
      // To the outer side of its light, away from the middle of the globe.
      let left = x < size.width / 2 ? x - w - 12 : x + 12;
      if (left < 2) left = x + 12;
      else if (left + w > size.width - 2) left = x - w - 12;
      const free = !taken.some((o) => left < o[2] + 6 && left + w > o[0] - 6 && y - h / 2 < o[3] + 2 && y + h / 2 > o[1] - 2);
      const clear = facing > 0.24 && free;
      if (clear) taken.push([left, y - h / 2, left + w, y + h / 2]);
      el.style.opacity = clear ? "1" : "0";
      el.style.transform = `translate(${left.toFixed(1)}px, ${(y - h / 2).toFixed(1)}px)`;
    });
  });

  return (
    <group ref={group}>
      {ways.map((w) => (
        <mesh key={w.key} geometry={w.geometry} material={w.material} />
      ))}
      {own && <mesh geometry={own.geometry} material={own.material} />}
      <points geometry={points.geometry} material={points.material} />
    </group>
  );
}
