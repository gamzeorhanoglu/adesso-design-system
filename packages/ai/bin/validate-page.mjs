// Validates ads-work/<page>/page.json against the generated catalog
// (catalog/components.json). Pure functions, no dependencies.
//
// page.json shape:
//   { "page": "orders", "type": "dashboard", "tree": [Node], "blocked": ["..."] }
//   Node = { "component": "Section", "props": { ... }, "children": [Node | string] | string }
// Interactive behaviour (callbacks, state) is not part of a page tree; it belongs to code.

export const pageTypes = ["landing", "dashboard", "form", "settings", "article", "list-detail", "other"];

const passthroughProps = new Set(["id", "role", "title", "lang", "href", "target", "rel", "name", "value", "type"]);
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
  const add = (path, message) => findings.push({ path, message });
  const iconNames = new Set(catalog.icons);
  let h1Count = 0;

  const isIcon = (name) => iconNames.has(name);

  function checkValue(path, propName, prop, value) {
    const type = prop.type;
    if (/=>/.test(type)) {
      add(path, `\`${propName}\` is a callback; behaviour is not part of page.json (put it in code).`);
      return;
    }
    if (/ReactNode|ReactElement/.test(type)) {
      const items = Array.isArray(value) ? value : [value];
      items.forEach((item, index) => {
        const itemPath = Array.isArray(value) ? `${path}[${index}]` : path;
        if (item !== null && typeof item === "object") checkNode(item, itemPath);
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

  function checkNode(node, path) {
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
      checkValue(`${here}.props.${key}`, key, prop, value);
    }

    // children
    const children = node.children;
    if (children !== undefined) {
      const acceptsChildren = component.props.children || component.element || catalog.layout.includes(name);
      if (!acceptsChildren) add(here, `${name} takes no children.`);
      const list = Array.isArray(children) ? children : [children];
      list.forEach((child, index) => {
        const childPath = `${here}.children[${index}]`;
        if (typeof child === "string") return;
        checkNode(child, childPath);
      });
    } else if (component.props.children && !component.props.children.optional) {
      add(here, `${name} requires children.`);
    }

    // required props (children handled above)
    for (const [key, prop] of Object.entries(component.props)) {
      if (key === "children" || prop.optional) continue;
      if (!(key in props)) add(here, `Missing required prop \`${key}\`.`);
    }

    // placeholder copy: demo defaults must be overridden or hidden with a show* prop
    const placeholders = placeholderDefaults[name] ?? [];
    const hidden = Object.entries(props).some(([key, value]) => /^show[A-Z]/.test(key) && value === false);
    for (const key of placeholders) {
      if (!(key in props) && !hidden) add(here, `\`${key}\` shows demo default text; set it (or hide it with a show* prop).`);
    }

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
    if (h1Count !== 1) add("tree", `A page needs exactly one h1 (\`Text as="h1"\`); found ${h1Count}.`);
  }
  if (page.blocked !== undefined && !(Array.isArray(page.blocked) && page.blocked.every((item) => typeof item === "string"))) {
    add("blocked", "`blocked` must be an array of strings.");
  }
  for (const key of Object.keys(page)) {
    if (!["page", "type", "tree", "blocked"].includes(key)) add(key, `Unknown top-level key \`${key}\`.`);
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
