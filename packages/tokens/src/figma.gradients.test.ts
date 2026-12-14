import { describe, expect, it } from "vitest";
import styles from "./figma.gradients.json" with { type: "json" };
import generated from "./generated/figma.resolved.json" with { type: "json" };

describe("published ADS gradient fill styles", () => {
  it("maps all seven Figma styles to CSS token names and retains the semantic alias", () => {
    expect(styles.styles.map((style) => style.name)).toEqual([
      "gradient-1/vertical", "gradient-1/horizontal", "gradient-1/diagonal",
      "gradient-2", "gradient-3", "gradient-4", "gradient-5"
    ]);
    for (const style of styles.styles) {
      expect(style.figmaStyleKey).toMatch(/^[a-f0-9]{40}$/);
      expect(generated.gradientStyles).toContainEqual({
        ...style,
        cssName: `--ads-gradient-${style.name.replace(/\//g, "-")}`
      });
    }
    expect(styles.styles[3].stops[0].color).toBe("var(--ads-color-color-background-accent-inverse)");
  });
});
