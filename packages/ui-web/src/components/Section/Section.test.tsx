import "@testing-library/jest-dom/vitest";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Section } from "./Section";

describe("Section", () => {
  it("defaults to a base, medium-spacing section band", () => {
    render(<Section aria-label="Intro">Content</Section>);

    const section = screen.getByRole("region", { name: "Intro" });
    expect(section.tagName).toBe("SECTION");
    expect(section).toHaveClass("ads-section", "surface-base", "spacing-md");
    expect(section).toHaveAttribute("data-surface", "base");
    expect(section).toHaveAttribute("data-spacing", "md");
  });

  it.each(["base", "surface", "raised", "inset"] as const)("supports the %s surface", (surface) => {
    render(<Section surface={surface}>Content</Section>);
    expect(screen.getByText("Content")).toHaveClass(`surface-${surface}`);
  });

  it.each(["sm", "md", "lg", "xl"] as const)("supports %s spacing", (spacing) => {
    render(<Section spacing={spacing}>Content</Section>);
    expect(screen.getByText("Content")).toHaveClass(`spacing-${spacing}`);
  });

  it("renders the requested semantic element and keeps custom classes", () => {
    render(
      <Section as="footer" className="custom">
        Content
      </Section>
    );
    const footer = screen.getByText("Content");
    expect(footer.tagName).toBe("FOOTER");
    expect(footer).toHaveClass("ads-section", "custom");
  });
});
