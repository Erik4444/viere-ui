"use client";

import {
  createContext,
  createElement,
  Fragment,
  useContext,
  useEffect,
  useRef,
  useState,
  type ComponentType,
  type HTMLAttributes,
  type MouseEventHandler,
  type ReactNode,
} from "react";
import { ViereGlyph } from "./glyph.js";

/**
 * App-Rahmen für Platform und AIR: Seitenleiste, mobiles Menü, Seitenkopf und
 * Inhaltsbereich (`.vu-page`). Beide Apps sollen gleich aussehen und sich gleich bedienen
 * lassen; was sich unterscheidet, ist nur der Inhalt der Seitenleiste.
 *
 * Gestaltet wird über `@viere/ui/shell.css` (Klassen mit `vu-`), nicht über
 * Tailwind-Klassen — Tailwind durchsucht `node_modules` nicht, und die Regeln
 * brauchen Hover, Fokus und Breakpoints, die Inline-Styles nicht können.
 */

const cx = (...parts: Array<string | false | null | undefined>): string =>
  parts.filter(Boolean).join(" ");

type LinkProps = {
  href: string;
  className?: string;
  children?: ReactNode;
  onClick?: MouseEventHandler<HTMLAnchorElement>;
  "aria-current"?: "page" | undefined;
  "aria-label"?: string;
  title?: string;
};

/**
 * Link-Komponente der App (`next/link`). Ohne Provider wird ein `<a>` gerendert.
 * Als Funktionstyp statt `ComponentType`, weil React 18 dort `propTypes` vergleicht
 * und `next/link` mit seinem breiteren `href` dann nicht passt.
 */
export type ShellLinkComponent = (props: LinkProps) => ReactNode;

const LinkContext = createContext<ShellLinkComponent | null>(null);

export function ShellLinkProvider({ link, children }: { link: ShellLinkComponent; children: ReactNode }) {
  return <LinkContext.Provider value={link}>{children}</LinkContext.Provider>;
}

function ShellLink(props: LinkProps) {
  const Link = useContext(LinkContext);
  if (Link) return createElement(Link as ComponentType<LinkProps>, props);
  return <a {...props} />;
}

const MenuIcon = () => (
  <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
    <path d="M4 6h16M4 12h16M4 18h16" />
  </svg>
);

const CloseIcon = () => (
  <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
    <path d="M18 6 6 18M6 6l12 12" />
  </svg>
);

const SignOutIcon = () => (
  <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9" />
  </svg>
);

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), summary, [tabindex]:not([tabindex="-1"])';

/**
 * Seitenleiste ab 768 px, darunter ein schwebender Menüknopf mit Schublade.
 * Die Schublade zeigt dieselbe Seitenleiste, fängt den Fokus und schließt bei
 * Escape, Navigation (`navKey`) und beim Wechsel auf die breite Ansicht.
 */
export function ShellFrame({
  sidebar,
  children,
  navKey,
  className,
  mainClassName,
  menuLabel = "Open menu",
  closeLabel = "Close menu",
}: {
  sidebar: ReactNode;
  children: ReactNode;
  /** Ändert sich bei jeder Navigation (meist der Pfad) und schließt dann das Menü. */
  navKey?: string;
  className?: string;
  mainClassName?: string;
  menuLabel?: string;
  closeLabel?: string;
}) {
  const [open, setOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  const dialog = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    setOpen(false);
  }, [navKey]);

  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    const returnFocus = menuButton.current;
    document.body.style.overflow = "hidden";
    const frame = requestAnimationFrame(() => closeButton.current?.focus());
    const wide = window.matchMedia("(min-width: 768px)");
    const onWide = () => {
      if (wide.matches) setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      const active = document.activeElement instanceof HTMLElement ? document.activeElement : null;
      // Ein Dialog über der Schublade (etwa eine Bestätigung) behält seine Tasten.
      const activeDialog = active?.closest('[role="dialog"]');
      if (activeDialog && activeDialog !== dialog.current) return;
      if (event.key === "Escape") {
        event.preventDefault();
        setOpen(false);
        return;
      }
      if (event.key !== "Tab") return;
      const items = Array.from(panel.current?.querySelectorAll<HTMLElement>(FOCUSABLE) ?? [])
        .filter((item) => item.getClientRects().length > 0);
      const first = items[0];
      const last = items[items.length - 1];
      if (!first || !last) return;
      const inside = active ? panel.current?.contains(active) : false;
      if (event.shiftKey && (active === first || !inside)) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (active === last || !inside)) {
        event.preventDefault();
        first.focus();
      }
    };
    wide.addEventListener("change", onWide);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      cancelAnimationFrame(frame);
      wide.removeEventListener("change", onWide);
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
      requestAnimationFrame(() => {
        if (returnFocus?.getClientRects().length) returnFocus.focus();
      });
    };
  }, [open]);

  return (
    <div className={cx("vu-shell", className)}>
      <aside className="vu-sidebar" data-shell-sidebar>
        {sidebar}
      </aside>
      <button
        ref={menuButton}
        type="button"
        className="vu-menu-button"
        aria-label={menuLabel}
        aria-expanded={open}
        aria-controls="vu-mobile-nav"
        data-testid="mobile-menu-bubble"
        onClick={() => setOpen(true)}
      >
        <MenuIcon />
      </button>
      {open ? (
        <div ref={dialog} id="vu-mobile-nav" className="vu-drawer" role="dialog" aria-modal="true" aria-label="Navigation">
          <button type="button" tabIndex={-1} aria-label={closeLabel} className="vu-drawer-backdrop" onClick={() => setOpen(false)} />
          <aside ref={panel} className="vu-drawer-panel">
            <div className="vu-drawer-top">
              <button ref={closeButton} type="button" className="vu-icon-button" aria-label={closeLabel} onClick={() => setOpen(false)}>
                <CloseIcon />
              </button>
            </div>
            {sidebar}
          </aside>
        </div>
      ) : null}
      <main className={cx("vu-main", mainClassName)} data-workspace>
        {children}
      </main>
    </div>
  );
}

/**
 * Marke oben in der Seitenleiste: Zeichen, „Viere Tech“ und der Produktname darunter.
 * `mark` ersetzt das Zeichen des Pakets, solange die Apps das neuere V-Zeichen führen.
 */
export function SidebarBrand({ href, product, mark }: { href: string; product: string; mark?: ReactNode }) {
  return (
    <ShellLink href={href} className="vu-brand">
      {mark ? <span className="vu-brand-glyph" aria-hidden="true">{mark}</span> : <ViereGlyph className="vu-brand-glyph" />}
      <span className="vu-brand-text">
        <span className="vu-brand-name">Viere Tech</span>
        <span className="vu-brand-product">{product}</span>
      </span>
    </ShellLink>
  );
}

/** Abschnittsname in der Seitenleiste, optional mit einer Aktion rechts. */
export function SidebarLabel({ children, action, className }: { children: ReactNode; action?: ReactNode; className?: string }) {
  return (
    <div className={cx("vu-sidebar-label", className)}>
      <span>{children}</span>
      {action}
    </div>
  );
}

export function SidebarNavItem({
  href,
  icon,
  label,
  active = false,
  onClick,
  trailing,
  className,
}: {
  href: string;
  icon?: ReactNode;
  label: ReactNode;
  active?: boolean;
  onClick?: MouseEventHandler<HTMLAnchorElement>;
  /** Rechts in der Zeile, etwa ein Zähler. */
  trailing?: ReactNode;
  className?: string;
}) {
  return (
    <ShellLink
      href={href}
      onClick={onClick}
      aria-current={active ? "page" : undefined}
      className={cx("vu-nav-item", active && "vu-nav-item-active", className)}
    >
      {icon ? <span className="vu-nav-icon" aria-hidden="true">{icon}</span> : null}
      <span className="vu-nav-label">{label}</span>
      {trailing}
    </ShellLink>
  );
}

/** Fußzone der Seitenleiste: steht unten, durch eine Linie abgesetzt. */
export function SidebarFooter({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cx("vu-sidebar-footer", className)}>{children}</div>;
}

/** Wer angemeldet ist, Weg zum Konto und Abmelden — in beiden Apps an derselben Stelle. */
export function SidebarAccount({
  href,
  name,
  detail,
  onSignOut,
  signOutLabel = "Sign out",
}: {
  href: string;
  name: string;
  detail?: ReactNode;
  onSignOut?: () => void;
  signOutLabel?: string;
}) {
  const initial = (name.trim()[0] ?? "?").toUpperCase();
  return (
    <div className="vu-account">
      <ShellLink href={href} className="vu-account-link" title={name}>
        <span className="vu-account-initial" aria-hidden="true">{initial}</span>
        <span className="vu-account-text">
          <span className="vu-account-name">{name}</span>
          {detail ? <span className="vu-account-detail">{detail}</span> : null}
        </span>
      </ShellLink>
      {onSignOut ? (
        <button type="button" className="vu-icon-button" onClick={onSignOut} aria-label={signOutLabel} title={signOutLabel}>
          <SignOutIcon />
        </button>
      ) : null}
    </div>
  );
}

/** Impressum und Datenschutz bleiben auf jeder Seite mit einem Klick erreichbar. */
export function SidebarLegal({ links }: { links: Array<{ href: string; label: string }> }) {
  return (
    <p className="vu-legal">
      {links.map((link, i) => (
        <Fragment key={link.href}>
          {i > 0 ? <span aria-hidden="true"> · </span> : null}
          <ShellLink href={link.href} className="vu-legal-link">{link.label}</ShellLink>
        </Fragment>
      ))}
    </p>
  );
}

type PageHeaderProps = Omit<HTMLAttributes<HTMLElement>, "title"> & {
  title: string;
  description?: ReactNode;
  /** Aktionen rechts; alternativ als Kinder übergeben. */
  actions?: ReactNode;
};

/** Titelzeile einer Seite: bleibt beim Scrollen oben, Inhalt bündig mit `.vu-page`. */
export function PageHeader({ title, description, actions, children, className, ...props }: PageHeaderProps) {
  const headerActions = actions ?? children;
  return (
    <header className={cx("vu-page-header", className)} {...props}>
      <div className="vu-page-header-inner">
        <div className="vu-page-heading">
          <h1 className="vu-page-title">{title}</h1>
          {description ? <p className="vu-page-description">{description}</p> : null}
        </div>
        {headerActions ? <div className="vu-page-actions">{headerActions}</div> : null}
      </div>
    </header>
  );
}

/** Wahl zwischen hell und dunkel, für Account bzw. Settings. Hell ist der Standard. */
export function AppearanceControl({
  value,
  onChange,
  labels = { light: "Light", dark: "Dark" },
}: {
  value: "light" | "dark";
  onChange: (value: "light" | "dark") => void;
  labels?: { light: string; dark: string };
}) {
  return (
    <div className="vu-segmented" role="radiogroup" aria-label="Appearance">
      {(["light", "dark"] as const).map((option) => (
        <button
          key={option}
          type="button"
          role="radio"
          aria-checked={value === option}
          className={cx("vu-segment", value === option && "vu-segment-active")}
          onClick={() => onChange(option)}
        >
          {labels[option]}
        </button>
      ))}
    </div>
  );
}
