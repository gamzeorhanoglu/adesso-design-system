import { useSyncExternalStore } from "react";

export type AdsBreakpoint = "mobile" | "tablet" | "desktop";
/** Value for the `device` prop of ADS components that ship desktop and mobile layouts. */
export type AdsDevice = "desktop" | "mobile";

/**
 * Minimum viewport widths in px. They mirror the ADS Figma variables
 * `layout/breakpoint/tablet` and `layout/breakpoint/desktop`;
 * scripts/validate-contracts.mjs keeps them in sync.
 */
export const ADS_BREAKPOINTS = { tablet: 768, desktop: 1200 } as const;

const queries = {
  desktop: `(min-width: ${ADS_BREAKPOINTS.desktop}px)`,
  tablet: `(min-width: ${ADS_BREAKPOINTS.tablet}px)`
};

function canMatchMedia() {
  return typeof window !== "undefined" && typeof window.matchMedia === "function";
}

function readBreakpoint(): AdsBreakpoint {
  if (window.matchMedia(queries.desktop).matches) return "desktop";
  if (window.matchMedia(queries.tablet).matches) return "tablet";
  return "mobile";
}

function subscribe(onChange: () => void) {
  if (!canMatchMedia()) return () => {};
  const lists = [window.matchMedia(queries.desktop), window.matchMedia(queries.tablet)];
  for (const list of lists) list.addEventListener("change", onChange);
  return () => {
    for (const list of lists) list.removeEventListener("change", onChange);
  };
}

export interface UseBreakpointOptions {
  /** Breakpoint used during server rendering and where `matchMedia` is unavailable. */
  fallback?: AdsBreakpoint;
}

export interface UseBreakpointResult {
  breakpoint: AdsBreakpoint;
  /** `mobile` below `layout/breakpoint/tablet`, otherwise `desktop`. */
  device: AdsDevice;
  isMobile: boolean;
  isTablet: boolean;
  isDesktop: boolean;
}

/** Reports the current ADS breakpoint so pages can switch layouts (e.g. Sidebar and PageHeader ↔ Web App Mobile Header) without CSS. */
export function useBreakpoint({ fallback = "desktop" }: UseBreakpointOptions = {}): UseBreakpointResult {
  const breakpoint = useSyncExternalStore(
    subscribe,
    () => (canMatchMedia() ? readBreakpoint() : fallback),
    () => fallback
  );

  return {
    breakpoint,
    device: breakpoint === "mobile" ? "mobile" : "desktop",
    isMobile: breakpoint === "mobile",
    isTablet: breakpoint === "tablet",
    isDesktop: breakpoint === "desktop"
  };
}
