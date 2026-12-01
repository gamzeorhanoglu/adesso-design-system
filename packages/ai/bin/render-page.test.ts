// @vitest-environment node
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
// @ts-expect-error plain ESM script without types
import { renderPage } from "./render-page.mjs";

const projectRoot = resolve(__dirname, "../../..");
const page = {
  page: "orders",
  type: "dashboard",
  tree: [
    {
      component: "Section",
      props: { as: "main", "aria-label": "Orders", spacing: "lg" },
      children: [
        {
          component: "Container",
          props: { size: "wide" },
          children: [
            { component: "Text", props: { variant: "heading-xl", as: "h1" }, children: "Orders" },
            {
              component: "Button",
              props: { variant: "primary", leadingIcon: { component: "RefreshCwIcon" } },
              children: "Refresh"
            }
          ]
        }
      ]
    }
  ]
};

describe("ads-ai render", () => {
  const dirs: string[] = [];
  afterAll(async () => {
    for (const dir of dirs) await rm(dir, { recursive: true, force: true });
  });

  it("renders a page tree to static HTML and the real ADS CSS", async () => {
    const outDir = await mkdtemp(join(tmpdir(), "ads-render-"));
    dirs.push(outDir);
    const result = await renderPage({ page, projectRoot, outDir });
    const html = await readFile(result.html, "utf8");
    const css = await readFile(result.css, "utf8");

    expect(html).toContain("<title>Orders</title>");
    expect(html).toContain('<main aria-label="Orders" class="ads-section');
    expect(html).toContain("<h1");
    expect(html).toContain("<svg");
    expect(html).not.toContain("<script");
    expect(css).toContain(".ads-section");
    expect(css).toContain("--ads-color-neutral-100");
  }, 60_000);

  it("copies media-manifest files next to the HTML and fills the slots", async () => {
    const outDir = await mkdtemp(join(tmpdir(), "ads-render-"));
    dirs.push(outDir);
    const source = join(outDir, "source.svg");
    await writeFile(source, '<svg xmlns="http://www.w3.org/2000/svg" width="2" height="1"/>');
    const withImage = {
      ...page,
      tree: [
        {
          component: "Section",
          props: { as: "main", "aria-label": "Orders" },
          children: [
            { component: "Text", props: { variant: "heading-xl", as: "h1" }, children: "Orders" },
            {
              component: "CardContent",
              props: { imageSrc: "@slot:hero-1", imageAlt: "@slot:hero-1.alt", title: "Delivery", bodyText: "On time" }
            }
          ]
        }
      ]
    };
    const result = await renderPage({
      page: withImage,
      projectRoot,
      outDir: join(outDir, "html"),
      manifest: { slots: [{ slot: "hero-1", file: source, alt: "A parcel on a doorstep" }] }
    });
    const html = await readFile(result.html, "utf8");
    expect(html).toContain('src="media/source.svg"');
    expect(html).toContain("A parcel on a doorstep");
    expect(await readFile(join(outDir, "html", "media", "source.svg"), "utf8")).toContain("<svg");
  }, 60_000);
});
