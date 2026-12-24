// url=https://www.figma.com/design/amS8gweXJwZXhCNWE8tB1o/ADS?node-id=2990-2669
// source=packages/ui-web/src/components/TableRow/TableRow.tsx
// component=TableRow
import figma from "figma";

const instance = figma.selectedInstance;
const state = instance.getEnum("State", { default: "default", hover: "hover", selected: "selected", disabled: "disabled" }) ?? "default";
const selectable = instance.getBoolean("Show Selection");

const cells = instance.findConnectedInstances(
  (node) => node.codeConnectId() === "ads-table-cell" && node.name !== "Table/Cell"
);

export default {
  example: figma.code`<TableRow
  state="${state}"
  selectable={${selectable}}
  ${state === "selected" ? "selected" : ""}
  ${state === "disabled" ? "disabled" : ""}
>
  ${cells[0]?.executeTemplate().example}
  ${cells[1]?.executeTemplate().example}
  ${cells[2]?.executeTemplate().example}
  ${cells[3]?.executeTemplate().example}
  ${cells[4]?.executeTemplate().example}
</TableRow>`,
  imports: ['import { TableRow } from "@ads/ui-web"'],
  id: "ads-table-row",
  metadata: {
    nestable: true,
    props: { cells: "ads-table-cell", runtimeState: state === "hover" ? "hover-is-runtime-managed" : state }
  }
};
