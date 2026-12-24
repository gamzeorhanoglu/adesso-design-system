import { forwardRef, type HTMLAttributes, type ReactNode } from "react";
import { Text } from "../Text/Text";

export type PageHeaderTitleElement = "h1" | "h2" | "h3";

export interface PageHeaderProps extends Omit<HTMLAttributes<HTMLElement>, "title"> {
  /** Page title. */
  title: ReactNode;
  /** Heading level for the title. Defaults to `h1`. */
  titleAs?: PageHeaderTitleElement;
  /** Hierarchy slot, normally an ADS `Breadcrumb`. */
  breadcrumb?: ReactNode;
  /** Trailing slot for page-wide actions (icon-only Buttons, Avatar). */
  actions?: ReactNode;
}

/** Web App Navigation page header: breadcrumb and title on the left, page-wide actions on the right. */
export const PageHeader = forwardRef<HTMLElement, PageHeaderProps>(function PageHeader(
  { actions, breadcrumb, className, title, titleAs = "h1", ...props },
  ref
) {
  const classNames = ["ads-page-header", className].filter(Boolean).join(" ");

  return (
    <header {...props} ref={ref} className={classNames}>
      <div className="ads-page-header-main">
        <div className="ads-page-header-title-block">
          {breadcrumb}
          <Text as={titleAs} variant="heading-xs" className="ads-page-header-title">
            {title}
          </Text>
        </div>
        {actions ? <div className="ads-page-header-actions">{actions}</div> : null}
      </div>
    </header>
  );
});
