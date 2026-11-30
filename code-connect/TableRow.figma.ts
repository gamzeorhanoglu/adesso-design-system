// url=https://www.figma.com/design/amS8gweXJwZXhCNWE8tB1o/ADS?node-id=2990-2669
// source=packages/ui-web/src/components/TableRow/TableRow.tsx
// component=TableRow
import figma from "figma";

const instance = figma.selectedInstance;
const state = instance.getEnum("State", { default: "default", hover: "hover", selected: "selected", disabled: "disabled" }) ?? "default";
const selectable = instance.getBoolean("Selectable");

export default {
  example: figma.code`<TableRow ${state === "selected" ? "selected" : ""} ${state === "disabled" ? "disabled" : ""} ${selectable ? "" : "selectable={false}"}>
  <TableCell type="person" />
  <TableCell type="value" />
</TableRow>`,
  imports: ['import { TableCell, TableRow } from "@ads/ui-web"'],
  id: "ads-table-row",
  metadata: {
    nestable: true,
    props: { cells: "ads-table-cell", runtimeState: state === "hover" ? "hover-is-runtime-managed" : state }
  }
};
