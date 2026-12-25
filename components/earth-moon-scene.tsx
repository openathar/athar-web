"use client";

import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useLoader, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { ZoomableControls, type ZoomApi } from "~/components/cosmos-controls";
import { GlobeCities, onGlobe } from "~/components/globe-cities";
import type { Locale } from "~/lib/i18n";
import { useReducedMotion } from "~/lib/use-reduced-motion";

/**
 * Erde und Mond, sehr zurueckhaltende Eigenbewegung.
 *
 * Bewegung respektiert Reduced-Motion (dann steht alles still) und pausiert
 * zudem, solange der Zeiger die Szene bedient — die Oberflaeche wandert beim
 * Zielen nicht unter dem Cursor weg. Ein Klick direkt nach einer Ziehgeste
 * (inkl. Kamera-Nachlauf) zaehlt nie als Ortswahl, damit Drehen niemals
 * versehentlich einen Ort setzt.
 *
 * Echte Texturen (NASA-Daten, Solar System Scope, CC BY 4.0 — siehe
 * public/textures/README.md), lokal ausgeliefert: kein Fremd-Server erfaehrt
 * vom Besucher. Die Tag/Nacht-Grenze ist berechnet, nicht gemalt: Der
 * Sonnenstand kommt aus `lib/astro-earth.ts`, und die Erde ist beim Laden so
 * gedreht, dass der Sub-Sonnenpunkt wirklich in Richtung Sonne zeigt. Auf der
 * Nachtseite leuchten die Staedte aus der echten Nachtkarte.
 *
 * Der Mond ist physisch ehrlich: Er wird von derselben Sonne beleuchtet wie
 * die Erde und startet auf seiner Umlaufbahn beim realen Elongationswinkel
 * der aktuellen Phase. Die sichtbare Lichtgestalt ergibt sich dadurch aus
 * der Geometrie — nicht aus einem gemalten Schein.
 */

const EARTH_R = 1.3;
const MOON_R = EARTH_R / 3.67; // echtes Groessenverhaeltnis
const MOON_DIST = EARTH_R * 1.65; // kuenstlerisch verkuerzt (echt ~30 Erddurchmesser)
// Orbit-Ebene um ~40° gegen die Kamera gekippt: Der Mond rutscht am hinteren
// Bahnpunkt sichtbar ueber den Erdrand, statt sich zu verdecken — wie eine
// schraege Sicht auf die Ekliptik.
const ORBIT_TILT = (40 * Math.PI) / 180;
// Ein Umlauf in ~4 Minuten — stark beschleunigt, aber die echte Richtung.
const ORBIT_RATE = (Math.PI * 2) / 240;

// Die Erde fuellt das Bild; der Mond darf an den Seiten kurz hinausziehen, im schmalen Fenster ganz.
const HALF_WIDTH = { wide: EARTH_R * 1.62, tall: EARTH_R * 1.12 };
const SCENE_HALF_HEIGHT = EARTH_R * 1.2;

const TEX = {
  earthDay: "/textures/2k_earth_daymap.jpg",
  earthNight: "/textures/2k_earth_nightmap.jpg",
  earthClouds: "/textures/2k_earth_clouds.jpg",
  earthSpecular: "/textures/earth_specular_2048.jpg",
  moon: "/textures/2k_moon.jpg",
};

type Pick = { lat: number; lon: number } | null;

const EARTH_VERT = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vWorldNormal;
  varying vec3 vWorldPosition;
  void main() {
    vUv = uv;
    vWorldNormal = normalize(mat3(modelMatrix) * normal);
    vWorldPosition = (modelMatrix * vec4(position, 1.0)).xyz;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const EARTH_FRAG = /* glsl */ `
  uniform sampler2D uDay;
  uniform sampler2D uNight;
  uniform sampler2D uSpecular;
  uniform vec3 uSunDir;
  uniform float uTime;
  varying vec2 vUv;
  varying vec3 vWorldNormal;
  varying vec3 vWorldPosition;

  void main() {
    vec3 n = normalize(vWorldNormal);
    vec3 sun = normalize(uSunDir);
    float d = dot(n, sun);

    vec3 day = texture2D(uDay, vUv).rgb;
    vec3 night = texture2D(uNight, vUv).rgb;

    // Weiche Daemmerung ueber den Terminator (Sonnenhoehe ~ -12° bis +20°).
    float dayFactor = smoothstep(-0.15, 0.25, d);

    // Nachtseite: Staedtelichter aus der echten Nachtkarte, aufgehellt, und das Land noch eben zu ahnen.
    // Die Lichter der Staedte flimmern leicht, jedes fuer sich.
    vec2 cell = floor(vUv * vec2(900.0, 450.0));
    float own = fract(sin(dot(cell, vec2(127.1, 311.7))) * 43758.5453);
    night *= 1.0 + 0.45 * sin(uTime * (0.8 + 2.2 * own) + own * 40.0) * smoothstep(0.12, 0.5, night.r);
    vec3 color = mix(night * 3.0 + day * 0.32, day, dayFactor);

    // Wo gerade die Sonne auf- oder untergeht, liegt ein warmer Saum.
    color += vec3(1.0, 0.42, 0.16) * exp(-pow((d - 0.05) / 0.11, 2.0)) * 0.06;

    // Ozean-Glanz nur auf der Tagseite (specular map = Meere).
    vec3 viewDir = normalize(cameraPosition - vWorldPosition);
    vec3 halfDir = normalize(sun + viewDir);
    float spec = texture2D(uSpecular, vUv).r;
    float specular = spec * pow(max(dot(n, halfDir), 0.0), 24.0) * dayFactor;
    color += vec3(1.0, 0.97, 0.88) * specular * 0.5;

    gl_FragColor = vec4(color, 1.0);
  }
`;

// Echte Atmosphaere als Fresnel-Glow (BackSide, additiv): An der Kante des
// Planeten streift der Blick die Lufthuelle — dort leuchtet sie auf, zur
// Mitte hin blendet sie aus. Sieht nach Raum aus statt nach Folie.
const ATMO_VERT = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vWorld;
  void main() {
    vWorld = normalize(mat3(modelMatrix) * normal);
    vNormal = normalize(normalMatrix * normal);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const ATMO_FRAG = /* glsl */ `
  uniform vec3 uSunDir;
  varying vec3 vNormal;
  varying vec3 vWorld;
  void main() {
    float intensity = pow(max(0.0, 0.62 - dot(vNormal, vec3(0.0, 0.0, 1.0))), 3.5);
    intensity *= 0.35 + 0.9 * smoothstep(-0.35, 0.6, dot(normalize(vWorld), normalize(uSunDir)));
    gl_FragColor = vec4(0.38, 0.62, 1.0, 1.0) * intensity;
  }
`;

function Earth({
  sunDir,
  onPick,
  pickedMarker,
  reduced,
  labels,
  locale,
}: {
  sunDir: [number, number, number];
  onPick: (p: Pick) => void;
  pickedMarker: Pick;
  reduced: boolean;
  labels: React.RefObject<HTMLDivElement | null>;
  locale: Locale;
}) {
  const earthGroup = useRef<THREE.Group>(null);
  const cloudsRef = useRef<THREE.Mesh>(null);
  const markerRef = useRef<THREE.Mesh>(null);
  const { gl } = useThree();
  // Eigenbewegung pausiert, solange der Zeiger die Szene anfuehrt oder
  // zieht — sonst wandert die Oberflaeche beim Zielen unter dem Cursor weg.
  // Und: Zeitstempel der letzten Ziehgeste, damit ein Klick direkt danach
  // (inkl. Damping-Nachlauf) nie als Ortswahl zaehlt.
  const pausedRef = useRef(false);
  const lastGestureRef = useRef(0);
  const downPos = useRef<[number, number] | null>(null);
  const movedRef = useRef(false);
  const resumeTimer = useRef<number | null>(null);

  useEffect(() => {
    const el = gl.domElement;
    const pause = () => {
      pausedRef.current = true;
      if (resumeTimer.current !== null) {
        clearTimeout(resumeTimer.current);
        resumeTimer.current = null;
      }
    };
    const scheduleResume = () => {
      if (resumeTimer.current !== null) clearTimeout(resumeTimer.current);
      resumeTimer.current = window.setTimeout(() => {
        pausedRef.current = false;
        resumeTimer.current = null;
      }, 2500);
    };
    const onDown = (e: PointerEvent) => {
      downPos.current = [e.clientX, e.clientY];
      movedRef.current = false;
      pause();
    };
    const onMove = (e: PointerEvent) => {
      if (e.buttons === 0 || !downPos.current) return;
      const [x, y] = downPos.current;
      if (Math.hypot(e.clientX - x, e.clientY - y) > 6) {
        movedRef.current = true;
        lastGestureRef.current = performance.now();
        pause();
      }
    };
    const onUp = () => {
      // Nur das Loslassen einer echten Ziehgeste zaehlt als Geste — ein
      // reiner Klick (down/up ohne Weg) darf die Ortswahl nicht blockieren.
      if (movedRef.current) lastGestureRef.current = performance.now();
      downPos.current = null;
      scheduleResume();
    };
    const onLeave = () => scheduleResume();
    el.addEventListener("pointerdown", onDown);
    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerup", onUp);
    el.addEventListener("pointerleave", onLeave);
    return () => {
      el.removeEventListener("pointerdown", onDown);
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerup", onUp);
      el.removeEventListener("pointerleave", onLeave);
      if (resumeTimer.current !== null) clearTimeout(resumeTimer.current);
    };
  }, [gl]);

  const [day, night, clouds, specular] = useLoader(THREE.TextureLoader, [
    TEX.earthDay,
    TEX.earthNight,
    TEX.earthClouds,
    TEX.earthSpecular,
  ]);

  useEffect(() => {
    // Die Texturen koennen schon auf der Karte sein: ohne needsUpdate bliebe die Erde dann taghell.
    for (const t of [day, night, clouds, specular]) {
      t.colorSpace = THREE.SRGBColorSpace;
      t.needsUpdate = true;
    }
  }, [day, night, clouds, specular]);

  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: {
          uDay: { value: day },
          uNight: { value: night },
          uSpecular: { value: specular },
          uSunDir: { value: new THREE.Vector3(...sunDir) },
          uTime: { value: 0 },
        },
        vertexShader: EARTH_VERT,
        fragmentShader: EARTH_FRAG,
      }),
    [day, night, specular],
  );

  // Echte Atmosphaere als Fresnel-Glow (BackSide, additiv): leuchtet nur an
  // der Planetenkante, wo der Blick die Lufthuelle streift.
  const atmoMaterial = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: { uSunDir: { value: new THREE.Vector3(1, 0, 0) } },
        vertexShader: ATMO_VERT,
        fragmentShader: ATMO_FRAG,
        side: THREE.BackSide,
        blending: THREE.AdditiveBlending,
        transparent: true,
        depthWrite: false,
      }),
    [],
  );
  // Gemeinsames Material fuer den Markierungs-Punkt und seinen Ring — so
  // pulsiert beides im selben Takt (eine Opacity fuer beide Meshes).
  const markerMat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: "#d4a95f",
        transparent: true,
        side: THREE.DoubleSide,
        depthWrite: false,
      }),
    [],
  );

  useEffect(() => {
    material.uniforms.uSunDir.value.set(sunDir[0], sunDir[1], sunDir[2]);
    atmoMaterial.uniforms.uSunDir.value.set(sunDir[0], sunDir[1], sunDir[2]);
  }, [material, atmoMaterial, sunDir]);

  // Beim Laden so drehen, dass der Sub-Sonnenpunkt in Richtung Sonne zeigt —
  // die Tag/Nacht-Grenze liegt damit geografisch richtig auf den Kontinenten.
  useEffect(() => {
    if (!earthGroup.current) return;
    const local = new THREE.Vector3(sunDir[0], sunDir[1], -sunDir[2]);
    const target = new THREE.Vector3(sunDir[0], sunDir[1], sunDir[2]);
    const a = Math.atan2(local.z, local.x);
    const b = Math.atan2(target.z, target.x);
    earthGroup.current.rotation.y = a - b;
  }, [sunDir]);

  function onEarthClick(e: any) {
    e.stopPropagation();
    if (!e.point || !earthGroup.current) return;
    // Direkt nach einer Ziehgeste (inkl. Damping-Nachlauf der Kamera) ist ein
    // Klick fast immer das Loslassen der Geste, keine Ortswahl — ignorieren.
    if (performance.now() - lastGestureRef.current < 350) return;
    // Zieh-Gesten (Drehen der Kamera) enden mit einem Klick-Event — erst ab
    // einer deutlichen Bewegung wird daraus ein echter Klick, sonst waehlt jede
    // Drehbewegung versehentlich einen Punkt aus. Echte Mausklicks bewegen
    // sich beim Druecken/Loslassen um ein paar Pixel — 20px trennt Klick von
    // bewusstem Ziehen.
    if (e.delta > 20) return;
    const local = earthGroup.current.worldToLocal(e.point.clone()).normalize();
    const lat = Math.asin(local.y) * (180 / Math.PI);
    const lon = Math.atan2(-local.z, local.x) * (180 / Math.PI);
    onPick({ lat: Math.round(lat * 10) / 10, lon: Math.round(lon * 10) / 10 });
  }

  useFrame((_, delta) => {
    // Die Erde selbst bleibt stehen, sonst wanderte die Tag/Nacht-Grenze ueber die falschen Laender;
    // herum faehrt die Kamera (cosmos-controls.tsx).
    if (!reduced) material.uniforms.uTime.value += delta;
    if (cloudsRef.current && !reduced && !pausedRef.current) cloudsRef.current.rotation.y += delta * 0.006;

    if (markerRef.current && pickedMarker && earthGroup.current) {
      const lat = (pickedMarker.lat * Math.PI) / 180;
      const lon = (pickedMarker.lon * Math.PI) / 180;
      const r = EARTH_R * 1.01;
      const local = new THREE.Vector3(
        r * Math.cos(lat) * Math.cos(lon),
        r * Math.sin(lat),
        -r * Math.cos(lat) * Math.sin(lon),
      );
      // Marker ist Kind von earthGroup → Position in dessen lokalem
      // Koordinatensystem (nicht worldToLocal — das wuerde doppelt
      // transformieren und den Punkt aus dem Bild werfen).
      markerRef.current.position.copy(local);
      // Ring tangential zur Oberflaeche ausrichten (lokale +Z = Normale).
      markerRef.current.quaternion.setFromUnitVectors(
        new THREE.Vector3(0, 0, 1),
        local.clone().normalize(),
      );
      // Pulsieren: Punkt und Ring atmen gemeinsam in Groesse und Deckkraft —
      // zurueckhaltend, damit der Punkt sichtbar bleibt, ohne zu dominieren.
      // Bei Reduced-Motion steht auch das still.
      const beat = reduced ? 0 : performance.now() * 0.005;
      const pulse = 0.7 + 0.3 * Math.sin(beat);
      markerMat.opacity = pulse;
      markerRef.current.scale.setScalar(1 + 0.15 * Math.sin(beat));
      markerRef.current.visible = true;
    } else if (markerRef.current) {
      markerRef.current.visible = false;
    }
  });

  return (
    <group ref={earthGroup} position={[0, 0, 0]}>
      <mesh material={material} onClick={onEarthClick}>
        <sphereGeometry args={[EARTH_R, 96, 96]} />
      </mesh>
      <mesh ref={cloudsRef} scale={1.012}>
        <sphereGeometry args={[EARTH_R, 64, 64]} />
        <meshStandardMaterial
          map={clouds}
          alphaMap={clouds}
          transparent
          depthWrite={false}
          roughness={1}
          metalness={0}
        />
      </mesh>
      {/* Atmosphaere als Fresnel-Glow — nur die Kante leuchtet */}
      <mesh material={atmoMaterial} scale={1.06}>
        <sphereGeometry args={[EARTH_R, 64, 64]} />
      </mesh>

      <GlobeCities radius={EARTH_R} place={pickedMarker} labels={labels} locale={locale} reduced={reduced} />

      {/* Markierung fuer den gewaehlten Ort — minimaler pulsierender Punkt */}
      <group ref={markerRef} visible={false}>
        <mesh material={markerMat}>
          <sphereGeometry args={[0.018, 12, 12]} />
        </mesh>
        <mesh material={markerMat}>
          <ringGeometry args={[0.04, 0.05, 32]} />
        </mesh>
      </group>
    </group>
  );
}

/**
 * Mond auf schraeger Umlaufbahn. Startwinkel = reale Elongation der aktuellen
 * Phase (0° = Neumond in Sonnenrichtung, 180° = Vollmond opposite der Sonne).
 * Beleuchtung kommt von derselben Sonnenlichtquelle wie die Erde — die
 * sichtbare Phase ist Geometrie, kein Effekt.
 */
function Moon({
  sunDir,
  moonPhaseAngle,
  reduced,
}: {
  sunDir: [number, number, number];
  moonPhaseAngle: number;
  reduced: boolean;
}) {
  const spinRef = useRef<THREE.Group>(null);
  const moonRef = useRef<THREE.Mesh>(null);
  const moonTex = useLoader(THREE.TextureLoader, TEX.moon);

  useEffect(() => {
    moonTex.colorSpace = THREE.SRGBColorSpace;
    moonTex.needsUpdate = true;
  }, [moonTex]);

  // Startwinkel: Winkel der Sonnenrichtung in der Orbit-Ebene + Elongation.
  const startAngle = useMemo(() => {
    const sunAngle = Math.atan2(-sunDir[2], sunDir[0]);
    return sunAngle + (moonPhaseAngle * Math.PI) / 180;
    // Nur der Startwert soll festgehalten werden.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const angleRef = useRef(startAngle);

  useFrame((_, delta) => {
    if (!reduced) angleRef.current += delta * ORBIT_RATE;
    if (spinRef.current) spinRef.current.rotation.y = angleRef.current;
    if (moonRef.current && !reduced) moonRef.current.rotation.y += delta * 0.045;
  });

  return (
    <group rotation-x={-ORBIT_TILT}>
      <group ref={spinRef}>
        <mesh ref={moonRef} position={[MOON_DIST, 0, 0]}>
          <sphereGeometry args={[MOON_R, 64, 64]} />
          <meshStandardMaterial
            map={moonTex}
            bumpMap={moonTex}
            bumpScale={0.08}
            roughness={1}
            metalness={0}
            // Erdschein: die Nachtseite des Mondes ist nie ganz schwarz, die
            // Erde leuchtet sie matt blau an. Ohne das ist die Sichel ein
            // schwarzes Loch, obwohl man am echten Himmel die Scheibe sieht.
            emissive="#7f93b4"
            emissiveMap={moonTex}
            emissiveIntensity={0.16}
          />
        </mesh>
      </group>
    </group>
  );
}

function Scene({
  sunDir,
  moonPhaseAngle,
  reduced,
  onPick,
  pickedMarker,
  labels,
  locale,
}: {
  sunDir: [number, number, number];
  moonPhaseAngle: number;
  reduced: boolean;
  onPick: (p: Pick) => void;
  pickedMarker: Pick;
  labels: React.RefObject<HTMLDivElement | null>;
  locale: Locale;
}) {
  return (
    <>
      {/* Eine Sonne fuer beide Koerper — deshalb stimmt die Mondphase. */}
      <directionalLight position={[sunDir[0] * 12, sunDir[1] * 12, sunDir[2] * 12]} intensity={2.4} color="#fff6e8" />
      <ambientLight intensity={0.05} />
      {/* Fixsterne weit draussen — rotieren nicht mit, geben Parallaxe */}
      <SceneStars />
      <Earth sunDir={sunDir} onPick={onPick} pickedMarker={pickedMarker} reduced={reduced} labels={labels} locale={locale} />
      <Moon sunDir={sunDir} moonPhaseAngle={moonPhaseAngle} reduced={reduced} />
    </>
  );
}

/** Ruhiges Fixsternfeld als Kugelschale weit ausserhalb der Szene. */
export function SceneStars() {
  const positions = useMemo(() => {
    const count = 900;
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const r = 24 + Math.random() * 20;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      arr[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      arr[i * 3 + 1] = r * Math.cos(phi);
      arr[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
    }
    return arr;
  }, []);

  return (
    <points>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        size={0.09}
        color="#cfe0ff"
        sizeAttenuation
        transparent
        opacity={0.75}
        depthWrite={false}
      />
    </points>
  );
}

/**
 * Setzt die Kameradistanz so, dass die Erde bei jeder Canvas-Groesse das Bild fuellt — berechnet aus dem
 * tatsaechlichen Seitenverhaeltnis, nicht aus einem geratenen Fixwert.
 *
 * Passt die Kamera nur beim ersten Einhängen und bei echten
 * Groessenaenderungen an (Schlüssel aus Breite x Höhe): Ein Re-Render des
 * Baums — z.B. nach einer Ortswahl — darf die vom Nutzer gedrehte Kamera
 * niemals auf die Startposition zuruecksetzen. (R3F reicht `size` als neues
 * Objekt durch, daher der Vergleich über primitive Werte statt Identität.)
 */
function FitCamera({ homeRef }: { homeRef: React.MutableRefObject<THREE.Vector3 | null> }) {
  const camera = useThree((s) => s.camera);
  const width = useThree((s) => s.size.width);
  const height = useThree((s) => s.size.height);
  const fitted = useRef<string | null>(null);
  useEffect(() => {
    const key = `${width}x${height}`;
    if (fitted.current === key) return;
    fitted.current = key;
    const cam = camera as THREE.PerspectiveCamera;
    const aspect = width / height;
    const vFovRad = (cam.fov * Math.PI) / 180;
    const hFovRad = 2 * Math.atan(Math.tan(vFovRad / 2) * aspect);

    const distForWidth = (aspect < 0.95 ? HALF_WIDTH.tall : HALF_WIDTH.wide) / Math.tan(hFovRad / 2);
    const distForHeight = (SCENE_HALF_HEIGHT * 1.04) / Math.tan(vFovRad / 2);
    const dist = Math.max(distForWidth, distForHeight);

    // Die Richtung behalten, falls die Kamera schon zu einem Ort gefahren ist.
    if (homeRef.current) camera.position.setLength(dist);
    else camera.position.set(0, dist * 0.09, dist);
    camera.lookAt(0, 0, 0);
    cam.updateProjectionMatrix();
    homeRef.current = camera.position.clone();
  }, [camera, width, height, homeRef]);
  return null;
}

export function EarthMoonScene({
  onPick,
  moonPhaseAngle,
  pickedMarker,
  apiRef,
  locale,
}: {
  onPick: (p: Pick) => void;
  moonPhaseAngle: number;
  pickedMarker: Pick;
  apiRef: React.MutableRefObject<ZoomApi | null>;
  locale: Locale;
}) {
  const labels = useRef<HTMLDivElement>(null);
  const homeRef = useRef<THREE.Vector3 | null>(null);
  const hostRef = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const [sunDir, setSunDir] = useState<[number, number, number]>([1, 0.15, 0.3]);
  const reduced = useReducedMotion();

  useEffect(() => {
    if (!hostRef.current) return;
    const obs = new IntersectionObserver(
      (entries) => { if (entries[0].isIntersecting) setVisible(true); },
      { rootMargin: "300px 0px" },
    );
    obs.observe(hostRef.current);
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    if (!visible) return;
    let cancelled = false;
    import("~/lib/astro-earth").then(({ sunlightDirection }) => {
      if (!cancelled) setSunDir(sunlightDirection(new Date()));
    });
    return () => { cancelled = true; };
  }, [visible]);

  // Ein neuer Ort dreht den Globus zu sich, ein wenig zur Sonne hin, damit auch die Tagseite ins Bild kommt.
  // Die Erde ist zur Sonne gedreht (siehe Earth), deshalb dieselbe Drehung hier.
  const [lat, lon] = [pickedMarker?.lat, pickedMarker?.lon];
  useEffect(() => {
    if (!visible || lat === undefined || lon === undefined) return;
    const spin = Math.atan2(-sunDir[2], sunDir[0]) - Math.atan2(sunDir[2], sunDir[0]);
    const to = onGlobe(lat, lon, 1).applyAxisAngle(new THREE.Vector3(0, 1, 0), spin);
    const sun = new THREE.Vector3(...sunDir);
    const turn = Math.atan2(to.z * sun.x - to.x * sun.z, to.x * sun.x + to.z * sun.z);
    to.applyAxisAngle(new THREE.Vector3(0, 1, 0), THREE.MathUtils.clamp(turn, -0.2, 0.2));
    // Die Steuerung haengt sich erst mit der Szene ein.
    let tries = 0;
    const timer = setInterval(() => {
      if (apiRef.current) apiRef.current.face(to);
      if (apiRef.current || ++tries > 60) clearInterval(timer);
    }, 100);
    return () => clearInterval(timer);
  }, [visible, lat, lon, sunDir, apiRef]);

  // Memoized: Ein inline-Objekt bekäme bei jedem Re-Render (z.B. nach einer
  // Ortswahl) eine neue Identität — R3F würde die Kameraposition daraufhin
  // neu anwenden und die Ansicht auf die Startposition zurücksetzen, obwohl
  // der Nutzer gerade gedreht hat. So bleibt die Kamera, wo sie ist.
  const cameraSettings = useMemo(
    () => ({ position: [0, 1, 12] as [number, number, number], fov: 32 }),
    [],
  );

  return (
    <div ref={hostRef} className="relative h-[min(108vw,72svh)] w-full cursor-grab active:cursor-grabbing sm:h-[84svh] sm:max-h-[860px] sm:min-h-[460px]">
      {visible && (
        <Canvas camera={cameraSettings} dpr={[1, 1.5]}>
          <FitCamera homeRef={homeRef} />
          <Suspense fallback={null}>
            <Scene
              sunDir={sunDir}
              moonPhaseAngle={moonPhaseAngle}
              reduced={reduced}
              onPick={onPick}
              pickedMarker={pickedMarker}
              labels={labels}
              locale={locale}
            />
          </Suspense>
          <ZoomableControls apiRef={apiRef} homeRef={homeRef} min={2.8} max={26} drift={!reduced} />
        </Canvas>
      )}
      <div ref={labels} className="gl-names" dir="ltr" aria-hidden />
    </div>
  );
}
