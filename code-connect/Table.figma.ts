// url=https://www.figma.com/design/amS8gweXJwZXhCNWE8tB1o/ADS?node-id=2992-2895
// source=packages/ui-web/src/components/Table/Table.tsx
// component=Table
import figma from "figma";

const instance = figma.selectedInstance;
const state = instance.getEnum("State", { default: "default", empty: "empty" }) ?? "default";
const showFooter = instance.getBoolean("Show Footer");

const header = instance.findConnectedInstance("ads-table-header")?.executeTemplate().example;
const rows = instance.findConnectedInstances((node) => node.codeConnectId() === "ads-table-row");
const empty = instance.findConnectedInstance("ads-table-empty")?.executeTemplate().example;
const footer = instance.findConnectedInstance("ads-table-footer")?.executeTemplate().example;

export default {
  example: figma.code`<Table aria-label="Records">
  ${header}
  ${state === "empty" ? empty : rows[0]?.executeTemplate().example}
  ${state === "default" ? rows[1]?.executeTemplate().example : ""}
  ${state === "default" ? rows[2]?.executeTemplate().example : ""}
  ${state === "default" ? rows[3]?.executeTemplate().example : ""}
  ${state === "default" ? rows[4]?.executeTemplate().example : ""}
  ${state === "default" ? rows[5]?.executeTemplate().example : ""}
  ${showFooter ? footer : ""}
</Table>`,
  imports: ['import { Table } from "@ads/ui-web"'],
  id: "ads-table",
  metadata: {
    nestable: true,
    props: { header: "ads-table-header", rows: "ads-table-row", footer: "ads-table-footer", empty: "ads-table-empty" }
  }
};
