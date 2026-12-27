"use client";

import { useEffect, useRef, useState } from "react";
import type { SiteProduct } from "./site.js";

/**
 * Die bewegte Form aus dem Kopf der Produktseiten von viere.tech: der Torus der Plattform und das
 * Linienbündel von Relais. Rechnung, Striche und Tempo wie `torus` und `buendel` in
 * website/Frontend/formen.js, nur ohne Reaktion auf Maus und Scrollen. Beide laufen nach der Uhr,
 * deshalb steht die Form nach dem Wechsel von der Website so da wie zuvor.
 *
 * Gezeichnet wird nur, solange die Form zu sehen ist und der Tab vorn liegt. Bei
 * `prefers-reduced-motion: reduce` steht sie still, und die Pause-Schaltfläche entfällt. Linien in
 * `currentColor`, die Auswahl in `--color-primary`, Maße in `@viere/ui/drawing.css`.
 */

const { cos, sin, min, max } = Math;
const TAU = 2 * Math.PI;
/** Standbild bei reduzierter Bewegung: ein Zeitpunkt, zu dem beide Formen gut stehen. */
const STILL_MS = 5200;
/** Die Linien werden nach Tiefe auf so viele Striche verteilt: hinten blass, vorn kräftig. */
const DEPTHS = 7;

type Point = readonly [number, number, number];
type Figure = {
  lines: Point[][];
  accent: Point[];
  /** Punkt im Raum auf die Fläche; der dritte Wert ist die Tiefe von -1 (vorn) bis 1 (hinten). */
  place: (point: Point) => Point;
  back: number;
  front: number;
};

const mix = (a: number, b: number, t: number): number => a + (b - a) * t;
/** n Stücke mit beiden Enden. */
const open = <T,>(n: number, at: (t: number) => T): T[] => Array.from({ length: n + 1 }, (_, i) => at(i / n));
/** Einmal herum, ohne das doppelte Ende. */
const round = <T,>(n: number, at: (t: number) => T): T[] => Array.from({ length: n }, (_, i) => at(i / n));

function rotate([x, y, z]: Point, ax: number, ay: number, az: number): Point {
  const y1 = y * cos(ax) - z * sin(ax);
  const z1 = y * sin(ax) + z * cos(ax);
  const x1 = x * cos(ay) + z1 * sin(ay);
  return [x1 * cos(az) - y1 * sin(az), x1 * sin(az) + y1 * cos(az), z1 * cos(ay) - x * sin(ay)];
}

function torus(width: number, height: number, time: number): Figure {
  const tube = 0.4;
  const scale = min(width / 2.95, height / 2.1);
  const turn = time * 0.00016;
  const at = (u: number, v: number): Point => {
    const radius = 1 + tube * cos(v);
    return [radius * cos(u), radius * sin(u), tube * sin(v)];
  };
  return {
    lines: [
      ...round(76, (i) => open(40, (v) => at(i * TAU + turn, v * TAU))),
      ...round(22, (i) => open(170, (u) => at(u * TAU, i * TAU))),
    ],
    accent: open(160, (u) => at(u * TAU, 0.15 + 0.5 * sin(time * 0.0003))),
    place: (point) => {
      const [x, y, z] = rotate(point, 1.12, 0.3, 0.22);
      return [width / 2 + scale * x * 1.02, height / 2 + scale * y, z / 1.4];
    },
    back: 0.1,
    front: 0.72,
  };
}

function bundle(width: number, height: number, time: number): Figure {
  const count = 96;
  const scale = min(width / 3.95, height / 2.6);
  const end = (u: number, side: number): Point => [side * 1.5, cos(u), sin(u)];
  const line = (i: number): Point[] => {
    const angle = (i * TAU) / count + time * 0.00018;
    const from = end(angle, -1);
    const to = end(angle + 2.45, 1);
    return open(26, (t) => [mix(from[0], to[0], t), mix(from[1], to[1], t), mix(from[2], to[2], t)]);
  };
  return {
    lines: [...round(count, (t) => line(t * count)), ...[-1, 1].map((side) => open(120, (u) => end(u * TAU, side)))],
    accent: line((time * 0.0008) % count),
    place: (point) => {
      const [x, y, z] = rotate(point, 0.1, 0.42, -0.1);
      return [width / 2 + scale * x, height / 2 + scale * y, z];
    },
    back: 0.12,
    front: 0.78,
  };
}

const FIGURES: Record<SiteProduct, typeof torus> = { platform: torus, relais: bundle };

function draw(canvas: HTMLCanvasElement, product: SiteProduct, time: number): void {
  const context = canvas.getContext("2d");
  const { clientWidth: width, clientHeight: height } = canvas;
  if (!context || !width || !height) return;
  const density = min(2, window.devicePixelRatio || 1);
  const [pixelWidth, pixelHeight] = [Math.round(width * density), Math.round(height * density)];
  if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
    canvas.width = pixelWidth;
    canvas.height = pixelHeight;
  }
  // Jedes Mal gelesen, damit ein Wechsel zwischen hell und dunkel sofort ankommt.
  const style = getComputedStyle(canvas);
  const { lines, accent, place, back, front } = FIGURES[product](width, height, time);

  const paths = Array.from({ length: DEPTHS }, () => new Path2D());
  for (const line of lines) {
    let before: Point | null = null;
    let last = -1;
    for (const point of line) {
      const here = place(point);
      if (before) {
        const depth = min(DEPTHS - 1, max(0, Math.floor(((1 - (before[2] + here[2]) / 2) / 2) * DEPTHS)));
        if (depth !== last) paths[depth]?.moveTo(before[0], before[1]);
        paths[depth]?.lineTo(here[0], here[1]);
        last = depth;
      }
      before = here;
    }
  }

  context.setTransform(density, 0, 0, density, 0, 0);
  context.clearRect(0, 0, width, height);
  context.lineJoin = context.lineCap = "round";
  context.strokeStyle = style.color;
  context.lineWidth = 0.95;
  paths.forEach((path, i) => {
    context.globalAlpha = mix(back, front, (i / (DEPTHS - 1)) ** 1.4);
    context.stroke(path);
  });
  context.globalAlpha = 1;
  context.strokeStyle = style.getPropertyValue("--color-primary").trim() || style.color;
  context.lineWidth = 2.6;
  context.beginPath();
  for (const point of accent) {
    const [x, y] = place(point);
    context.lineTo(x, y);
  }
  context.stroke();
}

const PauseIcon = () => (
  <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false">
    <path d="M8 5v14M16 5v14" stroke="currentColor" strokeWidth="2" />
  </svg>
);

const PlayIcon = () => (
  <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false">
    <path d="M8 5v14l11-7Z" fill="currentColor" />
  </svg>
);

/**
 * Die bewegte Form mit Pause-Schaltfläche darunter, etwa unter dem Lead der Anmeldung
 * (`<SiteSplit aside={<ProductDrawing product="platform" />}>`).
 */
export function ProductDrawing({ product, className }: { product: SiteProduct; className?: string }) {
  const surface = useRef<HTMLCanvasElement>(null);
  /** Angehaltener Zeitpunkt; null, solange die Form der Uhr folgt. */
  const held = useRef<number | null>(null);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const canvas = surface.current;
    if (!canvas) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let visible = false;
    let frame = 0;

    const paint = () => {
      const now = Date.now() % 1e7;
      if (paused) held.current ??= now;
      else held.current = null;
      draw(canvas, product, reduced.matches ? STILL_MS : (held.current ?? now));
    };
    const tick = () => {
      frame = requestAnimationFrame(tick);
      paint();
    };
    const update = () => {
      const run = visible && !paused && !document.hidden && !reduced.matches;
      if (run && !frame) frame = requestAnimationFrame(tick);
      else if (!run) {
        cancelAnimationFrame(frame);
        frame = 0;
        paint();
      }
    };

    const seen = new IntersectionObserver((entries) => {
      visible = entries[entries.length - 1]?.isIntersecting ?? false;
      update();
    });
    // Im Stillstand muss auch ein Wechsel von Größe oder Farbschema neu zeichnen.
    const resized = new ResizeObserver(paint);
    const theme = new MutationObserver(paint);
    const scheme = window.matchMedia("(prefers-color-scheme: dark)");
    seen.observe(canvas);
    resized.observe(canvas);
    theme.observe(document.documentElement, { attributes: true });
    scheme.addEventListener("change", paint);
    reduced.addEventListener("change", update);
    document.addEventListener("visibilitychange", update);
    return () => {
      seen.disconnect();
      resized.disconnect();
      theme.disconnect();
      scheme.removeEventListener("change", paint);
      reduced.removeEventListener("change", update);
      document.removeEventListener("visibilitychange", update);
      cancelAnimationFrame(frame);
    };
  }, [product, paused]);

  const label = paused ? "Resume motion" : "Pause motion";
  return (
    <div className={className ? `vu-product-drawing ${className}` : "vu-product-drawing"}>
      <canvas ref={surface} aria-hidden="true" />
      <button
        type="button"
        className="vu-product-drawing-control"
        aria-label={label}
        title={label}
        onClick={() => setPaused((value) => !value)}
      >
        {paused ? <PlayIcon /> : <PauseIcon />}
      </button>
    </div>
  );
}
