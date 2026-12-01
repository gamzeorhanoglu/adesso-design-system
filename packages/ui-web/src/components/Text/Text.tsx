import { createElement, forwardRef, type HTMLAttributes } from "react";

/** ADS typography roles from the Figma `Typography` collection (`text/<role>`). */
export type TextVariant =
  | "heading-3xl"
  | "heading-2xl"
  | "heading-xl"
  | "heading-lg"
  | "heading-md"
  | "heading-sm"
  | "heading-xs"
  | "body-lg-regular"
  | "body-lg-medium"
  | "body-lg-bold"
  | "body-md-regular"
  | "body-md-medium"
  | "body-md-bold"
  | "body-sm-regular"
  | "body-sm-medium"
  | "body-sm-bold"
  | "body-xs-regular"
  | "body-xs-medium"
  | "body-xs-bold"
  | "label-lg-standard"
  | "label-lg-loose"
  | "label-md-standard"
  | "label-md-loose"
  | "label-sm-standard"
  | "label-sm-loose"
  | "caption-regular"
  | "caption-medium"
  | "caption-bold";

export type TextElement =
  | "h1"
  | "h2"
  | "h3"
  | "h4"
  | "h5"
  | "h6"
  | "p"
  | "span"
  | "div"
  | "strong"
  | "em"
  | "small"
  | "label"
  | "figcaption"
  | "legend";

export interface TextProps extends HTMLAttributes<HTMLElement> {
  /** Typography role. Keep visual size independent from the heading level chosen with `as`. */
  variant?: TextVariant;
  /** Semantic element. Defaults to `h2` for heading roles, `p` for body roles and `span` otherwise. */
  as?: TextElement;
  /** Clips the text to one line with an ellipsis. */
  truncate?: boolean;
}

function defaultElement(variant: TextVariant): TextElement {
  if (variant.startsWith("heading-")) return "h2";
  if (variant.startsWith("body-")) return "p";
  return "span";
}

/** Renders text in an ADS typography role. Colour is inherited from the surrounding component. */
export const Text = forwardRef<HTMLElement, TextProps>(function Text(
  { as, children, className, truncate = false, variant = "body-md-regular", ...props },
  ref
) {
  const classNames = ["ads-text", `variant-${variant}`, truncate && "truncate", className]
    .filter(Boolean)
    .join(" ");

  return createElement(
    as ?? defaultElement(variant),
    { ...props, ref, className: classNames, "data-variant": variant },
    children
  );
});
