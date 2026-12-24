// Regenerate the standalone HTML example and its ADS component styles.
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { build } from "esbuild-wasm";
import postcss from "postcss";

const root = fileURLToPath(new URL("../", import.meta.url));
const output = new URL("../../dist/components/", import.meta.url);
const read = path => readFile(root + path, "utf8");
const styles = ["icon", "logo", "avatar", "tag", "text", "button", "breadcrumb", "sidebar", "page-header"];
const css = (await Promise.all(styles.map(name => read("packages/css/src/components/" + name + ".css")))).join("\n");

// Keep the semantic bindings and both themes, shipping only referenced variables.
const tokens = postcss.parse(await read("packages/tokens/src/generated/figma.css"));
const needed = new Set(css.match(/--[\w-]+/g));
const dependencies = new Map();
tokens.walkDecls(decl => {
  const refs = decl.value.match(/--[\w-]+/g) || [];
  dependencies.set(decl.prop, [...(dependencies.get(decl.prop) || []), ...refs]);
});
for (const name of needed) {
  for (const ref of dependencies.get(name) || []) needed.add(ref);
}
tokens.walkDecls(decl => {
  if (!needed.has(decl.prop)) decl.remove();
});

const { outputFiles } = await build({
  absWorkingDir: root,
  entryPoints: ["scripts/navigation-example.tsx"],
  bundle: true,
  write: false,
  platform: "node",
  external: ["react", "react-dom/server"],
  jsx: "automatic",
  loader: { ".svg": "dataurl" },
});
const example = { exports: {} };
const render = new Function("require", "module", outputFiles[0].text);
render(createRequire(import.meta.url), example);
const { header, expanded, collapsed } = example.exports;
await mkdir(output, { recursive: true });
const fonts = (await read("../dist/docs/docs.css")).match(/@font-face\s*\{[^}]+\}/g);

await writeFile(new URL("navigation.css", output), fonts.join("\n") + "\n" + tokens + "\n" + css);
await writeFile(new URL("navigation.html", output), `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Sidebar and PageHeader · ADS</title>
  <link rel="stylesheet" href="navigation.css">
  <link rel="stylesheet" href="navigation-example.css">
  <script src="navigation.js" defer></script>
</head>
<body>
  ${expanded}
  <main>
    ${header}
  </main>
  <template id="alternate-sidebar">${collapsed}</template>
</body>
</html>
`);
