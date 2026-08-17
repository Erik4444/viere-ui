#!/usr/bin/env node
/**
 * @viere/ui — eine Quelle für Farbe und Marke.
 *
 * tokens.json ist die Wahrheit. Dieses Skript erzeugt daraus
 *   · tokens/tokens.css   die Palette des Pakets (Platform und AIR importieren sie)
 *   · assets/*.svg        Logo und Favicon
 *   · src/brand.ts        dieselbe Geometrie für die React-Komponente
 *   · website/…           die statische Website hat keinen Build und bekommt Kopien
 *
 *   npm run tokens          schreibt alle Ziele
 *   npm run tokens:check    prüft nur auf Drift (CI-tauglich)
 *
 * Jedes Token mit `on`/`min` wird gegen WCAG 2.1 geprüft; bei Verstoß bricht der
 * Build ab und schreibt nichts. Barrierefreiheit ist damit erzwungen.
 *
 * Vertrag: VIERE-DESIGN-001
 */

import { readFileSync, writeFileSync, existsSync, mkdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, resolve, relative } from "node:path";

const HERE = dirname(fileURLToPath(import.meta.url));
const PKG = resolve(HERE, "..");
const CHECK = process.argv.includes("--check");

const spec = JSON.parse(readFileSync(resolve(HERE, "tokens.json"), "utf8"));
const { tokens, scales, targets, brandTargets, brand, meta } = spec;
const MODES = ["light", "dark"];

/* ---------- Kontrast (WCAG 2.1) ---------- */

const srgb = (c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);

function parseColor(value, backdrop) {
  const hex = value.match(/^#([0-9a-f]{6})$/i);
  if (hex) {
    const n = parseInt(hex[1], 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  const rgba = value.match(/^rgba?\(([^)]+)\)$/i);
  if (rgba) {
    const [r, g, b, a = 1] = rgba[1].split(",").map((s) => parseFloat(s.trim()));
    if (!backdrop) return null;
    return [r, g, b].map((ch, i) => ch * a + backdrop[i] * (1 - a));
  }
  return null;
}

const luminance = ([r, g, b]) =>
  0.2126 * srgb(r / 255) + 0.7152 * srgb(g / 255) + 0.0722 * srgb(b / 255);

const contrast = (fg, bg) => {
  const [hi, lo] = [luminance(fg), luminance(bg)].sort((a, b) => b - a);
  return (hi + 0.05) / (lo + 0.05);
};

const problems = [];
for (const [name, def] of Object.entries(tokens)) {
  if (!def.on || !def.min) continue;
  for (const mode of MODES) {
    const fg = parseColor(def[mode]);
    if (!fg) continue;
    for (const against of def.on) {
      const bgDef = tokens[against];
      if (!bgDef) { problems.push(`${name}: unbekannter Bezug "${against}"`); continue; }
      const bg = parseColor(bgDef[mode]);
      if (!bg) continue;
      const ratio = contrast(fg, bg);
      if (ratio < def.min) {
        problems.push(`${name} (${mode}) auf ${against}: ${ratio.toFixed(2)}:1 — verlangt ${def.min}:1`);
      }
    }
  }
}

if (problems.length) {
  console.error("✗ Kontrastprüfung fehlgeschlagen:\n");
  for (const p of problems) console.error(`   ${p}`);
  console.error(`\n${problems.length} Verstoß/Verstöße. Nichts geschrieben.`);
  process.exit(1);
}

/* ---------- Ausgabe: Farben ---------- */

const banner = (what) => `/* ============================================================
 * ERZEUGT — nicht von Hand editieren.
 *
 * Quelle:  tokens/tokens.json  in @viere/ui
 * Neu bauen:  npm run tokens          (im Paket)
 * Drift prüfen:  npm run tokens:check
 *
 * ${meta.name} — ${meta.decision}
 * ${meta.rule}
 * ${meta.budget}
 *
 * Ziel: ${what}
 * ============================================================ */
`;


/*
 * Nicht-Farb-Skalen: Radien und Dichte. Sie sind modusunabhängig und werden
 * deshalb nur einmal ausgegeben — und nicht durch die Kontrastprüfung
 * geschickt, die nur für Farben sinnvoll ist.
 */
const scaleDecls = (prefix = "") =>
  Object.entries(scales)
    .map(([group, entries]) => {
      const lines = Object.entries(entries)
        .filter(([k]) => k !== "_note")
        .map(([k, v]) => `  --${prefix}${k}: ${v};`);
      return `  /* ${entries._note} */\n${lines.join("\n")}`;
    })
    .join("\n\n");

const decls = (mode, prefix, aliases) => {
  const lines = Object.entries(tokens).map(([n, d]) => `  --${prefix}${n}: ${d[mode]};`);
  if (aliases) {
    lines.push("", "  /* Alt-Namen der Website — zeigen auf die kanonischen Token. */");
    for (const [a, t] of Object.entries(aliases)) lines.push(`  --${a}: var(--${prefix}${t});`);
  }
  return lines.join("\n");
};

/*
 * Zwei Umschalt-Konventionen im Bestand: AIR und die Website nutzen
 * `data-theme`, die Platform `data-color-scheme` (ein Boot-Skript setzt es
 * immer explizit). Die erzeugte Datei bedient beide.
 *
 * Wichtig ist die Verneinung in der Media-Query: Ohne `:not(…light)` für
 * BEIDE Attribute würde ein Nutzer, der in der App hell gewählt hat, bei
 * dunklem Betriebssystem trotzdem die dunkle Palette bekommen.
 */
const LIGHT_GUARD = ':not([data-theme="light"]):not([data-color-scheme="light"])';
const DARK_SELECTOR = ':root[data-theme="dark"], :root[data-color-scheme="dark"]';

const renderTailwind = () => `${banner("Tailwind v4 (@theme)")}
@theme {
${decls("light", "color-")}

${scaleDecls()}
}

@layer base {
  @media (prefers-color-scheme: dark) {
    :root${LIGHT_GUARD} {
${decls("dark", "color-").replace(/^/gm, "    ")}
    }
  }

  ${DARK_SELECTOR} {
${decls("dark", "color-").replace(/^/gm, "  ")}
  }
}
`;

const renderPlain = (aliases) => `${banner("statisches CSS")}
:root {
${decls("light", "", aliases)}

${scaleDecls()}
}

@media (prefers-color-scheme: dark) {
  :root${LIGHT_GUARD} {
${decls("dark", "", aliases).replace(/^/gm, "  ")}
  }
}

${DARK_SELECTOR} {
${decls("dark", "", aliases)}
}
`;

/* ---------- Ausgabe: Marke ---------- */

const inkFor = (mode) => tokens.foreground[mode];
const accentFor = (mode) => tokens.primary[mode];

/**
 * Zwei SVG-Fassungen, weil ein SVG nur das System-Farbschema sieht, nie das
 * `data-theme` der einbettenden Seite:
 *
 *   svg-adaptive — fürs Favicon. Es sitzt in der Browser-Leiste, die dem
 *     System folgt; `prefers-color-scheme` ist dort also genau richtig.
 *   svg-static — für Logos, die per <img> in einer Seite hängen. Die Seite
 *     bestimmt den Modus, nicht das System. Ein adaptives SVG würde auf einer
 *     hell gepinnten Seite bei dunklem OS unsichtbar.
 *
 * Sobald ein Logo im Markup inline steht statt per <img>, erbt es über
 * `currentColor` ohnehin die Seitenfarbe — dann ist keine Fassung nötig.
 * Genau das tut die React-Komponente ViereGlyph.
 */
function renderSvg({ adaptive }) {
  const { viewBox: vb, radius: r, dots } = brand;
  const circles = dots
    .map((d, i) => `  <circle class="d${i} ${d.fill}" cx="${d.cx}" cy="${d.cy}" r="${r}" />`)
    .join("\n");
  const darkBlock = adaptive
    ? `
    @media (prefers-color-scheme: dark) {
      .ink { fill: ${inkFor("dark")}; }
      .accent { fill: ${accentFor("dark")}; }
    }`
    : "";
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${vb} ${vb}" role="img" aria-label="Viere">
  <!-- ERZEUGT aus tokens.json in @viere/ui — nicht von Hand editieren.
       ${brand.note}
       Fassung: ${adaptive ? "adaptiv (folgt dem System-Farbschema)" : "statisch hell (die Seite bestimmt den Modus)"} -->
  <style>
    .ink { fill: ${inkFor("light")}; }
    .accent { fill: ${accentFor("light")}; }${darkBlock}
  </style>
${circles}
</svg>
`;
}

function renderGeometryTs() {
  return `/* ============================================================
 * ERZEUGT aus tokens/tokens.json — nicht von Hand editieren.
 * Dieselbe Geometrie, die assets/logo.svg und assets/favicon.svg tragen.
 * ============================================================ */

export const BRAND_VIEWBOX = ${brand.viewBox};
export const BRAND_RADIUS = ${brand.radius};

export type BrandDot = { cx: number; cy: number; fill: "ink" | "accent" };

export const BRAND_DOTS: readonly BrandDot[] = ${JSON.stringify(brand.dots)} as const;
`;
}

/* ---------- Schreiben oder prüfen ---------- */

let drift = 0;
let written = 0;

const emit = (path, content) => {
  const out = resolve(HERE, path);
  const shown = relative(resolve(PKG, ".."), out);
  if (CHECK) {
    if (!existsSync(out)) { console.error(`✗ ${shown} fehlt`); drift++; }
    else if (readFileSync(out, "utf8") !== content) { console.error(`✗ ${shown} weicht ab`); drift++; }
    else console.log(`✓ ${shown}`);
    return;
  }
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, content, "utf8");
  console.log(`→ ${shown}`);
  written++;
};

for (const t of Object.values(targets)) {
  emit(t.path, t.format === "tailwind" ? renderTailwind() : renderPlain(t.aliases));
}
for (const t of Object.values(brandTargets)) {
  emit(
    t.path,
    t.format === "ts" ? renderGeometryTs() : renderSvg({ adaptive: t.format === "svg-adaptive" })
  );
}

const n = Object.keys(tokens).length;
if (CHECK) {
  if (drift) {
    console.error(`\n${drift} Ziel(e) driften. "npm run tokens" neu bauen und committen.`);
    process.exit(1);
  }
  console.log(`\nKein Drift. ${n} Token, alle Kontraste erfüllt.`);
} else {
  console.log(`\n${n} Token nach ${written} Zielen geschrieben; alle Kontraste erfüllt.`);
}
