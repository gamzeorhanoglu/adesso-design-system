// url=https://www.figma.com/design/amS8gweXJwZXhCNWE8tB1o/ADS?node-id=5701-25
// source=packages/ui-web/src/components/PageHeader/PageHeader.tsx
// component=PageHeader
import figma from "figma";

const instance = figma.selectedInstance;
const title = instance.getString("Title");
const showBreadcrumb = instance.getBoolean("Show Breadcrumb");
const showNotifications = instance.getBoolean("Show Notifications");
const showSettings = instance.getBoolean("Show Settings");
const showAvatar = instance.getBoolean("Show Avatar");

export default {
  example: figma.code`<PageHeader
  title="${title}"
  ${showBreadcrumb ? "breadcrumb={<Breadcrumb aria-label=\"Page hierarchy\">{/* BreadcrumbItems */}</Breadcrumb>}" : ""}
  actions={
    <>
      ${showNotifications ? '<Button variant="icon-only" aria-label="Notifications"><BellIcon showBadge /></Button>' : ""}
      ${showSettings ? '<Button variant="icon-only" aria-label="Settings"><SettingsIcon /></Button>' : ""}
      ${showAvatar ? '<Avatar initials="AB" aria-label="User avatar" />' : ""}
    </>
  }
/>`,
  imports: ['import { Avatar, Breadcrumb, Button, PageHeader } from "@ads/ui-web"'],
  id: "ads-page-header",
  metadata: { nestable: false, props: {} }
};
