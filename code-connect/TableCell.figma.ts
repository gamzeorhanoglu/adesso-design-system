// url=https://www.figma.com/design/amS8gweXJwZXhCNWE8tB1o/ADS?node-id=2989-2553
// source=packages/ui-web/src/components/TableCell/TableCell.tsx
// component=TableCell
import figma from "figma";

const instance = figma.selectedInstance;
const type = instance.getEnum("Type", { value: "value", person: "person", identity: "identity", status: "status", tag: "tag", actions: "actions", checkbox: "checkbox" }) ?? "value";

const value = instance.getString("Value");
const name = instance.getString("Name");
const supportingText = instance.getString("Supporting text");
const showAvatar = instance.getBoolean("Show Avatar");
const person = type === "person" || type === "identity";

export default {
  example: figma.code`<TableCell
  type="${type}"
  ${type === "value" ? figma.code`value="${value}"` : ""}
  ${person ? figma.code`name="${name}" showAvatar={${showAvatar}}` : ""}
  ${type === "identity" ? figma.code`supportingText="${supportingText}"` : ""}
/>`,
  imports: ['import { TableCell } from "@ads/ui-web"'],
  id: "ads-table-cell",
  metadata: {
    nestable: true,
    props: { type, checkbox: "ads-checkbox", avatar: "ads-avatar", tag: "ads-tag", actions: "ads-button-icon-only" }
  }
};
