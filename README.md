# @viere/ui

Das Design System von [Viere Tech](https://viere.tech) — eine Quelle für Farbe
und Marke über alle Oberflächen hinweg.

Kein Allzweck-Baukasten: Das Paket bedient die Viere-Produkte und ist
öffentlich, weil es als Git-Dependency installiert wird. Wer mitliest, ist
willkommen — die Methode dahinter ist übertragbar, die Werte sind es nicht.

## Installation

```bash
npm i github:Erik4444/viere-ui
```

`prepare` baut beim Install, es braucht also keinen Veröffentlichungsschritt
und keine Registry.

## Verwendung

**Farben** (Tailwind v4) — in `globals.css`, direkt nach dem Tailwind-Import:

```css
@import "tailwindcss";
@import "@viere/ui/tokens.css";
```

Damit stehen alle Token als Utilities bereit: `bg-background`, `text-warning`,
`border-border`, `bg-diff-added/10` und so weiter. Sie sind **modusabhängig** —
ein Name deckt hell und dunkel ab, `dark:`-Gegenstücke entfallen.

**Marke** in React:

```tsx
import { ViereGlyph, ViereWordmark } from "@viere/ui";

<ViereWordmark />                    // Marke plus Wortbild
<ViereGlyph title="Viere" />         // als Bild ausgezeichnet
<ViereGlyph className="h-4 w-4" />   // dekorativ
```

Der Glyph erbt `currentColor` für die Tinte-Punkte und liest
`--color-primary` für den Akzentpunkt. Er passt sich damit jedem Textkontext
und beiden Modi an, ohne Varianten.

**App-Rahmen** für Platform und AIR — Seitenleiste, mobiles Menü, Seitenkopf
und Inhaltsbereich, in `globals.css` nach den Token:

```css
@import "@viere/ui/shell.css";
```

```tsx
import Link from "next/link";
import { ShellFrame, ShellLinkProvider, SidebarBrand, SidebarNavItem, SidebarFooter,
  SidebarAccount, SidebarLegal, PageHeader } from "@viere/ui";

<ShellLinkProvider link={Link}>
  <ShellFrame navKey={pathname} sidebar={<>…</>}>{children}</ShellFrame>
</ShellLinkProvider>

<PageHeader title="Work" description="…" actions={…} />
<div className="vu-page">…</div>
```

**Hell oder dunkel:** `APPEARANCE_BOOT_SCRIPT` gehört in den `<head>`. Die Apps
starten immer hell; dunkel gilt nur nach `applyAppearance("dark")`, etwa über
`<AppearanceControl />`.

**Statische Oberflächen** ohne npm-Build bekommen ihre Dateien direkt vom
Generator geschrieben; die Ziele stehen in `tokens/tokens.json`.

## Das System

**Zwei Achsen.** Kühl trägt Marke, Aktivität und Zuwachs; warm trägt
Aufmerksamkeit, Verlust und Gefahr. Der Komplementärton zum Markenblau (214°)
liegt bei etwa 34° — also genau beim Warnton. Die Palette ist deshalb kein
Sammelsurium, sondern ein Achsenpaar.

**Sparsames Farbbudget.** Farbe trägt Identität, primäre Aktion und „läuft".
Navigation, Auswahl und Hover tragen Gewicht statt Farbe. Wo der Akzent
auftaucht, bedeutet er etwas.

**Kein Erfolgsgrün als Signal.** Fertig ist der Normalzustand. Es gibt ein
gedecktes `positive` als Zustandsmarke — keine Belohnungsfarbe.

**Drei kategoriale Töne, nicht mehr.** Mehr passt nicht kollisionsfrei in das
kühle Band neben die Marke. Weitere Kategorien werden über Form
unterschieden, nicht über Farbton — was ohnehin robuster ist.

## Barrierefreiheit ist erzwungen, nicht dokumentiert

Jedes Token kann in `tokens.json` einen Prüfauftrag tragen:

```json
"primary": { "light": "#305d98", "dark": "#7da3d6",
             "on": ["background", "card"], "min": 4.5 }
```

Der Build rechnet den Kontrast nach WCAG 2.1 gegen jeden genannten Grund, in
beiden Modi — und **verweigert das Schreiben**, wenn eine Schwelle reißt:

```
✗ Kontrastprüfung fehlgeschlagen:
   primary (light) auf background: 3.66:1 — verlangt 4.5:1
   …
4 Verstöße. Nichts geschrieben.
```

Damit ist die Eigenschaft nicht das Ergebnis einer sorgfältigen Stunde,
sondern eine Bedingung, die jede spätere Änderung erfüllen muss.

## Bauen und prüfen

```bash
npm run tokens         # alle Ziele schreiben
npm run tokens:check   # nur auf Drift prüfen, schreibt nichts
```

`tokens/tokens.json` ist die einzige Quelle — Farbwerte **und** die Geometrie
der Marke. Alles andere ist erzeugt und trägt einen Warnhinweis im Kopf. Die
Konsumenten committen ihre erzeugten Dateien mit; `--check` findet es, wenn
eine Oberfläche abweicht.

## Zwei Fassungen der Marke

Ein SVG sieht immer nur das **System**-Farbschema, nie das `data-theme` der
einbettenden Seite. Daraus folgen zwei Ausgaben — ein Detail, das leicht
übersehen wird und ein unsichtbares Logo erzeugt:

| Datei | Fassung | wofür |
|---|---|---|
| `assets/favicon.svg` | adaptiv | Browser-Leiste, folgt zu Recht dem System |
| `assets/logo.svg` | statisch hell | Einbettung per `<img>` — die Seite bestimmt den Modus |
| `<ViereGlyph />` | erbt `currentColor` | inline in React, braucht keine Fassung |

## Umschalt-Konventionen

Der dunkle Modus greift bei `[data-theme="dark"]` **oder**
`[data-color-scheme="dark"]`, und die Systemabfrage verneint beide
Hell-Varianten. Ohne diese Verneinung bekäme jemand, der in der Anwendung hell
gewählt hat, bei dunklem Betriebssystem trotzdem die dunkle Palette.

## Stand

`0.1.0` — Farbtoken, Marke, Zustandsanzeige, Flächen und der App-Rahmen für
Platform und AIR.
