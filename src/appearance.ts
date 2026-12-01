/**
 * Hell oder dunkel — eine Regel für Plattform und Relais: Beide starten hell, auch
 * wenn das Betriebssystem dunkel eingestellt ist. Dunkel gilt nur, wenn jemand
 * es ausdrücklich gewählt hat.
 *
 * Der Schlüssel ist neu, damit ältere Wahlen (auch AIRs frühere „System“-Wahl)
 * nicht mehr greifen. Gesetzt werden beide Attribute, `data-theme` und
 * `data-color-scheme`, weil die Token und die App-Stile beide Konventionen lesen.
 */
export type Appearance = "light" | "dark";

export const APPEARANCE_STORAGE_KEY = "viere.appearance";
export const APPEARANCE_EVENT = "viere:appearance";

const parse = (value: string | null | undefined): Appearance | null =>
  value === "dark" || value === "light" ? value : null;

export const currentAppearance = (): Appearance => {
  if (typeof document === "undefined") return "light";
  return parse(document.documentElement.dataset.theme) ?? "light";
};

export const applyAppearance = (appearance: Appearance): void => {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  root.dataset.theme = appearance;
  root.dataset.colorScheme = appearance;
  root.style.colorScheme = appearance;
  try {
    if (appearance === "dark") window.localStorage.setItem(APPEARANCE_STORAGE_KEY, "dark");
    else window.localStorage.removeItem(APPEARANCE_STORAGE_KEY);
  } catch {
    /* Ohne Speicher gilt die Wahl nur für diese Seite. */
  }
  window.dispatchEvent(new CustomEvent(APPEARANCE_EVENT, { detail: appearance }));
};

/**
 * Läuft vor dem ersten Paint im `<head>`. `?color-scheme=dark|light` gilt nur
 * für diese Seite (Vorschauen, Tests) und wird nicht gespeichert.
 */
export const APPEARANCE_BOOT_SCRIPT = `(()=>{let a="light";try{const q=new URLSearchParams(location.search).get("color-scheme");if(q==="dark"||q==="light")a=q;else if(localStorage.getItem(${JSON.stringify(APPEARANCE_STORAGE_KEY)})==="dark")a="dark"}catch{}const r=document.documentElement;r.dataset.theme=a;r.dataset.colorScheme=a;r.style.colorScheme=a})();`;
