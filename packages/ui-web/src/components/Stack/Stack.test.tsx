import "@testing-library/jest-dom/vitest";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Stack } from "./Stack";

describe("Stack", () => {
  it("defaults to a vertical stack with a medium gap", () => {
    render(<Stack>Content</Stack>);
    const stack = screen.getByText("Content");
    expect(stack).toHaveClass("ads-stack", "direction-vertical", "gap-md");
    expect(stack).toHaveAttribute("data-direction", "vertical");
  });

  it.each(["xs", "sm", "md", "lg", "xl"] as const)("supports the %s gap", (gap) => {
    render(<Stack gap={gap}>Content</Stack>);
    expect(screen.getByText("Content")).toHaveClass(`gap-${gap}`);
  });

  it("supports the horizontal direction and forwards props", () => {
    render(
      <Stack direction="horizontal" role="group" aria-label="Actions">
        Content
      </Stack>
    );
    const stack = screen.getByRole("group", { name: "Actions" });
    expect(stack).toHaveClass("direction-horizontal");
  });
});
