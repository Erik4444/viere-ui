import type { CSSProperties, ReactNode } from "react";

/**
 * Karten und Dichte — eine Gestalt für Plattform und Relais (VIERE-DESIGN-002 A/D).
 *
 * **Karten sind flach.** Kein Rand, keine Füllung, kein Schatten; Struktur
 * entsteht durch Abstand und Typografie. Das ist die A2-Linie „Ruhe", die
 * bisher nur in der Plattform galt — AIRs umrandete Paneele entfallen.
 *
 * Wo eine Fläche sich wirklich abheben muss (Dialog, Overlay, Inspector),
 * gibt es `elevated` — die Ausnahme, die die Regel sichtbar lässt.
 */
export type SurfaceLevel = "flat" | "raised" | "elevated";

/**
 * Dichte ist bewusst nicht vereinheitlicht (VIERE-DESIGN-002 D):
 * Arbeitsflächen dicht, Übersichten luftig. Die Wahl gehört an die Fläche,
 * nicht an den Zufall.
 */
export type Density = "dense" | "airy";

const LEVEL_STYLE: Record<SurfaceLevel, CSSProperties> = {
  // Der Normalfall. Unsichtbarer Behälter.
  flat: {
    background: "transparent",
  },
  // Leicht abgesetzt, ohne Schatten — für Listen auf gemustertem Grund.
  raised: {
    background: "var(--color-card)",
    border: "1px solid var(--color-border)",
  },
  // Echte Erhebung: nur für Dialoge und Overlays.
  elevated: {
    background: "var(--color-popover)",
    border: "1px solid var(--color-border)",
    boxShadow: "0 18px 48px rgba(0, 0, 0, 0.18)",
  },
};

const DENSITY_PAD: Record<Density, string> = {
  dense: "var(--stack-gap-dense, 0.5rem)",
  airy: "var(--stack-gap-airy, 0.75rem)",
};

export function Surface({
  level = "flat",
  density = "airy",
  as: Tag = "div",
  className,
  style,
  children,
}: {
  level?: SurfaceLevel;
  density?: Density;
  as?: "div" | "section" | "article" | "aside";
  className?: string;
  style?: CSSProperties;
  children?: ReactNode;
}) {
  return (
    <Tag
      className={className}
      style={{
        borderRadius: "var(--card-radius, 0.65rem)",
        color: "var(--color-card-foreground)",
        padding: density === "dense" ? "0.75rem" : "1.125rem",
        display: "flex",
        flexDirection: "column",
        gap: DENSITY_PAD[density],
        ...LEVEL_STYLE[level],
        ...style,
      }}
    >
      {children}
    </Tag>
  );
}

/**
 * Zeile in einer Liste. Trägt die Dichte-Entscheidung an der Stelle, an der
 * sie sich am stärksten auswirkt — Übersichten bestehen fast nur daraus.
 */
export function Row({
  density = "airy",
  className,
  style,
  children,
}: {
  density?: Density;
  className?: string;
  style?: CSSProperties;
  children?: ReactNode;
}) {
  return (
    <div
      className={className}
      style={{
        display: "flex",
        alignItems: "center",
        gap: "0.5rem",
        padding:
          density === "dense"
            ? "var(--row-pad-dense, 0.25rem 0.5rem)"
            : "var(--row-pad-airy, 0.5rem 0.75rem)",
        borderBottom: "1px solid var(--color-border)",
        fontSize: density === "dense" ? "12px" : "13.5px",
        ...style,
      }}
    >
      {children}
    </div>
  );
}
