#!/usr/bin/env node
// ads-ai: install tool adapters into a consuming project and check that page code
// is composed from ADS only. No dependencies; runs on Node 18+.
import { existsSync } from "node:fs";
import { mkdir, mkdtemp, readFile, readdir, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, extname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { isInactiveProp, resolveSlots, validatePage } from "./validate-page.mjs";
import { renderPage } from "./render-page.mjs";
import { buildFigmaPlan } from "./figma-plan.mjs";
import { outlinePage } from "./outline-page.mjs";

const packageRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const [command, ...args] = process.argv.slice(2);

const sourceExtensions = new Set([".tsx", ".jsx"]);
const styleExtensions = new Set([".css", ".scss", ".sass", ".less"]);
const skipDirectories = new Set(["node_modules", "dist", "build", ".next", ".git", "coverage"]);

async function filesUnder(path) {
  if (!existsSync(path)) return [];
  const entries = await readdir(path, { withFileTypes: true }).catch(() => null);
  if (!entries) return [path];
  const files = [];
  for (const entry of entries) {
    if (entry.isDirectory() && skipDirectories.has(entry.name)) continue;
    const child = join(path, entry.name);
    if (entry.isDirectory()) files.push(...(await filesUnder(child)));
    else files.push(child);
  }
  return files;
}

function lineOf(source, index) {
  return source.slice(0, index).split("\n").length;
}

// Opening JSX tags with their attribute text, e.g. { name: "Button", attrs: ' variant="primary"' }.
function jsxTags(source) {
  const tags = [];
  const pattern = /<([A-Za-z][\w.]*)((?:\s+(?:[^\s=>{}]+(?:=(?:"[^"]*"|'[^']*'|\{(?:[^{}]|\{[^{}]*\})*\}))?)|\s*\{\.\.\.[^}]*\})*)\s*\/?>/g;
  for (const match of source.matchAll(pattern)) {
    tags.push({ name: match[1], attrs: match[2] ?? "", index: match.index });
  }
  return tags;
}

let placeholderDefaults = {};
try {
  placeholderDefaults = JSON.parse(await readFile(join(packageRoot, "catalog/placeholder-defaults.json"), "utf8"));
} catch {
  placeholderDefaults = {};
}

function isInactive(component, propName, attrs) {
  return isInactiveProp(component, propName, (discriminator) => attrs.match(new RegExp(`\\s${discriminator}=["']([^"']+)["']`))?.[1]);
}

// A prop is considered hidden when the matching show<Prop> flag is false
// (e.g. showButton={false} hides buttonLabel).
function isHidden(propName, attrs) {
  for (const match of attrs.matchAll(/\sshow(\w+)=\{false\}/g)) {
    if (propName.toLowerCase().startsWith(match[1].toLowerCase())) return true;
  }
  return false;
}

export function checkSource(path, source) {
  const findings = [];
  const add = (index, rule, message) => findings.push({ path, line: lineOf(source, index), rule, message });
  const extension = extname(path);

  if (styleExtensions.has(extension)) {
    const withoutComments = source.replace(/\/\*[\s\S]*?\*\//g, "");
    const declarations = withoutComments.replace(/@import[^;]+;/g, "").trim();
    if (declarations) {
      add(withoutComments.indexOf(declarations), "no-app-css", "Application CSS is forbidden; compose with ADS primitives and props. Only @import of @ads/css is allowed.");
    }
    return findings;
  }

  if (!sourceExtensions.has(extension) && extension !== ".ts" && extension !== ".js") return findings;

  for (const match of source.matchAll(/from\s+["'](@ads\/[\w-]+)\/(?!css\b)[^"']+["']/g)) {
    add(match.index, "no-deep-import", `Import from the ${match[1]} package entry, not its internals.`);
  }
  for (const match of source.matchAll(/lorem ipsum/gi)) {
    add(match.index, "no-placeholder-copy", "Replace placeholder copy with realistic content.");
  }
  if (!sourceExtensions.has(extension)) return findings;

  let h1Count = 0;
  for (const tag of jsxTags(source)) {
    const { name, attrs, index } = tag;
    if (/^(button|input|select|textarea)$/.test(name)) {
      add(index, "no-native-control", `Native <${name}> is forbidden; use the ADS component.`);
    }
    if (name === "svg") add(index, "no-inline-svg", "Inline SVG is forbidden; use @ads/icons.");
    if (name === "img") add(index, "no-native-img", "Images go into ADS image props (Carousel, CardContent, Avatar), not <img>.");
    if (/\sstyle=\{/.test(attrs)) add(index, "no-inline-style", `Inline style on <${name}>; use ADS primitives and props.`);
    if (/\sclassName=/.test(attrs)) add(index, "no-classname", `className on <${name}>; ADS pages are styled only through ADS props.`);
    if (/^h[1-6]$/.test(name) || /^(p|span)$/.test(name)) {
      add(index, "use-text", `Use <Text as="${name}"> instead of a bare <${name}>.`);
    }
    if (name === "Button" && /variant=["']icon-only["']/.test(attrs) && !/aria-label(ledby)?=/.test(attrs)) {
      add(index, "icon-only-name", "Icon-only Button needs aria-label.");
    }
    if (name === "Section" && !/\sas=["'](?!section)/.test(attrs) && !/aria-label(ledby)?=/.test(attrs)) {
      add(index, "section-name", "A <Section> landmark needs aria-label or aria-labelledby.");
    }
    if (/\sas=["']h1["']/.test(attrs) || name === "h1" || (name === "PageHeader" && !/\stitleAs=/.test(attrs))) h1Count += 1;
    if (placeholderDefaults[name] && !/\{\.\.\./.test(attrs)) {
      const missing = placeholderDefaults[name].filter(
        (propName) =>
          !new RegExp(`\\s${propName}=`).test(attrs) && !isHidden(propName, attrs) && !isInactive(name, propName, attrs)
      );
      if (missing.length) {
        add(index, "placeholder-default", `<${name}> shows demo default text; set ${missing.join(", ")} (or hide it with its show* prop).`);
      }
    }
  }
  if (h1Count > 1) add(0, "single-h1", `Found ${h1Count} h1 headings in one file; keep one per page.`);
  return findings;
}

async function check(paths) {
  const targets = paths.length ? paths : ["src"];
  const findings = [];
  for (const target of targets) {
    for (const file of await filesUnder(resolve(target))) {
      const extension = extname(file);
      if (![...sourceExtensions, ...styleExtensions, ".ts", ".js"].includes(extension)) continue;
      if (/\.(test|spec|d)\.[jt]sx?$/.test(file)) continue;
      findings.push(...checkSource(relative(process.cwd(), file), await readFile(file, "utf8")));
    }
  }
  for (const finding of findings) {
    console.error(`${finding.path}:${finding.line}  ${finding.rule}  ${finding.message}`);
  }
  if (findings.length) {
    console.error(`\nads-ai check: ${findings.length} finding(s).`);
    process.exit(1);
  }
  console.log(`ads-ai check passed: ${targets.join(", ")}`);
}

const adapterTargets = {
  claude: [
    ["adapters/claude/ads-page-planner.md", ".claude/agents/ads-page-planner.md"],
    ["adapters/claude/ads-media-curator.md", ".claude/agents/ads-media-curator.md"],
    ["adapters/claude/ads-page-builder.md", ".claude/agents/ads-page-builder.md"],
    ["adapters/claude/ads-page-reviewer.md", ".claude/agents/ads-page-reviewer.md"],
    ["adapters/claude/ads-page-art-director.md", ".claude/agents/ads-page-art-director.md"],
    ["adapters/claude/ads-page-ux-reviewer.md", ".claude/agents/ads-page-ux-reviewer.md"],
    ["adapters/claude/ads-page-figma-builder.md", ".claude/agents/ads-page-figma-builder.md"],
    ["adapters/claude/ads-page-visual-designer.md", ".claude/agents/ads-page-visual-designer.md"]
  ],
  gemini: [["adapters/gemini/ads-page.toml", ".gemini/commands/ads/page.toml"]],
  codex: []
};
const blockStart = "<!-- ads-ai:start -->";
const blockEnd = "<!-- ads-ai:end -->";

async function upsertBlock(path, block) {
  const current = existsSync(path) ? await readFile(path, "utf8") : "";
  const wrapped = `${blockStart}\n${block.trim()}\n${blockEnd}`;
  const pattern = new RegExp(`${blockStart}[\\s\\S]*?${blockEnd}`);
  const next = pattern.test(current)
    ? current.replace(pattern, wrapped)
    : `${current.trimEnd()}${current.trim() ? "\n\n" : ""}${wrapped}\n`;
  await writeFile(path, next);
}

async function init(options, { quiet = false } = {}) {
  const projectRoot = resolve(options.find((arg) => !arg.startsWith("--")) ?? ".");
  const toolsArg = options.find((arg) => arg.startsWith("--tools="));
  const tools = toolsArg ? toolsArg.split("=")[1].split(",") : ["claude", "gemini", "codex"];
  const written = [];
  for (const tool of tools) {
    for (const [from, to] of adapterTargets[tool] ?? []) {
      const destination = join(projectRoot, to);
      await mkdir(dirname(destination), { recursive: true });
      await writeFile(destination, await readFile(join(packageRoot, from), "utf8"));
      written.push(to);
    }
  }
  await upsertBlock(join(projectRoot, "AGENTS.md"), await readFile(join(packageRoot, "adapters/codex/AGENTS.section.md"), "utf8"));
  written.push("AGENTS.md (ads-ai block)");
  for (const [tool, file] of [["claude", "CLAUDE.md"], ["gemini", "GEMINI.md"]]) {
    if (!tools.includes(tool)) continue;
    const path = join(projectRoot, file);
    const current = existsSync(path) ? await readFile(path, "utf8") : "";
    if (!current.includes("@./AGENTS.md")) {
      await writeFile(path, `@./AGENTS.md\n${current ? `\n${current}` : ""}`);
      written.push(`${file} (imports AGENTS.md)`);
    }
  }
  if (!quiet) console.log(`ads-ai init wrote:\n- ${written.join("\n- ")}`);
}

async function loadCatalog() {
  const read = async (file) => JSON.parse(await readFile(join(packageRoot, "catalog", file), "utf8"));
  return { catalog: await read("components.json"), placeholders: await read("placeholder-defaults.json") };
}

// Long node paths cost tokens and are unreadable; keep the last segments.
const shortPath = (path) => (path.length > 80 ? `…${path.slice(-79)}` : path);

async function validate(paths) {
  if (!paths.length) {
    console.error("Usage: ads-ai validate <ads-work/page/page.json> [...]");
    process.exit(1);
  }
  const { catalog, placeholders } = await loadCatalog();
  let total = 0;
  let warnings = 0;
  for (const path of paths) {
    let page;
    try {
      page = JSON.parse(await readFile(path, "utf8"));
    } catch (error) {
      console.error(`${path}: cannot read JSON (${error.message})`);
      total += 1;
      continue;
    }
    for (const finding of validatePage(page, catalog, placeholders)) {
      const warning = finding.severity === "warn";
      console.error(`${path}  ${warning ? "warn  " : ""}${shortPath(finding.path)}  ${finding.message}`);
      if (!warning) total += 1;
      else warnings += 1;
    }
  }
  if (total) {
    console.error(`\nads-ai validate: ${total} finding(s).`);
    process.exit(1);
  }
  console.log(`ads-ai validate: ${paths.length} page tree(s) are valid${warnings ? ` (${warnings} warning(s) to review)` : ""}.`);
}

async function render(rest) {
  const [path, ...options] = rest;
  if (!path) {
    console.error("Usage: ads-ai render <ads-work/page/page.json> [--out=dir]");
    process.exit(1);
  }
  const { catalog, placeholders } = await loadCatalog();
  const page = JSON.parse(await readFile(path, "utf8"));
  const all = validatePage(page, catalog, placeholders);
  const findings = all.filter((finding) => finding.severity !== "warn");
  for (const finding of all.filter((item) => item.severity === "warn")) console.error(`${path}  warn  ${finding.path}  ${finding.message}`);
  if (findings.length) {
    for (const finding of findings) console.error(`${path}  ${shortPath(finding.path)}  ${finding.message}`);
    console.error(`\nads-ai render: fix ${findings.length} validation finding(s) first.`);
    process.exit(1);
  }
  const outArg = options.find((option) => option.startsWith("--out="));
  const outDir = resolve(outArg ? outArg.split("=")[1] : join(dirname(resolve(path)), "html"));
  const manifestPath = join(dirname(resolve(path)), "media-manifest.json");
  const manifest = existsSync(manifestPath) ? JSON.parse(await readFile(manifestPath, "utf8")) : undefined;
  const result = await renderPage({ page, projectRoot: process.cwd(), outDir, manifest });
  console.log(`ads-ai render wrote:\n- ${relative(process.cwd(), result.html)}\n- ${relative(process.cwd(), result.css)}`);
}

async function figmaPlan(rest) {
  const [path, ...options] = rest;
  if (!path) {
    console.error("Usage: ads-ai figma-plan <ads-work/page/page.json> [--out=file]");
    process.exit(1);
  }
  const { catalog, placeholders } = await loadCatalog();
  const page = JSON.parse(await readFile(path, "utf8"));
  const errors = validatePage(page, catalog, placeholders).filter((finding) => finding.severity !== "warn");
  if (errors.length) {
    for (const finding of errors) console.error(`${path}  ${finding.path}  ${finding.message}`);
    console.error(`\nads-ai figma-plan: fix ${errors.length} validation finding(s) first.`);
    process.exit(1);
  }
  const figma = JSON.parse(await readFile(join(packageRoot, "catalog", "figma.json"), "utf8"));
  const plan = buildFigmaPlan(page, figma);
  const outArg = options.find((option) => option.startsWith("--out="));
  const out = resolve(outArg ? outArg.split("=")[1] : join(dirname(resolve(path)), "figma-plan.json"));
  await writeFile(out, `${JSON.stringify(plan, null, 2)}\n`);
  console.log(`ads-ai figma-plan wrote ${relative(process.cwd(), out)}: ${plan.ops.length} top-level node(s), ${plan.needsInspection.length} need inspection, ${plan.missing.length} missing.`);
}

async function outline(rest) {
  if (!rest[0]) {
    console.error("Usage: ads-ai outline <ads-work/page/page.json>");
    process.exit(1);
  }
  console.log(outlinePage(JSON.parse(await readFile(rest[0], "utf8"))));
}

async function selftest() {
  const failures = [];
  const expect = (label, path, source, rules) => {
    const found = checkSource(path, source).map((finding) => finding.rule).sort();
    const wanted = [...rules].sort();
    if (JSON.stringify(found) !== JSON.stringify(wanted)) {
      failures.push(`${label}: expected [${wanted}] got [${found}]`);
    }
  };
  expect(
    "clean page",
    "Page.tsx",
    `import { Section, Container, Text, Button } from "@ads/ui-web";
export function Page() {
  return (
    <Section as="main" aria-label="Orders">
      <Container size="wide">
        <Text variant="heading-xl" as="h1">Orders</Text>
        <Button variant="icon-only" aria-label="Refresh"><RefreshIcon /></Button>
      </Container>
    </Section>
  );
}`,
    []
  );
  expect(
    "violations",
    "Bad.tsx",
    `import { Grid } from "@ads/ui-web/src/components/Grid/Grid";
export const Bad = () => (
  <div className="hero" style={{ padding: 8 }}>
    <h1>Title</h1>
    <Section><button>Go</button><img src="a.jpg" /><svg /></Section>
    <Button variant="icon-only"><XIcon /></Button>
    <Text as="h1">A</Text><Text as="h1">B</Text>
    <p>Lorem ipsum</p>
  </div>
);`,
    [
      "no-deep-import",
      "no-placeholder-copy",
      "no-classname",
      "no-inline-style",
      "use-text",
      "section-name",
      "no-native-control",
      "no-native-img",
      "no-inline-svg",
      "icon-only-name",
      "use-text",
      "single-h1"
    ]
  );
  expect(
    "placeholder defaults",
    "Shell.tsx",
    `<><Sidebar items={items} /><Sidebar items={items} errorItemLabel="Sign out" /><TableCell type="status" statusLabel="Open" /></>`,
    ["placeholder-default"]
  );
  expect("app css", "app.css", `@import "@ads/css";\n.hero { padding: 8px; }`, ["no-app-css"]);
  expect("import-only css", "app.css", `/* ADS */\n@import "@ads/css";`, []);

  const { catalog, placeholders } = await loadCatalog();
  const goodTree = {
    page: "orders",
    type: "dashboard",
    tree: [
      {
        component: "Section",
        props: { as: "main", "aria-label": "Orders" },
        children: [
          {
            component: "Container",
            props: { size: "wide" },
            children: [
              { component: "Text", props: { variant: "heading-xl", as: "h1" }, children: "Orders" },
              { component: "Button", props: { variant: "icon-only", "aria-label": "Refresh" }, children: [{ component: "RefreshCwIcon" }] }
            ]
          }
        ]
      }
    ]
  };
  const goodFindings = validatePage(goodTree, catalog, placeholders);
  if (goodFindings.length) failures.push(`validate: clean tree reported ${JSON.stringify(goodFindings)}`);
  const badTree = {
    page: "Bad Page",
    type: "nope",
    tree: [
      { component: "Section", props: { surface: "neon", className: "x" }, children: [{ component: "Banner" }, { component: "Button", props: { variant: "icon-only" }, children: "Go" }] },
      { component: "Text", props: { as: "h1" }, children: "A" },
      { component: "Text", props: { as: "h1" }, children: "B" }
    ]
  };
  const badMessages = validatePage(badTree, catalog, placeholders).map((finding) => finding.message).join("\n");
  for (const expected of ["lowercase slug", "`type` must be one of", "must be one of", "not allowed", "not exported", "Icon-only Button", "`section` landmark", "exactly one h1"]) {
    if (!badMessages.includes(expected)) failures.push(`validate: bad tree did not report "${expected}"`);
  }
  const shellTree = (children) => ({ page: "x", type: "dashboard", tree: [{ component: "Stack", props: { direction: "horizontal" }, children: [{ component: "Sidebar", props: { items: [], errorItemLabel: "Sign out", showProfile: false } }, ...children] }] });
  const pairMessage = (tree) => validatePage(tree, catalog, placeholders).filter((finding) => finding.severity !== "warn").map((finding) => finding.message).join("\n");
  if (!pairMessage(shellTree([{ component: "Text", props: { as: "h1" }, children: "Orders" }])).includes("also needs a `PageHeader`")) {
    failures.push("validate: a Sidebar without a PageHeader must be reported");
  }
  const pairedMessages = pairMessage(shellTree([{ component: "PageHeader", props: { title: "Orders" } }]));
  if (pairedMessages) failures.push(`validate: Sidebar with PageHeader must pass, got ${pairedMessages}`);
  if (!pairMessage(shellTree([{ component: "PageHeader", props: { title: "Orders" } }, { component: "Text", props: { as: "h1" }, children: "Orders" }])).includes("exactly one h1")) {
    failures.push("validate: a second h1 beside PageHeader must be reported");
  }
  const slotTree = { page: "x", type: "other", tree: [{ component: "CardContent", props: { imageSrc: "@slot:a", imageAlt: "@slot:a.alt", other: "@slot:b" } }] };
  const resolved = resolveSlots(slotTree, { slots: [{ slot: "a", file: "m/a.jpg", alt: "A" }, { slot: "b", file: null }] }).tree[0].props;
  if (resolved.imageSrc !== "m/a.jpg" || resolved.imageAlt !== "A" || "other" in resolved) {
    failures.push(`validate: slot resolution gave ${JSON.stringify(resolved)}`);
  }
  const uxTree = {
    page: "ux",
    type: "form",
    tree: [
      {
        component: "Section",
        props: { as: "main", "aria-label": "Form" },
        children: [
          { component: "Text", props: { as: "h1", variant: "heading-xl" }, children: "Profile" },
          { component: "Text", props: { as: "h3", variant: "heading-md" }, children: "Item 1" },
          { component: "Input", props: {} },
          { component: "Checkbox", props: {} },
          { component: "SearchInput", props: {} },
          { component: "Button", props: { variant: "primary" }, children: "Click here" },
          { component: "Button", props: { variant: "primary" }, children: "Save" }
        ]
      },
      { component: "Section", props: { as: "main", "aria-label": "Other" }, children: [{ component: "Text", props: { as: "p" }, children: "x" }] }
    ]
  };
  const uxFindings = validatePage(uxTree, catalog, placeholders);
  const uxMessages = uxFindings.filter((finding) => finding.severity !== "warn").map((finding) => finding.message).join("\n");
  const uxWarnings = uxFindings.filter((finding) => finding.severity === "warn").map((finding) => finding.message).join("\n");
  for (const expected of ["Heading level jumps", "Placeholder-style copy", "needs a visible `label`", "outside a selection group needs", "SearchInput needs `aria-label`", "one main landmark"]) {
    if (!uxMessages.includes(expected)) failures.push(`validate: ux tree did not report "${expected}"`);
  }
  for (const expected of ["primary Buttons", "not descriptive"]) {
    if (!uxWarnings.includes(expected)) failures.push(`validate: ux tree did not warn "${expected}"`);
  }
  const figmaCatalog = JSON.parse(await readFile(join(packageRoot, "catalog", "figma.json"), "utf8"));
  const plan = buildFigmaPlan(
    { page: "x", type: "other", tree: [{ component: "Section", props: { surface: "raised", spacing: "lg", "aria-label": "A" }, children: [{ component: "Button", props: { variant: "icon-only", "aria-label": "R", leadingIcon: { component: "RefreshCwIcon" } }, children: "Go" }] }] },
    figmaCatalog
  );
  const section = plan.ops[0];
  const button = section.children?.[0];
  if (section.nodeId !== "5683:202" || section.variant.Surface !== "raised" || section.variant.Spacing !== "lg") {
    failures.push(`figma-plan: section mapped to ${JSON.stringify(section)}`);
  }
  if (button?.nodeId !== figmaCatalog.components.Button.nodes.iconOnlyComponentSetNodeId || button?.slots?.leadingIcon?.[0]?.kind !== "icon") {
    failures.push(`figma-plan: button mapped to ${JSON.stringify(button)}`);
  }
  if (buildFigmaPlan({ page: "x", type: "other", tree: [{ component: "Nope" }] }, figmaCatalog).missing.length !== 1) {
    failures.push("figma-plan: unknown component must be reported as missing");
  }
  const langTree = { page: "x", type: "other", lang: "tr", tree: [{ component: "Section", props: { as: "main", "aria-label": "A" }, children: [{ component: "Text", props: { as: "h1" }, children: "Başlık" }, { component: "TableCell", props: { type: "value", value: "1" } }, { component: "TableCell", props: { type: "value", value: "2" } }] }] };
  const langWarnings = validatePage(langTree, catalog, placeholders).filter((finding) => finding.severity === "warn" && /English default/.test(finding.message));
  if (langWarnings.length !== 0) failures.push(`validate: inactive TableCell labels must not warn, got ${JSON.stringify(langWarnings)}`);
  const langTree2 = { ...langTree, tree: [{ ...langTree.tree[0], children: [langTree.tree[0].children[0], { component: "TableRow", props: {}, children: [] }, { component: "TableRow", props: {}, children: [] }] }] };
  const langWarnings2 = validatePage(langTree2, catalog, placeholders).filter((finding) => /English default.*×2/.test(finding.message));
  if (langWarnings2.length !== 1) failures.push(`validate: repeated English defaults must be grouped, got ${JSON.stringify(langWarnings2)}`);
  const groupedPlan = buildFigmaPlan({ page: "x", type: "other", tree: [{ component: "Stack", children: [{ component: "TableCell", props: { type: "status", statusLabel: "A" } }, { component: "TableCell", props: { type: "status", statusLabel: "B" } }] }] }, figmaCatalog);
  if (groupedPlan.needsInspection.length !== 1 || groupedPlan.needsInspection[0].count !== 2) failures.push(`figma-plan: needsInspection must be grouped, got ${JSON.stringify(groupedPlan.needsInspection)}`);
  const example = JSON.parse(await readFile(join(packageRoot, "examples/orders-dashboard/page.json"), "utf8"));
  const exampleErrors = validatePage(example, catalog, placeholders).filter((finding) => finding.severity !== "warn");
  if (exampleErrors.length) failures.push(`examples/orders-dashboard/page.json is invalid: ${exampleErrors[0].message}`);
  if (buildFigmaPlan(example, figmaCatalog).missing.length) failures.push("examples/orders-dashboard/page.json uses a component without a Figma node");
  const outlineText = outlinePage(example);
  if (!/Sidebar/.test(outlineText) || !/TableRow ×6/.test(outlineText) || outlineText.length > 2500) {
    failures.push(`outline: example outline looks wrong (${outlineText.length} chars)`);
  }
  const hiddenLabel = validatePage(
    { page: "x", type: "other", tree: [{ component: "Section", props: { as: "main", "aria-label": "A" }, children: [{ component: "Text", props: { as: "h1" }, children: "T" }, { component: "Dropdown", props: { label: "Departman", showLabel: false, options: [], placeholder: "Hepsi" } }, { component: "Input", props: { showLabel: false } }] }] },
    catalog,
    placeholders
  ).filter((finding) => /needs a visible `label`/.test(finding.message));
  if (hiddenLabel.length !== 1 || !hiddenLabel[0].path.includes("Input")) failures.push(`validate: hidden Dropdown label must pass, unlabeled Input must fail; got ${JSON.stringify(hiddenLabel)}`);
  if (!existsSync(join(packageRoot, "schema/page.schema.json"))) failures.push("missing schema/page.schema.json");

  const project = await mkdtemp(join(tmpdir(), "ads-ai-"));
  try {
    await writeFile(join(project, "AGENTS.md"), "# Project rules\n");
    await init([project], { quiet: true });
    await init([project], { quiet: true });
    const agents = await readFile(join(project, "AGENTS.md"), "utf8");
    if (agents.split(blockStart).length !== 2) failures.push("init: AGENTS.md block must be written exactly once");
    for (const path of [".claude/agents/ads-page-builder.md", ".claude/agents/ads-page-ux-reviewer.md", ".gemini/commands/ads/page.toml", "CLAUDE.md", "GEMINI.md"]) {
      if (!existsSync(join(project, path))) failures.push(`init: missing ${path}`);
    }
  } finally {
    await rm(project, { recursive: true, force: true });
  }

  for (const file of ["workflow.md", "roles/page-planner.md", "roles/media-curator.md", "roles/page-builder.md", "roles/page-reviewer.md", "roles/art-director.md", "roles/ux-designer.md", "roles/ux-reviewer.md", "roles/visual-designer.md", "references/layout-rules.md", "roles/figma-builder.md", "references/ux-patterns.md", "references/layout-audit.js", "references/composition.md", "references/imagery.md", "references/recipes/index.md"]) {
    if (!existsSync(join(packageRoot, file))) failures.push(`missing ${file}`);
  }
  const index = await readFile(join(packageRoot, "references/recipes/index.md"), "utf8");
  for (const match of index.matchAll(/`(\w[\w-]*\.md)`/g)) {
    if (!existsSync(join(packageRoot, "references/recipes", match[1]))) failures.push(`recipe index points to missing ${match[1]}`);
  }

  if (failures.length) {
    console.error(`ads-ai selftest failed:\n- ${failures.join("\n- ")}`);
    process.exit(1);
  }
  console.log("ads-ai selftest passed: check rules, page tree validation, init adapters and package files.");
}

const usage = `Usage:
  ads-ai init [projectDir] [--tools=claude,gemini,codex]   install tool adapters + AGENTS.md block
  ads-ai check [paths...]                                   verify page code uses ADS only (default: src)
  ads-ai validate <page.json...>                            verify an ads-work page tree against the catalog
  ads-ai render <page.json> [--out=dir]                     render a page tree to static HTML + CSS (needs esbuild)
  ads-ai figma-plan <page.json> [--out=file]                build an ordered Figma build plan from a page tree
  ads-ai outline <page.json>                                short readable outline for plan approval
  ads-ai selftest                                           verify this package`;

if (command === "check") await check(args);
else if (command === "validate") await validate(args);
else if (command === "render") await render(args);
else if (command === "figma-plan") await figmaPlan(args);
else if (command === "outline") await outline(args);
else if (command === "init") await init(args);
else if (command === "selftest") await selftest();
else {
  console.log(usage);
  process.exit(command ? 1 : 0);
}
