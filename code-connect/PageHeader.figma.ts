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

const breadcrumb = instance.findInstance("Breadcrumb");
const breadcrumbCode = showBreadcrumb && breadcrumb.type === "INSTANCE" && breadcrumb.hasCodeConnect()
  ? breadcrumb.executeTemplate().example
  : undefined;
const avatar = instance.findInstance("User Avatar");
const avatarCode = showAvatar && avatar.type === "INSTANCE" && avatar.hasCodeConnect()
  ? avatar.executeTemplate().example
  : undefined;
const initials = instance.findText("Initials");

export default {
  example: figma.code`<PageHeader
  title="${title}"
  ${breadcrumbCode ? figma.code`breadcrumb={${breadcrumbCode}}` : ""}
  actions={
    <>
      ${showNotifications ? '<Button variant="icon-only" size="small" aria-label="Notifications"><BellIcon size="sm" /></Button>' : ""}
      ${showSettings ? '<Button variant="icon-only" size="small" aria-label="Settings"><SettingsIcon size="sm" /></Button>' : ""}
      ${avatarCode ?? (showAvatar && initials.type === "TEXT"
        ? figma.code`<Avatar initials="${initials.textContent}" aria-label="User avatar" />`
        : "")}
    </>
  }
/>`,
  imports: [
    'import { Avatar, Button, PageHeader } from "@ads/ui-web"',
    'import { BellIcon, SettingsIcon } from "@ads/icons"'
  ],
  id: "ads-page-header",
  metadata: { nestable: false, props: {} }
};
