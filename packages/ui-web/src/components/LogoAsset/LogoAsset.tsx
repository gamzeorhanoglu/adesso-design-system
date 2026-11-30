import type { HTMLAttributes } from "react";
import placeholderLogo from "../../assets/partner-logo-placeholder.svg";

export interface LogoAssetProps extends HTMLAttributes<HTMLSpanElement> {
  alt?: string;
  src?: string;
}

/** Partner logo slot: 136x64 box that keeps the supplied artwork's aspect ratio. */
export function LogoAsset({ alt = "Partner logo", className, src = placeholderLogo, ...props }: LogoAssetProps) {
  const classNames = ["ads-logo-asset", className].filter(Boolean).join(" ");

  return (
    <span {...props} className={classNames}>
      <img alt={alt} src={src} />
    </span>
  );
}
