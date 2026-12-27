import type { SVGProps } from "react";
import { BRAND_PATH, BRAND_VIEWBOX } from "./brand.js";

/**
 * Das Viere-Zeichen: ein V und drei schräge Streifen als E. Die Geometrie stammt aus tokens.json und ist mit
 * assets/logo.svg identisch. Es erbt `currentColor` und passt damit in jeden Textkontext, hell wie
 * dunkel.
 */
export function ViereGlyph({
  title,
  ...props
}: SVGProps<SVGSVGElement> & {
  /** Gesetzt = die Marke ist eigenständige Information (z. B. Logo-Link).
   *  Weggelassen = rein dekorativ, wird von Screenreadern übersprungen. */
  title?: string;
}) {
  return (
    <svg
      viewBox={`0 0 ${BRAND_VIEWBOX} ${BRAND_VIEWBOX}`}
      fill="none"
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      focusable="false"
      {...props}
    >
      <path d={BRAND_PATH} fill="currentColor" />
    </svg>
  );
}

/** Zeichen plus Wortbild; das Zeichen erbt die Textfarbe. */
export function ViereWordmark({
  className,
  glyphClassName,
  label = "Viere Tech",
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
