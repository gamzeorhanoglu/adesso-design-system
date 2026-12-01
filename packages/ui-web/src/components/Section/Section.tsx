import { createElement, forwardRef, type HTMLAttributes } from "react";

export type SectionSurface = "base" | "surface" | "raised" | "inset";
export type SectionSpacing = "sm" | "md" | "lg" | "xl";
export type SectionElement = "section" | "div" | "main" | "aside" | "header" | "footer";

export interface SectionProps extends HTMLAttributes<HTMLElement> {
  /** Semantic element. A `section` landmark needs an accessible name (`aria-label` or `aria-labelledby`). */
  as?: SectionElement;
  spacing?: SectionSpacing;
  surface?: SectionSurface;
}

/** Full-width page band: a semantic neutral surface with vertical rhythm from `layout/scale`. */
export const Section = forwardRef<HTMLElement, SectionProps>(function Section(
  { as = "section", children, className, spacing = "md", surface = "base", ...props },
  ref
) {
  const classNames = ["ads-section", `surface-${surface}`, `spacing-${spacing}`, className]
    .filter(Boolean)
    .join(" ");

  return createElement(
    as,
    { ...props, ref, className: classNames, "data-surface": surface, "data-spacing": spacing },
    children
  );
});
