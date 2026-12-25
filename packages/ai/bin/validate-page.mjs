// Validates ads-work/<page>/page.json against the generated catalog
// (catalog/components.json). Pure functions, no dependencies.
//
// page.json shape:
//   { "page": "orders", "type": "dashboard", "tree": [Node], "blocked": ["..."] }
//   Node = { "component": "Section", "props": { ... }, "children": [Node | string] | string }
// Interactive behaviour (callbacks, state) is not part of a page tree; it belongs to code.

export const pageTypes = ["landing", "dashboard", "form", "settings", "article", "list-detail", "other"];

// Props that only render for one value of a discriminating prop:
// { Component: { prop: [discriminator, values, defaultDiscriminatorValue] } }.
export const conditionalProps = {
  TableFooter: {
    total: ["type", ["summary"], "pagination"]
  },
  TableCell: {
    value: ["type", ["value"], "value"],
    name: ["type", ["person", "identity"], "value"],
    supportingText: ["type", ["identity"], "value"],
    statusLabel: ["type", ["status"], "value"],
    tagLabel: ["type", ["tag"], "value"],
    checkboxLabel: ["type", ["checkbox"], "value"],
    viewLabel: ["type", ["actions"], "value"],
    editLabel: ["type", ["actions"], "value"],
    deleteLabel: ["type", ["actions"], "value"]
  },
  // The actions column header shows no label ("!x" means any value except x).
  TableHeaderCell: {
    label: ["sort", ["!actions"], "none"]
  }
};

// Shared by `validate` (page.json) and `check` (JSX): is `prop` irrelevant for this variant?
export function isInactiveProp(component, prop, valueOf) {
  const rule = conditionalProps[component]?.[prop];
  if (!rule) return false;
  const [discriminator, values, fallback] = rule;
  const current = valueOf(discriminator) ?? fallback;
  return !values.some((allowed) => (allowed.startsWith("!") ? current !== allowed.slice(1) : current === allowed));
}

const passthroughProps = new Set(["id", "role", "title", "lang", "href", "target", "rel", "name", "value", "type", "placeholder", "autoComplete", "maxLength", "minLength", "required", "readOnly", "disabled", "pattern", "inputMode", "rows", "cols"]);
const forbiddenProps = new Set(["className", "style", "dangerouslySetInnerHTML", "ref", "key"]);
const nodeKeys = new Set(["component", "props", "children"]);

function literalsOf(type) {
  // Returns a Set of allowed literal values, "any-string", or null (unknown type: not validated).
  if (/string & \{\}/.test(type)) return "any-string";
  if (/[<>{}()[\]=]/.test(type)) return null;
  const parts = type.split(" | ").map((part) => part.trim());
  const values = new Set();
  for (const part of parts) {
    const quoted = part.match(/^"(.*)"$/);
    if (quoted) values.add(quoted[1]);
    else if (/^-?\d+$/.test(part)) values.add(Number(part));
    else if (part === "true" || part === "false") values.add(part === "true");
    else if (part !== "undefined") return null;
  }
  return values.size ? values : null;
}

export function validatePage(page, catalog, placeholderDefaults = {}) {
  const findings = [];
  const add = (path, message, severity = "error") => findings.push({ path, message, severity });
  const warn = (path, message) => add(path, message, "warn");
  const pageLang = typeof page?.lang === "string" ? page.lang : "en";
  const englishDefaults = new Map();
  const headings = [];
  const landmarks = [];
  let mains = 0;
  let primaryButtons = 0;
  const iconNames = new Set(catalog.icons);
  let h1Count = 0;
  let sidebarPath = null;
  let hasPageHeader = false;

  const isIcon = (name) => iconNames.has(name);

  function checkValue(path, propName, prop, value, ancestors) {
    const type = prop.type;
    if (/=>/.test(type)) {
      add(path, `\`${propName}\` is a callback; behaviour is not part of page.json (put it in code).`);
      return;
    }
    if (/ReactNode|ReactElement/.test(type)) {
      const items = Array.isArray(value) ? value : [value];
      items.forEach((item, index) => {
        const itemPath = Array.isArray(value) ? `${path}[${index}]` : path;
        if (item !== null && typeof item === "object") checkNode(item, itemPath, ancestors);
        else if (typeof item !== "string" && typeof item !== "number") add(itemPath, `\`${propName}\` takes text or a node.`);
      });
      return;
    }
    if (type === "boolean") {
      if (typeof value !== "boolean") add(path, `\`${propName}\` must be a boolean.`);
      return;
    }
    if (type === "number") {
      if (typeof value !== "number") add(path, `\`${propName}\` must be a number.`);
      return;
    }
    if (type === "string") {
      if (typeof value !== "string") add(path, `\`${propName}\` must be a string.`);
      return;
    }
    const allowed = literalsOf(type);
    if (allowed === "any-string") {
      if (typeof value !== "string") add(path, `\`${propName}\` must be a string.`);
    } else if (allowed && !allowed.has(value)) {
      add(path, `\`${propName}\` must be one of ${[...allowed].map((v) => JSON.stringify(v)).join(", ")}; got ${JSON.stringify(value)}.`);
    }
  }

  const fakeCopy = /lorem|ipsum|\bitem \d+\b|\btodo\b|\btbd\b|placeholder text|untitled/i;
  const genericLabel = /^(click here|here|more|read more|link|learn more)$/i;
  const needsName = new Set(["SearchInput", "Table", "Avatar", "CarouselControl"]);
  const inGroup = new Set(["SelectionItem", "SelectionGroup", "SwitchGroup", "ListItem", "TableCell", "Chip", "ChipGroup"]);
  const needsGroupName = new Set(["Checkbox", "RadioButton", "Switch"]);
  const needsField = new Set(["Input", "TextArea", "Dropdown", "DatePicker"]);
  const labelOf = (props) => props["aria-label"] || props["aria-labelledby"];
  const textOf = (node) =>
    typeof node.children === "string" ? node.children : Array.isArray(node.children) ? node.children.filter((c) => typeof c === "string").join("") : "";

  function scanText(here, text) {
    if (fakeCopy.test(text)) add(here, `Placeholder-style copy "${text.slice(0, 40)}"; write real content.`);
  }

  // Accessibility and UX rules a script can decide. Judgement stays with the UX reviewer role.
  function mechanicalRules(name, props, node, here, ancestors) {
    // SearchInput shows only an icon until it has a value: without a placeholder it gives no hint.
    if (name === "SearchInput" && !(typeof props.placeholder === "string" && props.placeholder.trim())) {
      warn(here, "SearchInput has no `placeholder`; an empty search box shows only an icon. Say what can be searched.");
    }
    if (needsName.has(name) && !labelOf(props)) add(here, `${name} needs \`aria-label\`.`);
    if (needsGroupName.has(name) && !labelOf(props) && !ancestors.some((ancestor) => inGroup.has(ancestor))) {
      add(here, `${name} outside a selection group needs \`aria-label\`.`);
    }
    // Dropdown names its trigger "<label>: <value>" even with showLabel={false} (checked in source).
    const labelSurvivesHiding = name === "Dropdown";
    if (needsField.has(name) && !labelOf(props) && !(typeof props.label === "string" && props.label.trim() && (props.showLabel !== false || labelSurvivesHiding))) {
      add(here, `${name} needs a visible \`label\` (or \`aria-label\` when \`showLabel\` is false).`);
    }
    if (name === "Sidebar") sidebarPath ??= here;
    if (name === "PageHeader") {
      hasPageHeader = true;
      // PageHeader renders its title as a heading (h1 unless `titleAs` says otherwise).
      const titleLevel = Number((props.titleAs ?? "h1").slice(1));
      headings.push({ level: titleLevel, here });
      if (titleLevel === 1) h1Count += 1;
    }
    if (name === "Text") {
      const level = /^h([1-6])$/.exec(props.as ?? "")?.[1] ?? (String(props.variant ?? "").startsWith("heading") && !props.as ? "2" : null);
      if (level) {
        headings.push({ level: Number(level), here });
        const heading = textOf(node);
        if (heading.length > 90) warn(here, `Heading is ${heading.length} characters; keep headings under 90.`);
      }
    }
    if (name === "Section") {
      const element = props.as ?? "section";
      if (element === "main") mains += 1;
      if (["section", "aside", "header", "footer"].includes(element) && props["aria-label"]) landmarks.push({ element, label: props["aria-label"], here });
    }
    if (name === "Button") {
      const label = textOf(node);
      if (props.variant === "primary" || props.variant === undefined) primaryButtons += 1;
      if (genericLabel.test(label.trim())) warn(here, `Button label "${label}" is not descriptive; say what the action does.`);
      if (label.length > 28) warn(here, `Button label is ${label.length} characters; keep labels under 28.`);
    }
    if (["BreadcrumbItem", "NavigationItem"].includes(name) && genericLabel.test(textOf(node).trim())) {
      warn(here, `Link text "${textOf(node)}" is not descriptive.`);
    }
  }

  function checkNode(node, path, ancestors = []) {
    if (node === null || typeof node !== "object" || Array.isArray(node)) {
      add(path, "A node must be an object with a `component`.");
      return;
    }
    for (const key of Object.keys(node)) {
      if (!nodeKeys.has(key)) add(path, `Unknown node key \`${key}\` (allowed: component, props, children).`);
    }
    const name = node.component;
    if (typeof name !== "string") {
      add(path, "Missing `component` name.");
      return;
    }
    const here = `${path}<${name}>`;
    const props = node.props ?? {};
    if (typeof props !== "object" || Array.isArray(props)) {
      add(here, "`props` must be an object.");
      return;
    }

    if (isIcon(name)) {
      for (const key of Object.keys(props)) {
        if (forbiddenProps.has(key)) add(here, `\`${key}\` is not allowed on ADS components.`);
      }
      if (node.children !== undefined) add(here, "Icons take no children.");
      return;
    }

    const component = catalog.components[name];
    if (!component) {
      add(here, `\`${name}\` is not exported by @ads/ui-web or @ads/icons.`);
      return;
    }

    for (const [key, value] of Object.entries(props)) {
      if (forbiddenProps.has(key)) {
        add(here, `\`${key}\` is not allowed; style only through ADS props.`);
        continue;
      }
      const prop = component.props[key];
      if (!prop) {
        const passthrough = /^(aria-|data-)/.test(key) || key === "id" || (component.element && passthroughProps.has(key));
        if (!passthrough) add(here, `\`${key}\` is not a prop of ${name}.`);
        continue;
      }
      if (key === "children") {
        add(here, "Put children in `children`, not `props.children`.");
        continue;
      }
      checkValue(`${here}.props.${key}`, key, prop, value, [...ancestors, name]);
      if (typeof value === "string") scanText(here, value);
    }

    // children
    const children = node.children;
    if (children !== undefined) {
      const acceptsChildren = component.props.children || component.element || catalog.layout.includes(name);
      if (!acceptsChildren) add(here, `${name} takes no children.`);
      const list = Array.isArray(children) ? children : [children];
      list.forEach((child, index) => {
        const childPath = `${here}.children[${index}]`;
        if (typeof child === "string") {
          scanText(here, child);
          return;
        }
        checkNode(child, childPath, [...ancestors, name]);
      });
    } else if (component.props.children && !component.props.children.optional) {
      add(here, `${name} requires children.`);
    }

    // required props (children handled above)
    for (const [key, prop] of Object.entries(component.props)) {
      if (key === "children" || prop.optional) continue;
      if (!(key in props)) add(here, `Missing required prop \`${key}\`.`);
    }

    const hiddenByFlag = (key) =>
      Object.entries(props).some(([flag, flagValue]) => /^show[A-Z]/.test(flag) && flagValue === false && key.toLowerCase().startsWith(flag.slice(4).toLowerCase()));
    // Language: untouched `*Label` defaults are English strings that would leak into a non-English page.
    if (pageLang && !pageLang.startsWith("en")) {
      for (const [key, prop] of Object.entries(component.props)) {
        if (!/Label$/.test(key) || key in props || !/^"[A-Za-z]/.test(prop.default ?? "")) continue;
        if (hiddenByFlag(key) || isInactiveProp(name, key, (discriminator) => props[discriminator])) continue;
        const labelKey = `${name}.${key}`;
        const seen = englishDefaults.get(labelKey);
        if (seen) seen.count += 1;
        else englishDefaults.set(labelKey, { count: 1, here, key, default: prop.default });
      }
    }

    // placeholder copy: demo defaults must be overridden, inactive for this variant, or hidden
    // by a show* flag (showButton=false hides buttonLabel).
    const placeholders = placeholderDefaults[name] ?? [];
    const isHidden = (key) =>
      Object.entries(props).some(([flag, flagValue]) => /^show[A-Z]/.test(flag) && flagValue === false && key.toLowerCase().startsWith(flag.slice(4).toLowerCase()));
    const isInactive = (key) => isInactiveProp(name, key, (discriminator) => props[discriminator]);
    for (const key of placeholders) {
      if (!(key in props) && !isHidden(key) && !isInactive(key)) add(here, `\`${key}\` shows demo default text; set it (or hide it with a show* prop).`);
    }

    mechanicalRules(name, props, node, here, ancestors);

    // page-level a11y rules
    if (name === "Text" && props.as === "h1") h1Count += 1;
    if (name === "Section" && (props.as ?? "section") === "section" && !props["aria-label"] && !props["aria-labelledby"]) {
      add(here, "A `section` landmark needs `aria-label` or `aria-labelledby`.");
    }
    if (name === "Button" && props.variant === "icon-only" && !props["aria-label"]) {
      add(here, "Icon-only Button needs `aria-label`.");
    }
  }

  if (page === null || typeof page !== "object" || Array.isArray(page)) {
    return [{ path: "$", message: "page.json must be an object." }];
  }
  if (typeof page.page !== "string" || !/^[a-z0-9][a-z0-9-]*$/.test(page.page)) {
    add("page", "`page` must be a lowercase slug (letters, digits, hyphens).");
  }
  if (!pageTypes.includes(page.type)) add("type", `\`type\` must be one of ${pageTypes.join(", ")}.`);
  if (!Array.isArray(page.tree) || page.tree.length === 0) {
    add("tree", "`tree` must be a non-empty array of nodes.");
  } else {
    page.tree.forEach((node, index) => checkNode(node, `tree[${index}]`));
    if (h1Count !== 1) add("tree", `A page needs exactly one h1 (\`Text as="h1"\` or the \`PageHeader\` title); found ${h1Count}.`);
    if (sidebarPath && !hasPageHeader) add(sidebarPath, "A web application with a `Sidebar` also needs a `PageHeader`.");
    let previous = 0;
    for (const heading of headings) {
      if (heading.level > previous + 1) add(heading.here, `Heading level jumps from h${previous || "none"} to h${heading.level}; do not skip levels.`);
      previous = heading.level;
    }
    if (mains > 1) add("tree", `A page has one main landmark; found ${mains} \`Section as="main"\`.`);
    const seen = new Map();
    for (const landmark of landmarks) {
      const key = `${landmark.element}:${landmark.label}`;
      if (seen.has(key)) add(landmark.here, `Landmark name "${landmark.label}" is already used by another ${landmark.element}; names must be unique.`);
      seen.set(key, true);
    }
    for (const item of englishDefaults.values()) {
      warn(item.here, `\`${item.key}\` still has the English default ${item.default}${item.count > 1 ? ` (×${item.count})` : ""}; translate it for lang "${pageLang}".`);
    }
    if (primaryButtons > 1) warn("tree", `${primaryButtons} primary Buttons; use one primary action per view.`);
  }
  if (page.blocked !== undefined && !(Array.isArray(page.blocked) && page.blocked.every((item) => typeof item === "string"))) {
    add("blocked", "`blocked` must be an array of strings.");
  }
  if (page.lang !== undefined && !/^[a-z]{2,3}(-[A-Za-z]{2,4})?$/.test(page.lang)) add("lang", "`lang` must be a language tag such as `en` or `tr`.");
  for (const key of Object.keys(page)) {
    if (!["page", "type", "tree", "blocked", "lang"].includes(key)) add(key, `Unknown top-level key \`${key}\`.`);
  }
  return findings;
}

// Substitutes "@slot:<id>" (file) and "@slot:<id>.alt" values from a media manifest.
// A slot without a file drops every prop that points at it, keeping the ADS default.
export function resolveSlots(page, manifest) {
  const slots = new Map((manifest?.slots ?? []).map((slot) => [slot.slot, slot]));
  const resolveString = (value) => {
    const match = /^@slot:([a-z0-9-]+)(\.alt)?$/.exec(value);
    if (!match) return { value };
    const slot = slots.get(match[1]);
    if (!slot || !slot.file) return { drop: true };
    return { value: match[2] ? slot.alt ?? "" : slot.file };
  };
  const walk = (value) => {
    if (Array.isArray(value)) return value.map(walk);
    if (value !== null && typeof value === "object") {
      const result = {};
      for (const [key, item] of Object.entries(value)) {
        if (typeof item === "string") {
          const resolved = resolveString(item);
          if (!resolved.drop) result[key] = resolved.value;
        } else result[key] = walk(item);
      }
      return result;
    }
    return value;
  };
  return { ...page, tree: walk(page.tree) };
}
