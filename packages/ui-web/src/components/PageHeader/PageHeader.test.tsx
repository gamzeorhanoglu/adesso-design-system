import "@testing-library/jest-dom/vitest";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Avatar } from "../Avatar/Avatar";
import { Breadcrumb } from "../Breadcrumb/Breadcrumb";
import { BreadcrumbItem } from "../BreadcrumbItem/BreadcrumbItem";
import { PageHeader } from "./PageHeader";

describe("PageHeader", () => {
  it("renders the title as an h1 inside a header landmark", () => {
    render(<PageHeader title="Account Management" />);
    expect(screen.getByRole("banner")).toHaveClass("ads-page-header");
    expect(screen.getByRole("heading", { level: 1, name: "Account Management" })).toHaveClass(
      "ads-text",
      "variant-heading-sm"
    );
  });

  it("supports another heading level", () => {
    render(<PageHeader title="Accounts" titleAs="h2" />);
    expect(screen.getByRole("heading", { level: 2, name: "Accounts" })).toBeInTheDocument();
  });

  it("renders the breadcrumb and actions slots", () => {
    render(
      <PageHeader
        title="Account Management"
        breadcrumb={
          <Breadcrumb aria-label="Page hierarchy">
            <BreadcrumbItem href="/">Home</BreadcrumbItem>
            <BreadcrumbItem current>Accounts</BreadcrumbItem>
          </Breadcrumb>
        }
        actions={<Avatar initials="GO" aria-label="Gamze Orhanoglu" />}
      />
    );
    expect(screen.getByRole("navigation", { name: "Page hierarchy" })).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "Gamze Orhanoglu" })).toBeInTheDocument();
  });

  it("omits the actions container when no actions are given and forwards props", () => {
    const { container } = render(<PageHeader title="T" className="custom" id="ph" />);
    expect(container.querySelector(".ads-page-header-actions")).toBeNull();
    expect(screen.getByRole("banner")).toHaveClass("custom");
    expect(screen.getByRole("banner")).toHaveAttribute("id", "ph");
  });
});
