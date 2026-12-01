// Compact, human-readable outline of a page.json for plan approval. Repeated siblings
// of the same component collapse into "Name ×n".

const isNode = (value) => value !== null && typeof value === "object" && typeof value.component === "string";
const identifying = ["aria-label", "title", "label", "variant", "type", "columns", "ratio", "size"];

function describe(node) {
  const props = node.props ?? {};
  const bits = [];
  for (const key of identifying) {
    if (props[key] !== undefined && typeof props[key] !== "object") bits.push(`${key}=${JSON.stringify(props[key])}`);
    if (bits.length === 3) break;
  }
  const text = typeof node.children === "string" ? node.children : "";
  const heading = text ? ` "${text.length > 48 ? `${text.slice(0, 47)}…` : text}"` : "";
  return `${node.component}${bits.length ? ` (${bits.join(", ")})` : ""}${heading}`;
}

export function outlinePage(page) {
  const lines = [`${page.page} · ${page.type}${page.lang ? ` · ${page.lang}` : ""}`];

  // Plain vertical Stacks are wrappers; show only horizontal ones (as "row").
  const isWrapper = (node) => node.component === "Stack" && (node.props?.direction ?? "vertical") === "vertical";

  function walk(nodes, depth) {
    const children = nodes.filter(isNode);
    for (let index = 0; index < children.length; ) {
      const node = children[index];
      const inner = Array.isArray(node.children) ? node.children : [];
      if (isWrapper(node)) {
        walk(inner, depth);
        index += 1;
        continue;
      }
      let run = 1;
      while (children[index + run]?.component === node.component) run += 1;
      const label = node.component === "Stack" ? "row" : null;
      if (run > 2) {
        lines.push(`${"  ".repeat(depth)}${node.component} ×${run}`);
        walk(inner, depth + 1); // children of the first one stand for all
        index += run;
        continue;
      }
      lines.push(`${"  ".repeat(depth)}${label ?? describe(node)}`);
      walk(inner, depth + 1);
      index += 1;
    }
  }

  walk(page.tree, 0);
  if (page.blocked?.length) lines.push(`blocked: ${page.blocked.join("; ")}`);
  return lines.join("\n");
}
