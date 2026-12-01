"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import type { SiteProduct } from "./site.js";

/**
 * Die Grafik aus dem Kopf der Produktseiten von viere.tech: der Torus der Plattform
 * (platform.html) und die Kugel mit Modellwahl von Relais (relais.html). Geometrie, Striche und
 * Drehtempo wie in website/Frontend/drawings.js, so wie die Grafik beim Laden steht — die
 * Neigung und die wandernde Hervorhebung beim Scrollen entfallen, die Seiten der Apps scrollen
 * kaum. Die Kugel steht auf der Website still; hier dreht sie im Tempo der Schale aus
 * drawings.js, damit beide Produkte gleich wirken.
 *
 * Gedreht wird per requestAnimationFrame direkt am DOM, ohne React-Rendern, und nur, solange die
 * Grafik zu sehen ist und der Tab vorn liegt. Bei `prefers-reduced-motion: reduce` steht sie
 * still, und die Pause-Schaltfläche entfällt. Gestaltet über `@viere/ui/drawing.css`; Linien in
 * `currentColor`, die Auswahl in `--color-primary`.
 */

const TAU = 2 * Math.PI;
/** Etwa 30 Bilder je Sekunde wie auf der Website; mehr sieht man der langsamen Drehung nicht an. */
const FRAME_MS = 30;
/** Nach einem Hänger dreht sie weiter, statt zu springen. */
const MAX_STEP_MS = 100;

const round = (value: number): number => Math.round(value * 100) / 100;

/** Torus: Ring 0,87, Rohr 0,32, Achse senkrecht zur Ebene; Projektion wie in drawings.js. */
const project = (x: number, y: number, z: number): string =>
  `${round(300 + 155 * (0.86 * x + 0.5 * y))},${round(215 + 75 * (0.28 * x - 0.48 * y) - 145 * z)}`;
const STEPS = Array.from({ length: 181 }, (_, i) => (i * TAU) / 180);
/** Querschnitt des Rohrs je Schritt: Abstand von der Achse und Höhe. */
const TUBE = STEPS.map((v) => [0.87 + 0.32 * Math.cos(v), 0.32 * Math.sin(v)] as const);

/** Schnitte durch das Rohr; sie wandern beim Drehen um die Achse. */
const torusMeridians = (turn: number): string[] =>
  Array.from({ length: 32 }, (_, k) => {
    const u = (k * TAU) / 32 - turn;
    const cos = Math.cos(u);
    const sin = Math.sin(u);
    return TUBE.map(([radius, z]) => project(radius * cos, radius * sin, z)).join(" ");
  });

/** Ringe um die Achse: Die Drehung verschiebt nur ihren Anfangspunkt, also bleiben sie stehen. */
const TORUS_RINGS = Array.from({ length: 18 }, (_, k) => {
  const [radius, z] = [0.87 + 0.32 * Math.cos((k * TAU) / 18), 0.32 * Math.sin((k * TAU) / 18)];
  return STEPS.map((u) => project(radius * Math.cos(u), radius * Math.sin(u), z)).join(" ");
});
const TORUS_START = torusMeridians(0);

/**
 * Die Meridiane der Website, 82, 59 und 32 breit, sind Großkreise bei 0°, ±44° und ±67°; beim
 * Drehen um die Hochachse ändert sich nur ihre Breite. Mindestens ein Hauch, weil `rx="0"` die
 * Ellipse ausblendet, statt sie als Strich zu zeigen.
 */
const SPHERE_MERIDIANS = [82, 59, 32].flatMap((width) => {
  const angle = Math.acos(width / 82);
  return angle ? [angle, -angle] : [0];
});
const sphereMeridians = (turn: number): string[] =>
  SPHERE_MERIDIANS.map((angle) => String(round(Math.max(0.01, 82 * Math.abs(Math.cos(angle + turn))))));
const SPHERE_START = sphereMeridians(0);

/** Was sich dreht: Bogenmaß je Millisekunde wie in drawings.js und das Attribut der bewegten Linien. */
const SPIN: Record<SiteProduct, { rate: number; attribute: string; lines: (turn: number) => string[] }> = {
  platform: { rate: 0.00015, attribute: "points", lines: torusMeridians },
  relais: { rate: 0.00012, attribute: "rx", lines: sphereMeridians },
};

type ArtProps = { moving: RefObject<SVGGElement | null> };

/** Hervorgehoben ist der äußere Ring, wie auf der Website beim Laden. */
function PlatformArt({ moving }: ArtProps) {
  return (
    <svg viewBox="0 85 600 256" fill="none" aria-hidden="true" focusable="false">
      <g ref={moving} stroke="currentColor" strokeWidth=".65" strokeOpacity=".5">
        {TORUS_START.map((points, i) => (
          <polyline key={i} points={points} />
        ))}
      </g>
      {TORUS_RINGS.map((points, i) =>
        i === 0 ? (
          <polyline key={i} points={points} stroke="var(--color-primary)" strokeWidth="1.8" />
        ) : (
          <polyline key={i} points={points} stroke="currentColor" strokeWidth=".8" strokeOpacity=".55" />
        ),
      )}
      <path d="M40 105v16m-8-8h16M560 305v16m-8-8h16" stroke="currentColor" strokeWidth=".8" strokeOpacity=".5" />
    </svg>
  );
}

/** Das Netz liegt als Gruppe unter einer Deckkraft, damit sich deckende Linien nicht abdunkeln. */
function RelaisArt({ moving }: ArtProps) {
  return (
    <svg viewBox="0 0 560 300" fill="none" aria-hidden="true" focusable="false">
      <g stroke="currentColor" strokeWidth=".75" opacity=".4">
        <path d="M46 36h22m-11-11v22m439 214h22m-11-11v22M56 150h450" strokeDasharray="2 4" />
        <ellipse cx="277" cy="150" rx="82" ry="109" />
        <g ref={moving}>
          {SPHERE_START.map((rx, i) => (
            <ellipse key={i} cx="277" cy="150" rx={rx} ry="109" />
          ))}
        </g>
        <ellipse cx="277" cy="150" rx="82" ry="78" />
        <ellipse cx="277" cy="150" rx="82" ry="45" />
        <path d="M277 41v218M195 150h164M238 30h79M238 271h79" strokeDasharray="3 5" />
      </g>
      <g stroke="var(--color-muted-foreground)" strokeWidth="1.1">
        <path d="M71 150h73c48 0 48-75 100-75h93c36 0 51-24 86-24h55" />
        <path d="M71 150h73c48 0 48 75 100 75h93c36 0 51 24 86 24h55" />
        <path d="M71 150h73c48 0 53-40 100-40h93c36 0 52-13 86-13h55" />
        <path d="M71 150h73c48 0 53 40 100 40h93c36 0 52 13 86 13h55" />
        <path d="M478 45h19v12h-19zm0 46h19v12h-19zm0 106h19v12h-19zm0 46h19v12h-19z" fill="var(--color-background)" />
        <circle cx="65" cy="150" r="6" fill="var(--color-background)" />
      </g>
      <path
        d="M71 150h73c48 0 53-22 100-22h93c36 0 52 22 86 22h55"
        stroke="var(--color-primary)"
        strokeWidth="2.7"
        strokeLinecap="round"
      />
      <circle cx="277" cy="128" r="5" fill="var(--color-background)" stroke="var(--color-primary)" strokeWidth="2" />
      <path d="M478 144h19v12h-19z" fill="var(--color-background)" stroke="var(--color-primary)" strokeWidth="1.7" />
      <path d="M50 249h14m-7-7v14m443-222h14m-7-7v14" stroke="currentColor" strokeWidth=".9" strokeOpacity=".6" />
    </svg>
  );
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
 * Die drehende Produktgrafik mit Pause-Schaltfläche darunter, etwa unter dem Lead der
 * Anmeldung (`<SiteSplit aside={<ProductDrawing product="platform" />}>`).
 */
export function ProductDrawing({ product, className }: { product: SiteProduct; className?: string }) {
  const root = useRef<HTMLDivElement>(null);
  const moving = useRef<SVGGElement>(null);
  // Gedrehte Zeit in Millisekunden; überdauert Pausen und das Neuaufsetzen des Effekts.
  const elapsed = useRef(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const element = root.current;
    const group = moving.current;
    if (!element || !group) return;
    const { rate, attribute, lines } = SPIN[product];
    const nodes = Array.from(group.children);
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let visible = false;
    let frame = 0;
    let last: number | null = null;

    const draw = () => {
      const turn = reduced.matches ? 0 : elapsed.current * rate;
      lines(turn).forEach((value, i) => nodes[i]?.setAttribute(attribute, value));
    };
    const tick = (now: number) => {
      frame = requestAnimationFrame(tick);
      last ??= now;
      if (now - last < FRAME_MS) return;
      elapsed.current += Math.min(now - last, MAX_STEP_MS);
      last = now;
      draw();
    };
    const update = () => {
      const run = visible && !paused && !document.hidden && !reduced.matches;
      if (run && !frame) {
        last = null;
        frame = requestAnimationFrame(tick);
      } else if (!run && frame) {
        cancelAnimationFrame(frame);
        frame = 0;
      }
    };
    const onReducedChange = () => {
      draw();
      update();
    };

    const observer = new IntersectionObserver((entries) => {
      visible = entries[entries.length - 1]?.isIntersecting ?? false;
      update();
    });
    observer.observe(element);
    document.addEventListener("visibilitychange", update);
    reduced.addEventListener("change", onReducedChange);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", update);
      reduced.removeEventListener("change", onReducedChange);
      cancelAnimationFrame(frame);
    };
  }, [product, paused]);

  const label = paused ? "Resume rotation" : "Pause rotation";
  return (
    <div ref={root} className={className ? `vu-product-drawing ${className}` : "vu-product-drawing"}>
      {product === "platform" ? <PlatformArt moving={moving} /> : <RelaisArt moving={moving} />}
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
