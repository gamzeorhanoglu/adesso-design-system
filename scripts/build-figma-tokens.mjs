import { readFile, writeFile, mkdir } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const manifestPath = resolve(root, "packages/tokens/src/figma.tokens.json");
const cssPath = resolve(root, "packages/tokens/src/generated/figma.css");
const jsonPath = resolve(root, "packages/tokens/src/generated/figma.resolved.json");
const checkOnly = process.argv.includes("--check");

const manifest = JSON.parse(await readFile(manifestPath, "utf8"));
const gradientManifest = JSON.parse(await readFile(resolve(root, "packages/tokens/src/figma.gradients.json"), "utf8"));
const allVariables = [...manifest.variables, ...(manifest.dependencies ?? [])];
const variablesById = new Map(allVariables.map((variable) => [variable.id, variable]));
const collectionsById = new Map(
  manifest.collections.map((collection) => [collection.id, collection])
);

function slug(value) {
  return value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/([a-z0-9])([A-Z])/g, "$1-$2")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .replace(/-+/g, "-");
}

function cssName(variable) {
  const syntax = variable.codeSyntax?.WEB?.trim();
  const match = syntax?.match(/^var\((--[a-zA-Z0-9-_]+)\)$/);
  if (match) return match[1];
  const collection = collectionsById.get(variable.variableCollectionId);
  return `--ads-${slug(collection.name)}-${slug(variable.name)}`;
}

const cssNames = new Map();
for (const variable of allVariables) {
  const name = cssName(variable);
  if (cssNames.has(name) && cssNames.get(name) !== variable.id) {
    throw new Error(`Duplicate generated CSS token ${name}: ${cssNames.get(name)} and ${variable.id}`);
  }
  cssNames.set(name, variable.id);
}

function modeFor(collection, requestedModeName) {
  return (
    collection.modes.find((mode) => mode.name === requestedModeName) ??
    collection.modes.find((mode) => mode.id === collection.defaultModeId) ??
    collection.modes[0]
  );
}

function resolveValue(variable, modeName, seen = new Set()) {
  const key = `${variable.id}:${modeName}`;
  if (seen.has(key)) throw new Error(`Circular Figma variable alias at ${variable.name}`);
  seen.add(key);

  const collection = collectionsById.get(variable.variableCollectionId);
  const mode = modeFor(collection, modeName);
  const raw = variable.valuesByMode[mode.id];
  if (raw?.type !== "VARIABLE_ALIAS") return raw;

  const target = variablesById.get(raw.id);
  if (!target) throw new Error(`Missing alias target ${raw.id} used by ${variable.name}`);
  return resolveValue(target, modeName, seen);
}

function channel(value) {
  return Math.round(Math.min(1, Math.max(0, value)) * 255)
    .toString(16)
    .padStart(2, "0");
}

function colorToHex(value) {
  const alpha = value.a ?? 1;
  return `#${channel(value.r)}${channel(value.g)}${channel(value.b)}${
    alpha < 1 ? channel(alpha) : ""
  }`;
}

function roundFloat(value) {
  return Number(value.toFixed(4));
}

// Unscoped primitives whose values are ratios: Figma line heights (1.2) and opacities (0.4).
function isUnitlessPrimitive(variable) {
  return ["font/line-height/", "opacity/"].some((prefix) => variable.name.startsWith(prefix));
}

function floatToCss(variable, value) {
  const unitlessScopes = new Set(["OPACITY", "FONT_WEIGHT"]);
  const isUnitless =
    isUnitlessPrimitive(variable) ||
    variable.scopes?.some((scope) => unitlessScopes.has(scope));
  const rounded = roundFloat(value);
  return isUnitless || rounded === 0 ? String(rounded) : `${rounded}px`;
}

// Figma font styles are names ("Bold Italic"); CSS font-weight needs the numeric weight.
const fontWeightByStyle = { light: 300, regular: 400, medium: 500, bold: 700 };

function fontStyleToCss(value) {
  const weight = fontWeightByStyle[String(value).toLowerCase().replace(/\s*italic$/, "").trim()];
  if (weight === undefined) throw new Error(`Unknown Figma font style "${value}"`);
  return String(weight);
}

function directCssValue(variable, modeName) {
  const collection = collectionsById.get(variable.variableCollectionId);
  const mode = modeFor(collection, modeName);
  const raw = variable.valuesByMode[mode.id];
  if (raw?.type === "VARIABLE_ALIAS") {
    const target = variablesById.get(raw.id);
    if (!target) throw new Error(`Missing alias target ${raw.id} used by ${variable.name}`);
    return `var(${cssName(target)})`;
  }

  if (variable.resolvedType === "COLOR") return colorToHex(raw);
  if (variable.resolvedType === "FLOAT") return floatToCss(variable, raw);
  if (variable.resolvedType === "STRING" && variable.scopes?.includes("FONT_STYLE")) {
    return fontStyleToCss(raw);
  }
  if (variable.resolvedType === "STRING") return JSON.stringify(raw);
  return String(raw);
}

function declarations(modeName, variables) {
  return variables
    .map((variable) => `  ${cssName(variable)}: ${directCssValue(variable, modeName)};`)
    .sort()
    .join("\n");
}

const defaultVariables = allVariables.filter((variable) => {
  const collection = collectionsById.get(variable.variableCollectionId);
  return collection.modes.length >= 1;
});
const darkVariables = allVariables.filter((variable) => {
  const collection = collectionsById.get(variable.variableCollectionId);
  return collection.modes.some((mode) => mode.name === "Dark");
});

const gradientNames = new Set();
const gradientDeclarations = gradientManifest.styles.map((style) => {
  const name = `--ads-gradient-${slug(style.name)}`;
  if (gradientNames.has(name) || cssNames.has(name)) throw new Error(`Duplicate gradient token ${name}`);
  gradientNames.add(name);
  if (!style.figmaStyleKey || !["to right", "to bottom", "to bottom right"].includes(style.direction) || style.stops.length < 2) {
    throw new Error(`Invalid Figma gradient style ${style.name}`);
  }
  for (const stop of style.stops) {
    if (stop.position < 0 || stop.position > 1 || !/^(#[0-9a-f]{6}|var\(--ads-[a-z0-9-]+\))$/.test(stop.color)) {
      throw new Error(`Invalid gradient stop in ${style.name}`);
    }
  }
  return `  ${name}: linear-gradient(${style.direction}, ${style.stops.map((stop) => `${stop.color} ${stop.position * 100}%`).join(", ")});`;
}).join("\n");

const css = `/* Generated from ADS Figma variables. Do not edit manually. */
:root,
[data-ads-theme="light"] {
${declarations("Light", defaultVariables)}
${gradientDeclarations}
}

[data-ads-theme="dark"] {
${declarations("Dark", darkVariables)}
}
`;

const resolved = {
  schemaVersion: 1,
  source: manifest.source,
  collections: manifest.collections,
  gradientStyles: gradientManifest.styles.map((style) => ({ ...style, cssName: `--ads-gradient-${slug(style.name)}` })),
  tokens: allVariables.map((variable) => {
    const collection = collectionsById.get(variable.variableCollectionId);
    return {
      id: variable.id,
      name: variable.name,
      collection: collection.name,
      type: variable.resolvedType,
      scopes: variable.scopes,
      cssName: cssName(variable),
      values: Object.fromEntries(
        collection.modes.map((mode) => [mode.name, resolveValue(variable, mode.name)])
      )
    };
  })
};
const json = `${JSON.stringify(resolved, null, 2)}\n`;

async function assertCurrent(path, expected) {
  let actual = "";
  try {
    actual = await readFile(path, "utf8");
  } catch {
    throw new Error(`${path} is missing. Run npm run tokens:build.`);
  }
  if (actual !== expected) {
    throw new Error(`${path} is stale. Run npm run tokens:build.`);
  }
}

if (checkOnly) {
  await Promise.all([assertCurrent(cssPath, css), assertCurrent(jsonPath, json)]);
  console.log(`ADS Figma tokens are current: ${resolved.tokens.length} variables checked.`);
} else {
  await mkdir(dirname(cssPath), { recursive: true });
  await Promise.all([writeFile(cssPath, css), writeFile(jsonPath, json)]);
  console.log(`Generated ${resolved.tokens.length} ADS tokens with Light/Dark mode support.`);
}
