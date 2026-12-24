import { renderToStaticMarkup } from "react-dom/server";
import { BellIcon, HomeIcon, SettingsIcon } from "@ads/icons";
import { Avatar } from "../packages/ui-web/src/components/Avatar/Avatar";
import { Breadcrumb } from "../packages/ui-web/src/components/Breadcrumb/Breadcrumb";
import { BreadcrumbItem } from "../packages/ui-web/src/components/BreadcrumbItem/BreadcrumbItem";
import { Button } from "../packages/ui-web/src/components/Button/Button";
import { PageHeader } from "../packages/ui-web/src/components/PageHeader/PageHeader";
import { Sidebar } from "../packages/ui-web/src/components/Sidebar/Sidebar";

const { sidebar, pageHeader } = require("../../ads.config.json").figma.mappings;

const items = [
  { id: "home", label: "Home", href: "../index.html", icon: <HomeIcon size="sm" /> },
  { id: "accounts", label: "Accounts", href: "#accounts", active: true },
  { id: "settings", label: "Settings", href: "#settings", icon: <SettingsIcon size="sm" /> },
];

function renderSidebar(open: boolean) {
  return renderToStaticMarkup(
    <Sidebar
      data-ads-node={sidebar.nodeId}
      open={open}
      items={items}
      errorItemLabel="Sign out"
      profile={{ name: "John Doe", initials: "JD", role: "Product Designer" }} />
  );
}

export const expanded = renderSidebar(true);
export const collapsed = renderSidebar(false);
export const header = renderToStaticMarkup(
  <PageHeader
    data-ads-node={pageHeader.nodeId}
    title="Account Management"
    breadcrumb={
      <Breadcrumb>
        <BreadcrumbItem href="../index.html">Home</BreadcrumbItem>
        <BreadcrumbItem current>Accounts</BreadcrumbItem>
      </Breadcrumb>
    }
    actions={
      <>
        <Button variant="icon-only" aria-label="Notifications"><BellIcon size="md" /></Button>
        <Button variant="icon-only" aria-label="Settings"><SettingsIcon size="md" /></Button>
        <Avatar initials="JD" aria-label="John Doe" />
      </>
    }
  />
);
