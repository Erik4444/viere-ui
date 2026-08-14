import type { CSSProperties } from "react";
import { BRAND_VIEWBOX, BRAND_RADIUS, BRAND_DOTS } from "./brand.js";

/**
 * Der Viere-Glyph: 2×2 Punkte, drei in Tinte-Schwarz, einer oben rechts im
 * Akzent. Eine Form für Website, Platform und AIR — die Geometrie stammt aus
 * tokens.json und ist mit assets/logo.svg und assets/favicon.svg identisch.
 *
 * Farben kommen aus dem Kontext, nicht aus der Komponente:
 *   · die Tinte-Punkte erben `currentColor` und passen sich damit jedem
 *     Textkontext und beiden Modi an,
 *   · der Akzentpunkt liest `--color-primary`.
 *
 * Damit trägt der Glyph in hellen wie dunklen Flächen, ohne Varianten.
 */
export function ViereGlyph({
  className,
  style,
  title,
}: {
  className?: string;
  style?: CSSProperties;
  /** Gesetzt = die Marke ist eigenständige Information (z. B. Logo-Link).
   *  Weggelassen = rein dekorativ, wird von Screenreadern übersprungen. */
  title?: string;
}) {
  return (
    <svg
      viewBox={`0 0 ${BRAND_VIEWBOX} ${BRAND_VIEWBOX}`}
      className={className}
      style={style}
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      focusable="false"
    >
      {BRAND_DOTS.map((dot, i) => (
        <circle
          key={i}
          cx={dot.cx}
          cy={dot.cy}
          r={BRAND_RADIUS}
          fill={dot.fill === "accent" ? "var(--color-primary)" : "currentColor"}
        />
      ))}
    </svg>
  );
}

/**
 * Marke plus Wortbild. Der Glyph erbt die Textfarbe, steht also automatisch
 * richtig — auch in der Fußzeile oder auf dunklem Grund.
 */
export function ViereWordmark({
  className,
  glyphClassName,
  label = "Viere",
}: {
  className?: string;
  glyphClassName?: string;
  label?: string;
}) {
  return (
    <span className={className} style={{ display: "inline-flex", alignItems: "center", gap: "0.5em" }}>
      <ViereGlyph className={glyphClassName} style={{ height: "1em", width: "1em", flex: "none" }} />
      <span>{label}</span>
    </span>
  );
}
