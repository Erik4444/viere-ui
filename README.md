# @viere/ui

Design System für Viere — **eine Quelle** für Farbe und Marke über Website,
Platform und AIR.

> Vertrag: [VIERE-DESIGN-001](https://github.com/Erik4444/viere/blob/main/plans/decisions/2026-08-14-farbsystem-tinte.md)
> Stand: 0.1.0 — Token und Marke. Geteilte UI-Primitive folgen (Slice 2).

## Warum ein Paket und kein Import

Website, Platform und AIR sind eigene Git-Repos und werden von Coolify
**einzeln** gebaut — ein `file:`-Import über Repo-Grenzen überlebt den
Container-Build nicht. Deshalb dieselbe Lösung wie bei `@viere/air-sdk`:
ein eigenes Repo, konsumiert als Git-Dependency. `prepare` baut beim Install.

## Einbinden

```bash
npm i github:Erik4444/viere-ui
```

**Platform und AIR** (Tailwind v4) — in `globals.css`, direkt nach dem
Tailwind-Import:

```css
@import "tailwindcss";
@import "@viere/ui/tokens.css";
```

**Marke** in React:

```tsx
import { ViereGlyph, ViereWordmark } from "@viere/ui";

<ViereWordmark />                       // Glyph + „Viere"
<ViereGlyph title="Viere" />            // nur die Marke, als Bild ausgezeichnet
<ViereGlyph className="h-4 w-4" />      // dekorativ
```

Der Glyph erbt `currentColor` für die drei Tinte-Punkte und liest
`--color-primary` für den Akzentpunkt — er passt sich damit jedem Textkontext
und beiden Modi an, ohne Varianten.

**Die Website** hat keinen npm-Build und bekommt ihre Dateien direkt vom
Generator geschrieben (`website/Frontend/tokens.css`, `public/logo.svg`).

## Die Quelle

`tokens/tokens.json` ist die Wahrheit — 27 Farbtoken plus die Geometrie der
Marke. Alles andere ist erzeugt und trägt einen Warnhinweis im Kopf.

```bash
npm run tokens         # alle Ziele schreiben
npm run tokens:check   # nur auf Drift prüfen (CI)
```

**Der Build erzwingt Barrierefreiheit.** Jedes Token mit `on`/`min` wird gegen
WCAG 2.1 geprüft; bei Verstoß bricht der Build ab und schreibt nichts. Das ist
kein Bericht, sondern eine Sperre — gegengeprüft mit dem alten `#0084d6`, das
erwartungsgemäß mit vier Verstößen abbricht.

## Das System in zwei Sätzen

**Kühl** = Viere, aktiv, positiv, hinzugefügt. **Warm** = Aufmerksamkeit,
Verlust, Gefahr. Der Komplementärton zu Tinte (214°) liegt bei ~34°, also genau
beim Amber — die Palette ist ein Zwei-Achsen-System.

**Farbbudget Stufe 1:** Farbe trägt Identität, primäre Aktion und „läuft".
Navigation, Auswahl und Hover tragen Gewicht statt Farbe.

## Zwei Fassungen der Marke

Ein SVG sieht immer nur das **System**-Farbschema, nie das `data-theme` der
einbettenden Seite. Daraus folgen zwei Ausgaben:

| Datei | Fassung | wofür |
|---|---|---|
| `assets/favicon.svg` | adaptiv | Browser-Leiste — folgt dem System, richtig so |
| `assets/logo.svg` | statisch hell | Einbettung per `<img>` — die Seite bestimmt den Modus |
| `<ViereGlyph />` | erbt `currentColor` | inline in React — braucht keine Fassung |

## Offen

- **Slice 2:** geteilte UI-Primitive. Platform (16) und AIR (24) pflegen heute
  eigene Kopien von `button`, `badge`, `card`, `empty-state` — gleiche
  Variantennamen, abweichende Implementierung.
- **Schriftfrage:** Space Grotesk + IBM Plex (Website, AIR) gegen Geist
  (Platform). Farbunabhängig, noch nicht entschieden.
- **PNG-Ableitungen** (`favicon.ico`, `logo.png`, `og-image.png`) werden nicht
  erzeugt — auf dem Entwicklungsrechner fehlt ein SVG-Rasterer.
