import "@testing-library/jest-dom/vitest";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Text } from "./Text";

describe("Text", () => {
  it("defaults to a body paragraph", () => {
    render(<Text>Copy</Text>);
    const text = screen.getByText("Copy");
    expect(text.tagName).toBe("P");
    expect(text).toHaveClass("ads-text", "variant-body-md-regular");
    expect(text).toHaveAttribute("data-variant", "body-md-regular");
  });

  it("renders heading roles as h2 unless another level is given", () => {
    const { rerender } = render(<Text variant="heading-xl">Title</Text>);
    expect(screen.getByRole("heading", { level: 2, name: "Title" })).toHaveClass("variant-heading-xl");

    rerender(
      <Text variant="heading-xl" as="h1">
        Title
      </Text>
    );
    expect(screen.getByRole("heading", { level: 1, name: "Title" })).toBeInTheDocument();
  });

  it.each(["label-md-standard", "caption-regular"] as const)("renders %s as a span", (variant) => {
    render(<Text variant={variant}>Meta</Text>);
    expect(screen.getByText("Meta").tagName).toBe("SPAN");
  });

  it("truncates and keeps custom classes", () => {
    render(
      <Text truncate className="custom">
        Long copy
      </Text>
    );
    expect(screen.getByText("Long copy")).toHaveClass("truncate", "custom");
  });
});
