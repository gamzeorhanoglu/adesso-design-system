// Renders a validated page.json to static HTML + CSS using the real @ads/ui-web
// components (server rendering) and the real @ads/css styles. No lookalikes.
//
// ADS packages are built for bundlers (extensionless imports, SVG imports), so the
// page is bundled with the project's own esbuild (shipped with Vite) before it runs.
import { existsSync } from "node:fs";
import { copyFile, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { basename, join, resolve } from "node:path";
import { resolveSlots } from "./validate-page.mjs";
import { pathToFileURL } from "node:url";

const assetLoaders = {
  ".svg": "dataurl",
  ".png": "dataurl",
  ".jpg": "dataurl",
  ".jpeg": "dataurl",
  ".webp": "dataurl",
  ".gif": "dataurl",
  ".woff": "dataurl",
  ".woff2": "dataurl"
};

// Neutral document base. It uses ADS tokens only and carries no visual decisions;
// ADS ships no document reset, so a bare HTML file would otherwise get UA margins.
const documentBase = `*,*::before,*::after{box-sizing:border-box}body{margin:0;font-family:var(--ads-font-family-primary);color:var(--ads-color-neutral-100)}`;

function loadEsbuild(projectRoot) {
  const require = createRequire(join(projectRoot, "package.json"));
  try {
    return require("esbuild");
  } catch (error) {
    if (error?.code === "MODULE_NOT_FOUND") {
      throw new Error("`ads-ai render` needs esbuild (installed with Vite). Run `npm install --save-dev esbuild`.");
    }
    throw error;
  }
}

const entrySource = (pageJson) => `
import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import * as UI from "@ads/ui-web";
import * as Icons from "@ads/icons";

const page = ${pageJson};
const registry = { ...Icons, ...UI };
const isNode = (value) => value !== null && typeof value === "object" && !Array.isArray(value) && typeof value.component === "string";

function convert(value, key) {
  if (Array.isArray(value)) return value.map((item, index) => convert(item, index));
  if (isNode(value)) return toElement(value, key);
  if (value !== null && typeof value === "object") {
    return Object.fromEntries(Object.entries(value).map(([name, item]) => [name, convert(item, name)]));
  }
  return value;
}

function toElement(node, key) {
  const Component = registry[node.component];
  if (!Component) throw new Error("Unknown component " + node.component);
  const props = Object.fromEntries(Object.entries(node.props ?? {}).map(([name, value]) => [name, convert(value, name)]));
  if (key !== undefined) props.key = key;
  const children = node.children === undefined ? [] : Array.isArray(node.children) ? node.children : [node.children];
  return React.createElement(Component, props, ...children.map((child) => (typeof child === "string" ? child : toElement(child))));
}

export const html = renderToStaticMarkup(
  React.createElement(React.Fragment, null, ...page.tree.map((node, index) => toElement(node, index)))
);
`;

function findH1Text(nodes) {
  for (const node of nodes) {
    if (node?.component === "Text" && node.props?.as === "h1" && typeof node.children === "string") return node.children;
    if (node?.component === "PageHeader" && (node.props?.titleAs ?? "h1") === "h1" && typeof node.props?.title === "string") return node.props.title;
    const children = Array.isArray(node?.children) ? node.children : [];
    const found = findH1Text(children.filter((child) => typeof child === "object"));
    if (found) return found;
  }
  return null;
}

const escapeHtml = (text) => text.replace(/[&<>"]/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[char]);

export async function renderPage({ page: sourcePage, projectRoot, outDir, manifest }) {
  const root = resolve(projectRoot);
  // Media: copy slot files next to the HTML and point the tree at the copies.
  const copied = { slots: [] };
  for (const slot of manifest?.slots ?? []) {
    if (!slot.file) {
      copied.slots.push(slot);
      continue;
    }
    await mkdir(join(outDir, "media"), { recursive: true });
    await copyFile(resolve(root, slot.file), join(outDir, "media", basename(slot.file)));
    copied.slots.push({ ...slot, file: `media/${basename(slot.file)}` });
  }
  const page = resolveSlots(sourcePage, copied);
  const esbuild = loadEsbuild(root);
  const work = join(root, "node_modules", ".cache", "ads-ai");
  await mkdir(work, { recursive: true });
  const entry = join(work, "render-entry.mjs");
  // Unique name: Node caches CJS modules by path, so a reused name would return stale HTML.
  const bundle = join(work, `render-bundle-${process.pid}-${Date.now()}-${Math.random().toString(36).slice(2)}.cjs`);
  const cssEntry = join(work, "render-styles.css");
  await mkdir(outDir, { recursive: true });

  try {
    await writeFile(entry, entrySource(JSON.stringify(page)));
    await esbuild.build({
      entryPoints: [entry],
      outfile: bundle,
      bundle: true,
      platform: "node",
      format: "cjs",
      loader: assetLoaders,
      define: { "process.env.NODE_ENV": '"production"' },
      logLevel: "silent"
    });
    const { html } = await import(pathToFileURL(bundle).href);

    await writeFile(cssEntry, '@import "@ads/css";\n');
    const css = await esbuild.build({
      entryPoints: [cssEntry],
      bundle: true,
      write: false,
      loader: assetLoaders,
      logLevel: "silent"
    });
    const stylesheet = `${css.outputFiles[0].text}\n/* document base (generated by ads-ai render) */\n${documentBase}\n`;

    const title = escapeHtml(findH1Text(page.tree) ?? page.page);
    const document = `<!doctype html>
<html lang="${escapeHtml(page.lang ?? "en")}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<link rel="stylesheet" href="ads.css">
</head>
<body>
${html}
</body>
</html>
`;
    await writeFile(join(outDir, "index.html"), document);
    await writeFile(join(outDir, "ads.css"), stylesheet);
    return { html: join(outDir, "index.html"), css: join(outDir, "ads.css"), bytes: document.length + stylesheet.length };
  } finally {
    await rm(entry, { force: true });
    await rm(bundle, { force: true });
    await rm(cssEntry, { force: true });
  }
}
