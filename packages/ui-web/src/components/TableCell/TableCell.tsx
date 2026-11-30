import { EditIcon, EyeIcon, TrashIcon } from "@ads/icons";
import type { ChangeEventHandler, HTMLAttributes } from "react";
import { Avatar } from "../Avatar/Avatar";
import { Button } from "../Button/Button";
import { Checkbox } from "../Checkbox/Checkbox";
import { Tag } from "../Tag/Tag";

export type TableCellType = "value" | "person" | "identity" | "status" | "tag" | "actions" | "checkbox";

export interface TableCellProps extends HTMLAttributes<HTMLDivElement> {
  checkboxLabel?: string;
  checked?: boolean;
  deleteLabel?: string;
  disabled?: boolean;
  editLabel?: string;
  indeterminate?: boolean;
  initials?: string;
  name?: string;
  onCheckedChange?: ChangeEventHandler<HTMLInputElement>;
  onDelete?: () => void;
  onEdit?: () => void;
  onView?: () => void;
  showAvatar?: boolean;
  statusLabel?: string;
  supportingText?: string;
  tagLabel?: string;
  type?: TableCellType;
  value?: string;
  viewLabel?: string;
}

function toInitials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
}

export function TableCell({
  checkboxLabel = "Select row",
  checked,
  className,
  deleteLabel = "Delete",
  disabled,
  editLabel = "Edit",
  indeterminate,
  initials,
  name = "John Doe",
  onCheckedChange,
  onDelete,
  onEdit,
  onView,
  showAvatar = true,
  statusLabel = "Lorem Ipsum",
  supportingText = "Product Designer",
  tagLabel = "Lorem Ipsum",
  type = "value",
  value = "Value",
  viewLabel = "View",
  ...props
}: TableCellProps) {
  const classNames = ["ads-table-cell", `type-${type}`, className].filter(Boolean).join(" ");
  const avatarInitials = initials ?? toInitials(name);

  return (
    <div role="cell" {...props} className={classNames} data-type={type}>
      {type === "value" ? <span className="ads-table-cell-value">{value}</span> : null}
      {type === "person" ? (
        <>
          {showAvatar ? <Avatar aria-label={name} initials={avatarInitials} size="small" /> : null}
          <span className="ads-table-cell-value">{name}</span>
        </>
      ) : null}
      {type === "identity" ? (
        <>
          {showAvatar ? <Avatar aria-label={name} initials={avatarInitials} size="small" /> : null}
          <span className="ads-table-cell-identity">
            <span className="ads-table-cell-name">{name}</span>
            <span className="ads-table-cell-supporting">{supportingText}</span>
          </span>
        </>
      ) : null}
      {type === "status" ? (
        <Tag color="green" size="small" variant="soft">
          {statusLabel}
        </Tag>
      ) : null}
      {type === "tag" ? (
        <Tag color="orange" size="small" variant="solid">
          {tagLabel}
        </Tag>
      ) : null}
      {type === "actions" ? (
        <>
          <Button aria-label={editLabel} onClick={onEdit} size="small" variant="icon-only">
            <EditIcon size="sm" />
          </Button>
          <Button aria-label={viewLabel} onClick={onView} size="small" variant="icon-only">
            <EyeIcon size="sm" />
          </Button>
          <Button aria-label={deleteLabel} onClick={onDelete} size="small" variant="icon-only">
            <TrashIcon size="sm" />
          </Button>
        </>
      ) : null}
      {type === "checkbox" ? (
        <Checkbox
          aria-label={checkboxLabel}
          checked={checked}
          disabled={disabled}
          indeterminate={indeterminate}
          onChange={onCheckedChange}
        />
      ) : null}
    </div>
  );
}
