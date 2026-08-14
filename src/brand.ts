/* ============================================================
 * ERZEUGT aus tokens/tokens.json — nicht von Hand editieren.
 * Dieselbe Geometrie, die assets/logo.svg und assets/favicon.svg tragen.
 * ============================================================ */

export const BRAND_VIEWBOX = 64;
export const BRAND_RADIUS = 6.4;

export type BrandDot = { cx: number; cy: number; fill: "ink" | "accent" };

export const BRAND_DOTS: readonly BrandDot[] = [{"cx":18,"cy":18,"fill":"ink"},{"cx":46,"cy":18,"fill":"accent"},{"cx":18,"cy":46,"fill":"ink"},{"cx":46,"cy":46,"fill":"ink"}] as const;
