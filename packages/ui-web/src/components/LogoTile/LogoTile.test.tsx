import "@testing-library/jest-dom/vitest";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { PartnerLogoGrid } from "../PartnerLogoGrid/PartnerLogoGrid";
import { LogoAsset } from "../LogoAsset/LogoAsset";
import { LogoTile } from "./LogoTile";

describe("LogoAsset, LogoTile and PartnerLogoGrid", () => {
  it("renders a logo with the supplied source and alt text", () => {
    render(<LogoAsset alt="Acme" src="/acme.svg" />);

    expect(screen.getByRole("img", { name: "Acme" })).toHaveAttribute("src", "/acme.svg");
  });

  it("falls back to the bundled placeholder logo", () => {
    render(<LogoAsset />);

    expect(screen.getByRole("img", { name: "Partner logo" })).toHaveAttribute("src");
  });

  it("renders default and hover tiles", () => {
    const { container, rerender } = render(<LogoTile alt="Acme" />);

    expect(container.firstElementChild).toHaveClass("ads-logo-tile", "state-default");
    rerender(<LogoTile alt="Acme" state="hover" />);
    expect(container.firstElementChild).toHaveClass("state-hover");
    expect(screen.getByRole("img", { name: "Acme" })).toBeInTheDocument();
  });

  it("wraps tiles in the grid", () => {
    render(
      <PartnerLogoGrid data-testid="grid">
        <LogoTile alt="One" />
        <LogoTile alt="Two" />
      </PartnerLogoGrid>
    );

    expect(screen.getByTestId("grid")).toHaveClass("ads-partner-logo-grid");
    expect(screen.getAllByRole("img")).toHaveLength(2);
  });
});
