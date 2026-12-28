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

<ViereWordmark />                    // Zeichen plus „Viere Tech“
<ViereGlyph title="Viere" />         // als Bild ausgezeichnet
<ViereGlyph className="h-4 w-4" />   // dekorativ
```

Das Zeichen erbt `currentColor` und passt sich damit jedem Textkontext und
beiden Modi an, ohne Varianten.

**Zeichnungen** — die Produktgrafik für die öffentlichen Seiten, die technische Zeichnung für
Leerzustände:

```css
@import "@viere/ui/drawing.css";
```

```tsx
import { ProductDrawing, TechnicalDrawing, WorldDrawing } from "@viere/ui";

<ProductDrawing product="platform" />   // Torus wie im Kopf von platform.html
<ProductDrawing product="relais" />     // Linienbündel wie im Kopf von relais.html
<WorldDrawing />                        // Weltkugel vom Seitenende, steht schon in SiteFrame
<TechnicalDrawing />                    // .drawing-illustration
```

`ProductDrawing` und `WorldDrawing` zeichnen dieselben Formen wie `torus`, `buendel` und
`horizont` in `website/Frontend/formen.js`; wer sie dort ändert, zieht sie hier nach. Sie bewegen sich nur,
solange sie zu sehen sind und der Tab vorn liegt, und haben eine Pause-Schaltfläche. Bei
`prefers-reduced-motion: reduce` bleibt ein Standbild. Im `aside` von `SiteSplit` steht
`ProductDrawing` unter dem Lead und entfällt unter 760 px.

**Knöpfe am Handy:** Unter 760 px werden Links in einem Absatz mit `vu-site-ways` zu Knöpfen über die
ganze Breite. Trennpunkte dazwischen tragen `vu-site-dot`, sie verschwinden dann.

**App-Rahmen** für Plattform und Relais — Seitenleiste, mobiles Menü, Seitenkopf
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

**Öffentliche Seiten** von Plattform und Relais — Anmeldung, Registrierung,
Übergaben, Rechtstexte — im Stil der Website: Kopf und Fuß wie auf viere.tech,
Felder und Buttons ebenso. In `globals.css` nach den Token:

```css
@import "@viere/ui/site.css";
```

```tsx
import { ProductDrawing, SiteFrame, SiteSplit, SiteProductTitle, SiteLegal } from "@viere/ui";

<SiteFrame product="platform" links={<>…Impressum, Datenschutz…</>}>
  <SiteSplit title={<SiteProductTitle product="platform" />} lead="…" aside={<ProductDrawing product="platform" />}>
    <label className="vu-site-label" htmlFor="email">Email</label>
    <input className="vu-site-input" id="email" type="email" />
    <button className="vu-site-button">Email me a sign-in link</button>
  </SiteSplit>
</SiteFrame>

<SiteFrame product="relais" lang="de">
  <SiteLegal title="Impressum">…</SiteLegal>
</SiteFrame>
```

**Hell oder dunkel:** `APPEARANCE_BOOT_SCRIPT` gehört in den `<head>`. Die Apps
starten immer hell; dunkel gilt nur nach `applyAppearance("dark")`, etwa über
`<AppearanceControl />`.

## Das System

**Papier, Graphit, Orange.** Warme helle Grundfläche, Graphit für Text und
Konturen, Orange als einziger Markenakzent — dieselbe Zeichensprache wie die
Website.

**Sparsames Farbbudget.** Orange markiert Auswahl, Hauptaktion und Fokus.
Navigation, Hover und Zweitrangiges tragen Fläche und Gewicht statt Farbe.
Wo der Akzent auftaucht, bedeutet er etwas.

**Orange ist kein Fehlersignal.** Erfolg, Warnung und Fehler haben eigene
Töne (`positive`, `warning`, `destructive`) und erscheinen immer mit Text oder
Symbol, nie als Farbe allein.

**Kleine Radien, feine Linien.** Arial/Helvetica, Radien bis 0,4 rem, Schatten
nur für schwebende Flächen.

## Barrierefreiheit ist erzwungen, nicht dokumentiert

Jedes Token kann in `tokens.json` einen Prüfauftrag tragen:

```json
"primary": { "light": "#c54223", "dark": "#f28e70",
             "on": ["background", "card"], "min": 4.5 }
```

Der Build rechnet den Kontrast nach WCAG 2.1 gegen jeden genannten Grund, in
beiden Modi — und **verweigert das Schreiben**, wenn eine Schwelle reißt:

```
✗ Kontrastprüfung fehlgeschlagen:
   primary (light) auf background: 4.41:1 — verlangt 4.5:1
   …
2 Verstöße. Nichts geschrieben.
```

Damit ist die Eigenschaft nicht das Ergebnis einer sorgfältigen Stunde,
sondern eine Bedingung, die jede spätere Änderung erfüllen muss.

## Bauen und prüfen

```bash
npm run tokens         # alle Ziele schreiben
npm run tokens:check   # nur auf Drift prüfen, schreibt nichts
```

`tokens/tokens.json` ist die einzige Quelle — Farbwerte **und** die Geometrie
der Marke. Alles andere ist erzeugt und trägt einen Warnhinweis im Kopf;
`--check` findet es, wenn eine Datei abweicht.

## Zwei Fassungen der Marke

Ein SVG sieht immer nur das **System**-Farbschema, nie das `data-theme` der
einbettenden Seite. Daraus folgen zwei Ausgaben — ein Detail, das leicht
übersehen wird und ein unsichtbares Logo erzeugt:

| Datei | Fassung | wofür |
|---|---|---|
| `assets/favicon.svg` | adaptiv, auf Papierkachel | Browser-Leiste, folgt zu Recht dem System |
| `assets/logo.svg` | statisch hell | Einbettung per `<img>` — die Seite bestimmt den Modus |
| `<ViereGlyph />` | erbt `currentColor` | inline in React, braucht keine Fassung |

## Umschalt-Konventionen

Der dunkle Modus greift bei `[data-theme="dark"]` **oder**
`[data-color-scheme="dark"]`, und die Systemabfrage verneint beide
Hell-Varianten. Ohne diese Verneinung bekäme jemand, der in der Anwendung hell
gewählt hat, bei dunklem Betriebssystem trotzdem die dunkle Palette.

## Stand

`0.8.0` — Am Handy sind Menü und Fußzeile wieder ohne Rahmen. Im Seitenkopf stehen dieselben sechs Einträge wie auf
viere.tech.

`0.7.0` — Die Weltkugel am Seitenende steigt aus der Seite auf, die dunkle Fläche dahinter entfällt.
`0.5.0` und `0.6.0`: VE-Zeichen, Seitenende mit Weltkugel, am Handy Knöpfe.
`0.4.0`: Produktgrafik der Website für die öffentlichen Seiten (`ProductDrawing`): Torus der
Plattform, Kugel mit Modellwahl von Relais, drehend und anzuhalten; `SiteSplit` blendet `aside`
unter 700 px aus, `.drawing-login` entfällt. `0.3.1`: der Produktname heißt überall „Plattform“. `0.3.0`: öffentliche
Seiten der Apps im Stil der Website (`SiteFrame`, `site.css`). Davor `0.2.0`:
neue Marke (V-Zeichen) und Palette, Zeichnung für Anmeldung und Leerzustände;
dazu Zustandsanzeige, Flächen und der App-Rahmen für Plattform und Relais.
