# Table composition

Read this before building a table with the ADS Table family. Use the published
`Table`, `TableHeader`, `TableHeaderCell`, `TableRow`, `TableCell`, `TableFooter`,
and `TableEmpty` primitives. Do not build a parallel table from local controls.

Keep the header, rows and footer at 48 px. Use the 20 px ADS Checkbox in the
48 px selection column.

## Plan the columns

1. List the actual fields and actions in the source data. Give each field one
   column and a clear, short header. Keep the same order in every row.
2. Use the same `selectable` value on `TableHeader` and every `TableRow`. Only
   include selection when the product has a bulk action.
3. Put row actions last. Use `TableHeaderCell sort="actions" label="İşlem"`
   for a localized action heading and `TableCell type="actions"` in every row.
   Header and row action slots share a 140px width and right alignment.
4. The other columns divide the available width equally. If the content needs
   different column proportions, do not adjust individual cells with page CSS:
   first define and implement one shared column template for the Table family.
   Check the result at the actual viewport width; allow horizontal scrolling in
   the surrounding page when the complete table cannot remain legible.

## Choose the cell from its content

| Content | ADS cell | Notes |
| --- | --- | --- |
| Name with avatar, one line | `person` | Use `name`, optionally `initials`; e.g. employee. |
| Name with secondary detail | `identity` | Use `name` and `supportingText`; e.g. leave type and category. |
| Plain text, date, date range, number, duration | `value` | Format the value before passing it. The text fills its cell and truncates with an ellipsis when necessary; the full value remains in its title. Do not create a new pill just for a number. |
| Workflow state | `status` | Use `statusLabel` and an existing ADS Tag color through `tagColor`. Default is green soft. |
| Category or compact label | `tag` | Use `tagLabel`; default is orange solid. Override with existing ADS `tagColor`/`tagVariant` only when the meaning calls for it. |
| Edit, view, delete | `actions` | Supply meaningful localized action labels and handlers. |
| Row selection | `checkbox` | Prefer the `selectable` prop on Header and Row so selection stays consistent. |

Status color is a data mapping, not an incidental style choice. Define a stable
mapping for the product's states using existing ADS Tag colors: for example,
approved → green soft, pending → orange soft, rejected → red soft. Do not infer
the color from arbitrary display text or use color as the only status cue. Keep
the visible status label. A duration badge such as “5 gün” is a Tag cell only if
the product treats duration as a labeled category; otherwise use `value`.
For visual emphasis and badge use, follow `references/tag-usage.md`.

## Verify the composed table

- Compare each header's horizontal position with its cells across all rows.
- Check one-line person cells, two-line identity cells, longer names, long date
  ranges, each status, and the widest action group.
- Check truncation without losing the full meaning: provide an accessible title
  or another way to read data that cannot fit, and do not truncate action labels
  used by assistive technology.
- Verify sorting and selection behavior with the same columns and order.
- Inspect the intended desktop and narrow layouts; report any unresolved width
  or overflow issue instead of silently hiding a requested column.
