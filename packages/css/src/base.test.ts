import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const css = (file: string) => readFileSync(join(__dirname, file), "utf8");

describe("@ads/css base rules", () => {
  it("applies border-box sizing to every ADS element at zero specificity", () => {
    const index = css("index.css");
    expect(index).toMatch(/:where\(\[class\^="ads-"\], \[class\*=" ads-"\]\)[\s\S]*box-sizing:\s*border-box/);
  });

  it("puts the base rule after the imports (an @import after a rule is ignored)", () => {
    const index = css("index.css");
    const lastImport = index.lastIndexOf("@import");
    const baseRule = index.indexOf(":where(");
    expect(baseRule).toBeGreaterThan(lastImport);
  });

  it("lets a parent align a ChipGroup (no forced align-self)", () => {
    const chip = css("components/chip.css");
    const group = chip.slice(chip.indexOf(".ads-chip-group {"), chip.indexOf("}", chip.indexOf(".ads-chip-group {")));
    expect(group).not.toMatch(/align-self/);
  });
});
