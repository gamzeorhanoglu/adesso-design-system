// Generates the compact, AI-facing ADS catalog in packages/ai/catalog/ from the
// @ads/ui-web and @ads/icons sources. Agents read these files instead of component
// source, which keeps their context small. Run with --check to verify freshness.
import { readFile, readdir, writeFile, mkdir, unlink } from "node:fs/promises";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import ts from "typescript";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const componentsRoot = join(root, "packages/ui-web/src/components");
const uiIndexPath = join(root, "packages/ui-web/src/index.ts");
const iconsIndexPath = join(root, "packages/icons/src/generated/index.ts");
const configPath = join(root, "ads.config.json");
const outDir = join(root, "packages/ai/catalog");
const checkOnly = process.argv.includes("--check");

const config = JSON.parse(await readFile(configPath, "utf8"));
const uiIndex = await readFile(uiIndexPath, "utf8");

const componentFiles = [];
for (const entry of await readdir(componentsRoot, { withFileTypes: true })) {
  if (!entry.isDirectory()) continue;
  for (const file of await readdir(join(componentsRoot, entry.name))) {
    if (file.endsWith(".tsx") && !file.endsWith(".test.tsx")) {
      componentFiles.push(join(componentsRoot, entry.name, file));
    }
  }
}
componentFiles.sort();

const hookFiles = Object.values(config.hooks ?? {}).map((hook) => join(root, hook.code));

const program = ts.createProgram([...componentFiles, ...hookFiles], {
  jsx: ts.JsxEmit.ReactJSX,
  module: ts.ModuleKind.ESNext,
  moduleResolution: ts.ModuleResolutionKind.Bundler,
  target: ts.ScriptTarget.ES2022,
  strict: true,
  skipLibCheck: true,
  noEmit: true
});
const checker = program.getTypeChecker();
const componentFileSet = new Set([...componentFiles, ...hookFiles].map((file) => resolve(file)));

function oneLine(text) {
  return text.replace(/\s+/g, " ").trim();
}

function jsDoc(node) {
  const docs = ts.getJSDocCommentsAndTags(node).filter(ts.isJSDoc);
  const comment = docs.map((doc) => ts.getTextOfJSDocComment(doc.comment) ?? "").join(" ");
  return oneLine(comment);
}

function isOwnDeclaration(symbol) {
  return (symbol.declarations ?? []).some((declaration) =>
    componentFileSet.has(resolve(declaration.getSourceFile().fileName))
  );
}

// Prefer the expanded literal union ("sm" | "md"); fall back to the written type for
// structural types such as ReactNode whose expansion would be noise.
function typeTextOf(declaration, propType) {
  const expanded = checker
    .typeToString(
      checker.getNonNullableType(propType),
      undefined,
      ts.TypeFormatFlags.NoTruncation | ts.TypeFormatFlags.InTypeAlias
    )
    .replace(/import\("[^"]+"\)\./g, "");
  const written = declaration.type ? oneLine(declaration.type.getText()) : expanded;
  return expanded.length > 140 || /ReactElement|JSXElementConstructor/.test(expanded) ? written : expanded;
}

function ownProps(type) {
  const props = new Map();
  const members = type.isUnion() ? type.types : [type];
  for (const member of members) {
    for (const symbol of checker.getPropertiesOfType(member)) {
      if (!isOwnDeclaration(symbol)) continue;
      const declaration = symbol.declarations[0];
      const propType = checker.getTypeOfSymbolAtLocation(symbol, declaration);
      const typeText = typeTextOf(declaration, propType);
      if (typeText === "never") continue;
      const optional = (symbol.flags & ts.SymbolFlags.Optional) !== 0;
      const existing = props.get(symbol.name);
      const types = new Set(existing ? existing.types : []);
      types.add(typeText);
      props.set(symbol.name, {
        types,
        optional: existing ? existing.optional || optional : optional,
        doc: existing?.doc || jsDoc(declaration),
        seen: (existing?.seen ?? 0) + 1
      });
    }
  }
  // A prop that only some union members declare is optional for the component as a whole.
  for (const prop of props.values()) {
    if (prop.seen < members.length) prop.optional = true;
    delete prop.seen;
  }
  return props;
}

function defaultsOf(sourceFile, componentName) {
  const defaults = new Map();
  let componentDoc = "";
  ts.forEachChild(sourceFile, function visit(node) {
    if (ts.isVariableStatement(node)) {
      for (const declaration of node.declarationList.declarations) {
        if (declaration.name.getText(sourceFile) !== componentName) continue;
        componentDoc = jsDoc(node);
        const findFunction = (child) => {
          if ((ts.isFunctionExpression(child) || ts.isArrowFunction(child)) && child.parameters[0]) {
            const pattern = child.parameters[0].name;
            if (ts.isObjectBindingPattern(pattern)) {
              for (const element of pattern.elements) {
                if (element.initializer) {
                  defaults.set(element.name.getText(sourceFile), oneLine(element.initializer.getText(sourceFile)));
                }
              }
            }
            return true;
          }
          return ts.forEachChild(child, findFunction);
        };
        if (declaration.initializer) findFunction(declaration.initializer);
      }
    }
    if (ts.isFunctionDeclaration(node) && node.name?.getText(sourceFile) === componentName) {
      componentDoc = jsDoc(node);
      const pattern = node.parameters[0]?.name;
      if (pattern && ts.isObjectBindingPattern(pattern)) {
        for (const element of pattern.elements) {
          if (element.initializer) {
            defaults.set(element.name.getText(sourceFile), oneLine(element.initializer.getText(sourceFile)));
          }
        }
      }
    }
  });
  return { defaults, componentDoc };
}

function nativeBase(sourceFile, propsName) {
  const text = sourceFile.getFullText();
  const match = text.match(/(?:Button|Input|TextArea|Select|Anchor|Img)?HTMLAttributes<HTML(\w+)Element>/);
  const tags = { Div: "div", Span: "span", Anchor: "a", Button: "button", Input: "input", TextArea: "textarea", Image: "img", Element: "element" };
  return match && text.includes(propsName) ? tags[match[1]] ?? match[1].toLowerCase() : null;
}

// Exported object shapes passed as props (e.g. SidebarNavigationItem), rendered compactly.
function dataTypesOf(sourceFile, componentName) {
  const shapes = [];
  ts.forEachChild(sourceFile, (node) => {
    if (!ts.isInterfaceDeclaration(node) || !node.modifiers?.some((m) => m.kind === ts.SyntaxKind.ExportKeyword)) return;
    const typeName = node.name.getText(sourceFile);
    if (typeName.endsWith("Props") || !typeName.startsWith(componentName)) return;
    const members = node.members
      .filter(ts.isPropertySignature)
      .map((member) => `${member.name.getText(sourceFile)}${member.questionToken ? "?" : ""}: ${oneLine(member.type?.getText(sourceFile) ?? "unknown")}`);
    shapes.push(`\`${typeName} { ${members.join("; ")} }\``);
  });
  return shapes;
}

const entries = [];
for (const file of componentFiles) {
  const sourceFile = program.getSourceFile(file);
  const moduleSymbol = checker.getSymbolAtLocation(sourceFile);
  if (!moduleSymbol) continue;
  const relativeImport = `./${relative(join(root, "packages/ui-web/src"), file).replace(/\.tsx$/, "")}`;
  if (!uiIndex.includes(relativeImport)) continue;
  for (const exported of checker.getExportsOfModule(moduleSymbol)) {
    const name = exported.getName();
    if (!/^[A-Z]/.test(name) || !(exported.flags & ts.SymbolFlags.Variable || exported.flags & ts.SymbolFlags.Function)) continue;
    if (!new RegExp(`export \\{[^}]*\\b${name}\\b[^}]*\\} from "${relativeImport.replace(/[/.]/g, "\\$&")}"`).test(uiIndex)) continue;
    const propsSymbol = checker.getExportsOfModule(moduleSymbol).find((symbol) => symbol.getName() === `${name}Props`);
    const props = propsSymbol ? ownProps(checker.getDeclaredTypeOfSymbol(propsSymbol)) : new Map();
    const { defaults, componentDoc } = defaultsOf(sourceFile, name);
    const configKey = name[0].toLowerCase() + name.slice(1);
    const dataTypes = dataTypesOf(sourceFile, name);
    entries.push({
      dataTypes,
      name,
      doc: componentDoc,
      element: propsSymbol ? nativeBase(sourceFile, `${name}Props`) : null,
      figma: config.figma?.components?.[configKey],
      props: [...props.entries()].sort(([a], [b]) => a.localeCompare(b)),
      defaults
    });
  }
}
entries.sort((a, b) => a.name.localeCompare(b.name));

const layoutNames = new Set(["Section", "Container", "Stack", "Grid", "GridItem", "Text"]);

function renderEntry(entry) {
  const lines = [`### ${entry.name}`];
  if (entry.doc) lines.push(entry.doc);
  const meta = [];
  if (entry.element) meta.push(`native attrs: ${entry.element}`);
  if (entry.figma?.primitives?.length) meta.push(`composes: ${entry.figma.primitives.join(", ")}`);
  if (entry.figma?.responsive) meta.push(`responsive: ${entry.figma.responsive}`);
  if (meta.length) lines.push(`_${meta.join(" · ")}_`);
  for (const [propName, prop] of entry.props) {
    const fallback = entry.defaults.get(propName);
    const doc = prop.doc ? ` — ${prop.doc}` : "";
    lines.push(
      `- \`${propName}${prop.optional ? "?" : ""}\`: \`${[...prop.types].join(" | ")}\`${
        fallback !== undefined ? ` = \`${fallback}\`` : ""
      }${doc}`
    );
  }
  if (entry.dataTypes.length) lines.push(`- types: ${entry.dataTypes.join(", ")}`);
  return lines.join("\n");
}

const header = (title, intro) => `<!-- Generated by scripts/build-ai-catalog.mjs. Do not edit manually. -->
# ${title}

${intro}
`;

// Hooks registered in ads.config.json "hooks": signature doc plus result fields.
const hookEntries = Object.entries(config.hooks ?? {}).map(([hookName, hook]) => {
  const sourceFile = program.getSourceFile(join(root, hook.code));
  const moduleSymbol = checker.getSymbolAtLocation(sourceFile);
  const exportsOf = checker.getExportsOfModule(moduleSymbol);
  const pascal = hookName[0].toUpperCase() + hookName.slice(1);
  const lines = [`### ${hookName}`];
  const { componentDoc } = defaultsOf(sourceFile, hookName);
  if (componentDoc) lines.push(componentDoc);
  for (const suffix of ["Options", "Result"]) {
    const symbol = exportsOf.find((candidate) => candidate.getName() === `${pascal}${suffix}`);
    if (!symbol) continue;
    const fields = [...ownProps(checker.getDeclaredTypeOfSymbol(symbol)).entries()]
      .map(([name, prop]) => `\`${name}${prop.optional ? "?" : ""}: ${[...prop.types].join(" | ")}\`${prop.doc ? ` (${prop.doc})` : ""}`);
    lines.push(`- ${suffix === "Options" ? "options" : "returns"}: ${fields.join(", ")}`);
  }
  return lines.join("\n");
});

const layoutEntries = entries.filter((entry) => layoutNames.has(entry.name));
const componentEntries = entries.filter((entry) => !layoutNames.has(entry.name));

const layoutMd = `${header(
  "ADS layout primitives",
  "Import everything from `@ads/ui-web`. Pages are built only from these primitives plus the components in `components.md`; no application CSS, inline styles or native layout `div` styling."
)}
${layoutEntries.map(renderEntry).join("\n\n")}

## Hooks

${hookEntries.join("\n\n")}
`;

const componentsMd = `${header(
  "ADS components",
  `${componentEntries.length} components exported by \`@ads/ui-web\`. Only own props are listed; each component also accepts the native attributes of its root element (\`className\` is for tests and IDs only, never for styling). Icons come from \`@ads/icons\`, see \`icons.md\`.`
)}
${componentEntries.map(renderEntry).join("\n\n")}
`;

const iconsIndex = await readFile(iconsIndexPath, "utf8");
const iconNames = [...iconsIndex.matchAll(/export \{ (\w+Icon) \}/g)].map((match) => match[1]).sort();
const iconsMd = `${header(
  "ADS icons",
  `${iconNames.length} icons exported by \`@ads/icons\`, e.g. \`import { SearchIcon } from "@ads/icons"\`. Never draw inline SVG. Icon-only controls need an accessible name.`
)}
${iconNames.join(", ")}
`;

// Visible props whose default is demo copy; pages must override them (checked by `ads-ai check`).
const placeholderPattern = /lorem|ipsum|placeholder|john doe|product designer|option text|column label|^"(button|value)"$|999|records|total ·|^"\d{2}[./]\d{2}[./]\d{4}"$/i;
const placeholderDefaults = {};
for (const entry of entries) {
  const props = entry.props
    .filter(([propName]) => /^"/.test(entry.defaults.get(propName) ?? "") && placeholderPattern.test(entry.defaults.get(propName)))
    .map(([propName]) => propName);
  if (props.length) placeholderDefaults[entry.name] = props;
}
const placeholderJson = `${JSON.stringify(placeholderDefaults, null, 2)}\n`;

// Machine-readable catalog consumed by `ads-ai validate` (page.json validation).
const catalogJson = {
  layout: [...layoutNames].sort(),
  icons: iconNames,
  components: Object.fromEntries(
    entries.map((entry) => [
      entry.name,
      {
        element: entry.element,
        props: Object.fromEntries(
          entry.props.map(([propName, prop]) => [
            propName,
            {
              optional: prop.optional,
              type: [...prop.types].join(" | "),
              ...(entry.defaults.get(propName) !== undefined ? { default: entry.defaults.get(propName) } : {})
            }
          ])
        )
      }
    ])
  )
};
const catalogJsonText = `${JSON.stringify(catalogJson, null, 1)}\n`;

// Figma mapping for `ads-ai figma-plan`: node IDs from ads.config.json (no Figma fetch)
// and the Figma variant property each code prop maps to (matched by name).
const camelCase = (text) => {
  const words = text.trim().split(/[\s/_-]+/);
  return words[0].toLowerCase() + words.slice(1).map((word) => word[0].toUpperCase() + word.slice(1)).join("");
};
const figmaComponents = {};
for (const entry of entries) {
  const figma = config.figma?.components?.[entry.name[0].toLowerCase() + entry.name.slice(1)];
  if (!figma) continue;
  const nodes = Object.fromEntries(Object.entries(figma).filter(([key, value]) => /NodeId$/.test(key) && typeof value === "string"));
  const propertyMap = {};
  const unmapped = [];
  for (const figmaProperty of Object.keys(figma.properties ?? {})) {
    const codeProp = entry.props.find(([name]) => name === camelCase(figmaProperty) || name === figmaProperty.toLowerCase());
    if (codeProp) propertyMap[figmaProperty] = codeProp[0];
    else unmapped.push(figmaProperty);
  }
  figmaComponents[entry.name] = { nodes, propertyMap, unmapped };
}
const iconNodes = {};
for (const file of await readdir(join(root, "code-connect/icons"))) {
  if (!file.endsWith(".figma.ts")) continue;
  const header = (await readFile(join(root, "code-connect/icons", file), "utf8")).split("\n", 1)[0];
  const id = header.match(/node-id=(\d+)-(\d+)/);
  if (id) iconNodes[file.replace(".figma.ts", "")] = `${id[1]}:${id[2]}`;
}
const figmaJsonText = `${JSON.stringify({ fileKey: config.figma?.fileKey, iconSizes: config.figma?.icons?.sizes, components: figmaComponents, icons: iconNodes }, null, 1)}\n`;

const outputs = new Map([
  [join(outDir, "components.json"), catalogJsonText],
  [join(outDir, "figma.json"), figmaJsonText],
  [join(outDir, "placeholder-defaults.json"), placeholderJson],
  [join(outDir, "layout.md"), layoutMd],
  [join(outDir, "components.md"), componentsMd],
  [join(outDir, "icons.md"), iconsMd]
]);

// Preserve the canonical brief verbatim. Planning includes all accessibility
// criteria. Delivery adds the full acceptance and visual review checklist.
const brief = await readFile(join(root, "docs/implementation-brief.md"), "utf8");
const acceptance = brief.search(/^## 8\. /m);
if (acceptance < 0) throw new Error("Missing ADS acceptance section in implementation brief");
outputs.set(join(outDir, "brief/plan.md"), brief.slice(0, acceptance).trimEnd() + "\n");
outputs.set(join(outDir, "brief/review.md"), brief.slice(acceptance));

// Keep the original config key and all fields, including unimplemented mappings.
// A missing export is a gap, never an invitation to synthesize a component.
const recordDir = join(outDir, "components");
for (const [key, figma] of Object.entries(config.figma.components)) {
  const name = key[0].toUpperCase() + key.slice(1);
  const record = { key, figma, react: catalogJson.components[name] ?? null };
  outputs.set(join(recordDir, name + ".json"), JSON.stringify(record) + "\n");
}

// A removed mapping must not remain discoverable through an old raw URL.
for (const file of await readdir(recordDir).catch(error => {
  if (error.code === "ENOENT") return [];
  throw error;
})) {
  const path = join(recordDir, file);
  if (!file.endsWith(".json") || outputs.has(path)) continue;
  if (checkOnly) throw new Error(`${relative(root, path)} is obsolete. Run npm run ai:build.`);
  await unlink(path);
}

if (checkOnly) {
  for (const [path, expected] of outputs) {
    let actual = "";
    try {
      actual = await readFile(path, "utf8");
    } catch {
      throw new Error(`${relative(root, path)} is missing. Run npm run ai:build.`);
    }
    if (actual !== expected) throw new Error(`${relative(root, path)} is stale. Run npm run ai:build.`);
  }
  console.log(`ADS AI catalog is current: ${entries.length} components, ${iconNames.length} icons.`);
} else {
  for (const directory of new Set([...outputs.keys()].map(dirname))) {
    await mkdir(directory, { recursive: true });
  }
  for (const [path, content] of outputs) await writeFile(path, content);
  console.log(`Generated ADS AI catalog: ${entries.length} components, ${iconNames.length} icons.`);
}
