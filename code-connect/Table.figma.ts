// url=https://www.figma.com/design/amS8gweXJwZXhCNWE8tB1o/ADS?node-id=2992-2895
// source=packages/ui-web/src/components/Table/Table.tsx
// component=Table
import figma from "figma";

const instance = figma.selectedInstance;
const state = instance.getEnum("State", { default: "default", empty: "empty" }) ?? "default";
const showFooter = instance.getBoolean("Show Footer");

export default {
  example: figma.code`<Table aria-label="Records">
  <TableHeader />
  ${state === "empty" ? "<TableEmpty />" : "<TableRow />"}
  ${showFooter ? "<TableFooter />" : ""}
</Table>`,
  imports: ['import { Table, TableEmpty, TableFooter, TableHeader, TableRow } from "@ads/ui-web"'],
  id: "ads-table",
  metadata: {
    nestable: true,
    props: { header: "ads-table-header", rows: "ads-table-row", footer: "ads-table-footer", empty: "ads-table-empty" }
  }
};
