import "@testing-library/jest-dom/vitest";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Container } from "./Container";

describe("Container", () => {
  it("defaults to the desktop device padding", () => {
    render(<Container>Content</Container>);
    const container = screen.getByText("Content");
    expect(container).toHaveClass("ads-container", "device-desktop");
    expect(container).toHaveAttribute("data-device", "desktop");
  });

  it("supports the mobile device and forwards props", () => {
    render(
      <Container device="mobile" className="custom" id="page">
        Content
      </Container>
    );
    const container = screen.getByText("Content");
    expect(container).toHaveClass("device-mobile", "custom");
    expect(container).toHaveAttribute("id", "page");
  });

  it("defaults to the full size without a maximum width", () => {
    render(<Container>Content</Container>);
    expect(screen.getByText("Content")).toHaveClass("size-full");
  });

  it.each(["narrow", "default", "wide"] as const)("supports the %s size", (size) => {
    render(<Container size={size}>Content</Container>);
    const container = screen.getByText("Content");
    expect(container).toHaveClass(`size-${size}`);
    expect(container).toHaveAttribute("data-size", size);
  });
});
