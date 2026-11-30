// url=https://www.figma.com/design/amS8gweXJwZXhCNWE8tB1o/ADS?node-id=2988-2508
// source=packages/ui-web/src/components/TableHeader/TableHeader.tsx
// component=TableHeader
import figma from "figma";

const instance = figma.selectedInstance;
const selectable = instance.getBoolean("Selectable");

export default {
  example: figma.code`<TableHeader ${selectable ? "" : "selectable={false}"}>
  <TableHeaderCell label="Column label" />
</TableHeader>`,
  imports: ['import { TableHeader, TableHeaderCell } from "@ads/ui-web"'],
  id: "ads-table-header",
  metadata: {
    nestable: true,
    props: { cells: "ads-table-header-cell" }
  }
};
