import { AlertTriangleIcon, PlusIcon, SearchIcon } from "@ads/icons";
import type { HTMLAttributes } from "react";

export type TableEmptyType = "no-results" | "no-items" | "error";

export interface TableEmptyProps extends Omit<HTMLAttributes<HTMLDivElement>, "title"> {
  description?: string;
  title?: string;
  type?: TableEmptyType;
}

const content: Record<TableEmptyType, { description: string; title: string }> = {
  "no-results": { title: "No results found", description: "Try adjusting your search or filters." },
  "no-items": { title: "No items yet", description: "Create your first item to populate this table." },
  error: { title: "Unable to load data", description: "Check your connection and try again." }
};

const icons = { "no-results": SearchIcon, "no-items": PlusIcon, error: AlertTriangleIcon } as const;

export function TableEmpty({ className, description, title, type = "no-results", ...props }: TableEmptyProps) {
  const Icon = icons[type];
  const classNames = ["ads-table-empty", `type-${type}`, className].filter(Boolean).join(" ");

  return (
    <div role={type === "error" ? "alert" : "status"} {...props} className={classNames} data-type={type}>
      <span aria-hidden="true" className="ads-table-empty-icon">
        <Icon size="sm" />
      </span>
      <p className="ads-table-empty-title">{title ?? content[type].title}</p>
      <p className="ads-table-empty-description">{description ?? content[type].description}</p>
    </div>
  );
}
