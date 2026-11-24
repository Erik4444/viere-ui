/**
 * Statische technische Zeichnung für Anmeldung und Leerzustände: gedrehte
 * Konturen in Graphit, eine ausgewählte Kontur im Akzent. Gestaltet über
 * `@viere/ui/drawing.css`; ohne `className` gilt `.drawing-illustration`.
 */
export function TechnicalDrawing({ className }: { className?: string }) {
  return (
    <svg className={className ?? "drawing-illustration"} viewBox="0 0 240 160" fill="none" aria-hidden="true">
      {Array.from({ length: 20 }, (_, i) => (
        <rect
          key={i}
          x={61 + i * 0.7}
          y={28 - i * 0.2}
          width={114 - i * 0.8}
          height={100 + i * 0.4}
          rx={5 + i * 0.8}
          transform={`rotate(${-24 + i * 2.4} 120 80)`}
          stroke="currentColor"
          strokeWidth=".6"
          opacity={0.2 + i * 0.025}
        />
      ))}
      <rect x="71.5" y="25" width="102" height="106" rx="17" transform="rotate(12 120 80)" stroke="var(--color-primary)" strokeWidth="1.3" />
      <path d="M25 25v12m-6-6h12M212 124v12m-6-6h12" stroke="currentColor" strokeWidth=".7" opacity=".5" />
    </svg>
  );
}
