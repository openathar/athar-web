"use client";

import { useEffect, type MutableRefObject } from "react";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";

/** Programmatischer Zugriff auf den Zoom — fuer die Buttons neben der Szene. */
export type ZoomApi = { zoom: (factor: number) => void; reset: () => void; /** Turns until this direction of the world faces the viewer. */ face: (to: THREE.Vector3) => void };

export type ZoomLabels = {
  zoomIn: string;
  zoomOut: string;
  zoomReset: string;
  zoomHint: string;
};

/**
 * Orbit-Steuerung fuer Globus und Mond — gleiche Regeln in beiden Ansichten,
 * damit sie sich gleich anfuehlen:
 *
 *  - Ziehen dreht, Zwei-Finger-Pinch und Strg/⌘ + Scroll zoomen. Ein normales
 *    Scrollrad zoomt NICHT: Sonst blieb man beim Herunterscrollen der Seite im
 *    Globus haengen. Senkrechtes Wischen auf dem Handy scrollt die Seite.
 *  - Die Buttons (apiRef) fahren weich auf die Zielposition.
 *  - `drift`: in Ruhe pendelt die Kamera sehr langsam um ihren Ort.
 *  - Zuruecksetzen faehrt zur Startansicht, die die Szene in homeRef ablegt.
 */
export function ZoomableControls({
  apiRef,
  homeRef,
  min,
  max,
  rotateSpeed = 0.35,
  polarRange = 0.35,
  drift = false,
}: {
  apiRef: MutableRefObject<ZoomApi | null>;
  homeRef?: MutableRefObject<THREE.Vector3 | null>;
  min: number;
  max: number;
  rotateSpeed?: number;
  polarRange?: number;
  drift?: boolean;
}) {
  const { camera, gl } = useThree();

  useEffect(() => {
    const controls = new OrbitControls(camera, gl.domElement);
    controls.enableZoom = true;
    controls.enablePan = false;
    controls.zoomSpeed = 0.7;
    controls.minDistance = min;
    controls.maxDistance = max;
    controls.rotateSpeed = rotateSpeed;
    controls.minPolarAngle = Math.PI / 2 - polarRange;
    controls.maxPolarAngle = Math.PI / 2 + polarRange;
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    // Nach dem Konstruktor: OrbitControls setzt touch-action selbst auf none.
    gl.domElement.style.touchAction = "pan-y";

    const initial = camera.position.clone();
    let goal: THREE.Vector3 | null = null;
    let restFrom = performance.now() + 6000;
    let last = performance.now();


    apiRef.current = {
      zoom(factor) {
        const base = (goal ?? camera.position).clone();
        base.setLength(THREE.MathUtils.clamp(base.length() * factor, min, max));
        goal = base;
      },
      reset() {
        goal = (homeRef?.current ?? initial).clone();
      },
      face(to) {
        const up = THREE.MathUtils.clamp(Math.asin(to.clone().normalize().y), -polarRange * 0.9, polarRange * 0.9);
        const flat = Math.atan2(to.x, to.z);
        goal = new THREE.Vector3(Math.sin(flat) * Math.cos(up), Math.sin(up), Math.cos(flat) * Math.cos(up)).setLength(camera.position.length());
        homeRef?.current?.copy(goal);
        restFrom = performance.now() + 9000;
      },
    };

    const host = gl.domElement.parentElement;
    const onWheel = (e: WheelEvent) => {
      if (!e.ctrlKey && !e.metaKey) e.stopPropagation();
      else goal = null;
    };
    host?.addEventListener("wheel", onWheel, { capture: true });
    const onDown = () => {
      goal = null;
      restFrom = Infinity;
    };
    const onUp = () => {
      restFrom = performance.now() + 4000;
    };
    gl.domElement.addEventListener("pointerdown", onDown);

    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);

    const from = new THREE.Spherical();
    const to = new THREE.Spherical();
    let raf = 0;
    const tick = (now = performance.now()) => {
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      if (goal) {
        // Um die Kugel herum, nie durch sie hindurch, und auf dem kuerzeren Weg.
        from.setFromVector3(camera.position);
        to.setFromVector3(goal);
        const k = 1 - Math.exp(-dt * 3.2);
        const way = ((((to.theta - from.theta + Math.PI) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2)) - Math.PI;
        from.theta += way * k;
        from.phi += (to.phi - from.phi) * k;
        from.radius += (to.radius - from.radius) * k;
        camera.position.setFromSpherical(from);
        if (camera.position.distanceTo(goal) < 0.002) {
          camera.position.copy(goal);
          goal = null;
        }
      }
      controls.autoRotate = drift && !goal && now > restFrom;
      // There and back within a minute, some 8° to either side.
      controls.autoRotateSpeed = 0.14 * Math.cos((now - restFrom) / 9500);
      controls.update(dt);
      raf = requestAnimationFrame(tick);
    };
    tick();

    return () => {
      cancelAnimationFrame(raf);
      host?.removeEventListener("wheel", onWheel, { capture: true });
      gl.domElement.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      apiRef.current = null;
      controls.dispose();
    };
  }, [camera, gl, apiRef, homeRef, min, max, rotateSpeed, polarRange, drift]);

  return null;
}

/** + / − / Zuruecksetzen, unten am Rand der Buehne. */
export function ZoomButtons({
  labels,
  onZoom,
  onReset,
}: {
  labels: ZoomLabels;
  onZoom: (factor: number) => void;
  onReset: () => void;
}) {
  const btn =
    "mono flex h-10 w-10 items-center justify-center rounded-full border border-rule bg-paper/70 text-lg leading-none text-ink backdrop-blur transition hover:border-accent hover:text-accent";
  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-3 z-10 flex items-end justify-end gap-4 sm:justify-between px-2">
      <p className="mono hidden max-w-[16rem] sm:block text-[11px] leading-snug text-muted">
        {labels.zoomHint}
      </p>
      <div className="pointer-events-auto flex gap-2" dir="ltr">
        <button type="button" className={btn} onClick={() => onZoom(1 / 1.45)} aria-label={labels.zoomIn}>
          +
        </button>
        <button type="button" className={btn} onClick={() => onZoom(1.45)} aria-label={labels.zoomOut}>
          −
        </button>
        <button type="button" className={btn} onClick={onReset} aria-label={labels.zoomReset}>
          ⟲
        </button>
      </div>
    </div>
  );
}
