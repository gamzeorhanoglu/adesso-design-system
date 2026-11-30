import type { HTMLAttributes } from "react";
import { Pagination, type PaginationProps } from "../Pagination/Pagination";

export type TableFooterType = "pagination" | "summary";

export interface TableFooterProps extends HTMLAttributes<HTMLDivElement> {
  defaultPage?: PaginationProps["defaultPage"];
  onPageChange?: PaginationProps["onPageChange"];
  page?: PaginationProps["page"];
  pageCount?: number;
  summary?: string;
  total?: string;
  type?: TableFooterType;
}

export function TableFooter({
  className,
  defaultPage,
  onPageChange,
  page,
  pageCount = 57,
  summary = "1–10 of 48 records",
  total = "Total · ₺48,240",
  type = "pagination",
  ...props
}: TableFooterProps) {
  const classNames = ["ads-table-footer", `type-${type}`, className].filter(Boolean).join(" ");

  return (
    <div {...props} className={classNames} data-type={type}>
      <span className="ads-table-footer-summary">{summary}</span>
      {type === "pagination" ? (
        <Pagination defaultPage={defaultPage} onPageChange={onPageChange} page={page} pageCount={pageCount} />
      ) : (
        <span className="ads-table-footer-total">{total}</span>
      )}
    </div>
  );
}
