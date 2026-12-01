import type { CSSProperties, ReactNode } from "react";

/**
 * Zustandsanzeige — eine Gestalt für Plattform und Relais (VIERE-DESIGN-002 B).
 *
 * Punkt plus Wort, mono, klein, in Versalien. Bewusst **keine** Pille: Zustände
 * sind Nebeninformation und sollen dichte Arbeitsflächen nicht zerhacken. Die
 * zuvor in Relais verwendete umrandete Pille entfällt.
 *
 * Der Ton beschreibt die Bedeutung, nicht die Farbe. Das Mapping von
 * Domänen-Status auf einen Ton bleibt Sache der jeweiligen App — hier steht
 * nur, wie ein Ton aussieht.
 */
export type StatusTone =
  | "active"      // läuft gerade — Systemzustand, kein Erfolg
  | "success"     // erfolgreich abgeschlossen
  | "done"        // fertig; Normalzustand, deshalb ohne Farbe
  | "idle"        // wartet, nichts zu tun
  | "needs-input" // braucht eine menschliche Entscheidung
  | "blocked"     // kommt ohne fremdes Zutun nicht weiter
  | "retrying"    // Fehler aufgetreten, Wiederholung läuft
  | "warning"
  | "cancelled"   // abgebrochen — kein Alarm, deshalb ohne Farbe
  | "error";

/**
 * Abgestimmt in VIERE-DESIGN-002. Zwei Festlegungen, die vorher auseinanderliefen:
 * `active` trägt die Marke (läuft ≠ Erfolg), `cancelled` trägt keine Farbe
 * (abgebrochen ≠ Alarm).
 */
const TONE_COLOR: Record<StatusTone, string> = {
  active: "var(--color-primary)",
  success: "var(--color-positive)",
  done: "var(--color-muted-foreground)",
  idle: "var(--color-muted-foreground)",
  "needs-input": "var(--color-warning)",
  blocked: "var(--color-warning)",
  retrying: "var(--color-severity-high)",
  warning: "var(--color-warning)",
  cancelled: "var(--color-muted-foreground)",
  error: "var(--color-destructive)",
};

/** Töne, bei denen ein Puls sinnvoll ist — alles, was gerade in Bewegung ist. */
const LIVE_TONES = new Set<StatusTone>(["active", "retrying"]);

export function StatusLabel({
  tone,
  label,
  pulse,
  className,
  style,
  children,
}: {
  tone: StatusTone;
  label?: ReactNode;
  /** Punkt pulsieren lassen. Ohne Angabe pulsen nur laufende Zustände. */
  pulse?: boolean;
  className?: string;
  style?: CSSProperties;
  children?: ReactNode;
}) {
  const color = TONE_COLOR[tone];
  const animated = pulse ?? LIVE_TONES.has(tone);

  return (
    <span
      className={className}
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: "0.375em",
        color,
        fontFamily: "var(--font-mono, ui-monospace, monospace)",
        fontSize: "10px",
        fontWeight: 600,
        letterSpacing: "0.08em",
        textTransform: "uppercase",
        ...style,
      }}
    >
      <span
        aria-hidden="true"
        style={{
          width: "6px",
          height: "6px",
          borderRadius: "var(--badge-radius, 9999px)",
          background: color,
          flex: "none",
          animation: animated ? "viere-pulse 1.6s ease-in-out infinite" : undefined,
        }}
      />
      {label ?? children}
    </span>
  );
}

/**
 * Nur der Punkt, ohne Beschriftung — für kompakte Listen, in denen der
 * Zustand neben dem Namen steht und das Wort den Platz nicht wert ist.
 * Braucht dann eine Textalternative, sonst ist der Zustand für Screenreader
 * unsichtbar.
 */
export function StatusDot({
  tone,
  label,
  pulse,
  className,
  style,
}: {
  tone: StatusTone;
  /** Textalternative — ohne sie ist der Punkt reine Dekoration. */
  label?: string;
  pulse?: boolean;
  className?: string;
  style?: CSSProperties;
}) {
  const animated = pulse ?? LIVE_TONES.has(tone);
  return (
    <span
      className={className}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      style={{
        display: "inline-block",
        width: "6px",
        height: "6px",
        borderRadius: "var(--badge-radius, 9999px)",
        background: TONE_COLOR[tone],
        flex: "none",
        animation: animated ? "viere-pulse 1.6s ease-in-out infinite" : undefined,
        ...style,
      }}
    />
  );
}

/**
 * Die Keyframes einmal pro Dokument einhängen. Als Komponente statt im
 * Stylesheet, damit das Paket ohne CSS-Import auskommt — wer nur Farben
 * importiert, bekommt keine fremden Animationen.
 */
export function StatusStyles() {
  return (
    <style>{`@keyframes viere-pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.35; }
}
@media (prefers-reduced-motion: reduce) {
  @keyframes viere-pulse { 0%, 100% { opacity: 1; } }
}`}</style>
  );
}
