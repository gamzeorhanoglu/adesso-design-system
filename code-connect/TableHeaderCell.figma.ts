// url=https://www.figma.com/design/amS8gweXJwZXhCNWE8tB1o/ADS?node-id=2987-2505
// source=packages/ui-web/src/components/TableHeaderCell/TableHeaderCell.tsx
// component=TableHeaderCell
import figma from "figma";

const instance = figma.selectedInstance;
const sort = instance.getEnum("Sort", { default: "default", ascending: "ascending", descending: "descending", actions: "actions" }) ?? "default";
const label = instance.getString("Label");

export default {
  example: figma.code`<TableHeaderCell sort="${sort}" ${label ? figma.code`label="${label}"` : ""} />`,
  imports: ['import { TableHeaderCell } from "@ads/ui-web"'],
  id: "ads-table-header-cell",
  metadata: {
    nestable: true,
    props: { sort }
  }
};
