import "@testing-library/jest-dom/vitest";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Grid } from "../Grid/Grid";
import { GridItem } from "./GridItem";

describe("GridItem", () => {
  it("defaults to a single-column span", () => {
    render(<GridItem>Content</GridItem>);
    const item = screen.getByText("Content");
    expect(item).toHaveClass("ads-grid-item", "span-1");
    expect(item).toHaveAttribute("data-span", "1");
  });

  it.each([2, 4, 6, 8, 12] as const)("spans %i columns inside a 12-column grid", (span) => {
    render(
      <Grid columns={12}>
        <GridItem span={span}>Content</GridItem>
      </Grid>
    );
    expect(screen.getByText("Content")).toHaveClass(`span-${span}`);
  });
});
