import "@testing-library/jest-dom/vitest";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Grid } from "./Grid";

describe("Grid", () => {
  it("defaults to three columns with a medium gap", () => {
    render(<Grid>Content</Grid>);
    const grid = screen.getByText("Content");
    expect(grid).toHaveClass("ads-grid", "columns-3", "gap-md");
    expect(grid).toHaveAttribute("data-columns", "3");
  });

  it.each([1, 2, 3, 4, 6, 12] as const)("supports %i columns", (columns) => {
    render(<Grid columns={columns}>Content</Grid>);
    expect(screen.getByText("Content")).toHaveClass(`columns-${columns}`);
  });

  it.each(["sm", "md", "lg"] as const)("supports the %s gap", (gap) => {
    render(<Grid gap={gap}>Content</Grid>);
    expect(screen.getByText("Content")).toHaveClass(`gap-${gap}`);
  });

  it.each(["8-4", "4-8", "9-3", "3-9"] as const)("supports the %s ratio instead of columns", (ratio) => {
    render(<Grid ratio={ratio} columns={4}>Content</Grid>);
    const grid = screen.getByText("Content");
    expect(grid).toHaveClass(`ratio-${ratio}`);
    expect(grid).not.toHaveClass("columns-4");
    expect(grid).toHaveAttribute("data-ratio", ratio);
  });
});
