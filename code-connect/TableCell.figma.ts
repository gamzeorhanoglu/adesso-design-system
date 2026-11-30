// url=https://www.figma.com/design/amS8gweXJwZXhCNWE8tB1o/ADS?node-id=2989-2553
// source=packages/ui-web/src/components/TableCell/TableCell.tsx
// component=TableCell
import figma from "figma";

const instance = figma.selectedInstance;
const type = instance.getEnum("Type", { value: "value", person: "person", identity: "identity", status: "status", tag: "tag", actions: "actions", checkbox: "checkbox" }) ?? "value";

export default {
  example: figma.code`<TableCell type="${type}" />`,
  imports: ['import { TableCell } from "@ads/ui-web"'],
  id: "ads-table-cell",
  metadata: {
    nestable: true,
    props: { type, checkbox: "ads-checkbox", avatar: "ads-avatar", tag: "ads-tag", actions: "ads-button-icon-only" }
  }
};
