import type { ReactNode } from "react";
import { ViereGlyph } from "./glyph.js";
import { WorldDrawing } from "./product-drawing.js";

/**
 * Rahmen der öffentlichen Seiten von Plattform und Relais — Anmeldung, Registrierung, Übergaben,
 * Rechtstexte — im Stil von viere.tech, damit der Weg von der Website in die App ohne Bruch
 * bleibt. Kopf und Fuß wie auf der Website, der Kopf führt dorthin zurück.
 *
 * Gestaltet über `@viere/ui/site.css` (Klassen mit `vu-site`), nicht über Tailwind-Klassen —
 * Tailwind durchsucht `node_modules` nicht. Dieselben Klassen nutzen die Seiten selbst für
 * Felder, Buttons und Hinweise.
 */

const WEBSITE = "https://viere.tech";

export type SiteProduct = "platform" | "relais";

const PRODUCT_NAME: Record<SiteProduct, string> = { platform: "Plattform", relais: "Relais" };

const NAV: Array<{ product?: SiteProduct; label: string; href: string }> = [
  { label: "Automation", href: `${WEBSITE}/en/automatisierung.html` },
  { label: "AI", href: `${WEBSITE}/en/ki.html` },
  { label: "Cybersecurity", href: `${WEBSITE}/en/sicherheit.html` },
  { product: "platform", label: PRODUCT_NAME.platform, href: `${WEBSITE}/en/platform.html` },
  { product: "relais", label: PRODUCT_NAME.relais, href: `${WEBSITE}/en/relais.html` },
  { label: "Contact", href: `${WEBSITE}/en/kontakt.html` },
];

function SiteBrand() {
  return (
    <a className="vu-site-brand" href={`${WEBSITE}/en/`}>
      <ViereGlyph />
      <span>Viere Tech</span>
    </a>
  );
}

export function SiteFrame({
  product,
  links,
  lang,
  children,
}: {
  /** Die App, zu der die Seite gehört; im Kopf hervorgehoben wie die aktuelle Seite auf der Website. */
  product: SiteProduct;
  /** Links im Fuß vor dem ©, etwa Impressum und Datenschutz der App. */
  links?: ReactNode;
  /** Sprache des Inhalts, wenn sie von der des Dokuments abweicht (Rechtstexte: "de"). */
  lang?: string;
  children: ReactNode;
}) {
  return (
    <div className="vu-site">
      <a className="vu-site-skip" href="#content">
        Skip to content
      </a>
      <header className="vu-site-header vu-site-wrap">
        <SiteBrand />
        <nav className="vu-site-nav" aria-label="Viere Tech">
          {NAV.map((item) => (
            <a key={item.href} href={item.href} aria-current={item.product === product ? "true" : undefined}>
              {item.label}
            </a>
          ))}
        </nav>
      </header>
      <main id="content" className="vu-site-main" lang={lang}>
        {children}
      </main>
      <div className="vu-site-end">
        <WorldDrawing />
        <footer className="vu-site-footer vu-site-wrap">
          <SiteBrand />
          <div className="vu-site-footer-links">
            {links}
            <span>© 2026 Viere Tech</span>
          </div>
        </footer>
      </div>
    </div>
  );
}

/** „Viere“ und darunter der Produktname im Akzent, wie im Kopf der Produktseiten der Website. */
export function SiteProductTitle({ product }: { product: SiteProduct }) {
  return (
    <>
      Viere
      <br />
      <span className="vu-site-accent">{PRODUCT_NAME[product]}.</span>
    </>
  );
}

/** Titel links, Inhalt rechts wie auf der Kontaktseite der Website; schmal untereinander. */
export function SiteSplit({
  title,
  lead,
  aside,
  children,
}: {
  title: ReactNode;
  lead?: ReactNode;
  /** Unter dem Lead, etwa die Produktgrafik; entfällt unter 700 px, damit der Inhalt oben steht. */
  aside?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="vu-site-split vu-site-wrap">
      <div className="vu-site-intro">
        <h1 className="vu-site-title">{title}</h1>
        {lead ? <p className="vu-site-lead">{lead}</p> : null}
        {aside ? <div className="vu-site-aside">{aside}</div> : null}
      </div>
      <div className="vu-site-panel">{children}</div>
    </section>
  );
}

/** Eine Textspalte für Rechtstexte, wie Impressum und Datenschutz auf der Website. */
export function SiteLegal({ title, children }: { title: ReactNode; children: ReactNode }) {
  return (
    <article className="vu-site-legal vu-site-wrap">
      <h1>{title}</h1>
      {children}
    </article>
  );
}
