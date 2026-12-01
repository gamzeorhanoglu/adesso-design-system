// Turns a validated page.json into an ordered Figma build plan using the generated
// catalog/figma.json (node IDs and variant property mapping from ads.config.json).
// Pure function: no Figma access. The plan is executed by the figma-builder role.

const camel = (text) => text.replace(/-([a-z])/g, (_, char) => char.toUpperCase());
const isNode = (value) => value !== null && typeof value === "object" && !Array.isArray(value) && typeof value.component === "string";
// `as` only picks the HTML element; it has no Figma representation.
const ignoredProps = new Set(["children", "as"]);

function pickNodeId(nodes, props) {
  const candidates = [];
  if (props.device) candidates.push(`${props.device}ComponentSetNodeId`, `${props.device}ComponentNodeId`);
  if (props.variant) {
    const variant = camel(String(props.variant));
    candidates.push(`${variant}ComponentSetNodeId`, `${variant}ComponentNodeId`);
  }
  candidates.push("componentSetNodeId", "componentNodeId", "defaultNodeId");
  for (const key of candidates) if (nodes[key]) return { nodeId: nodes[key], source: key };
  return null;
}

export function buildFigmaPlan(page, figma) {
  const needsInspection = [];
  const missing = [];

  function planNode(node, path) {
    const here = `${path}<${node.component}>`;
    const props = node.props ?? {};

    const iconNode = figma.icons[node.component];
    if (iconNode) {
      return { path: here, kind: "icon", component: node.component, nodeId: iconNode, size: props.size ?? "md" };
    }

    const entry = figma.components[node.component];
    const picked = entry ? pickNodeId(entry.nodes, props) : null;
    if (!entry || !picked) {
      missing.push({ path: here, component: node.component });
      return { path: here, kind: "missing", component: node.component };
    }

    const variant = {};
    const slots = {};
    const unmappedProps = [];
    for (const [figmaProperty, codeProp] of Object.entries(entry.propertyMap)) {
      if (props[codeProp] !== undefined && !isNode(props[codeProp])) variant[figmaProperty] = String(props[codeProp]);
    }
    const mappedCodeProps = new Set(Object.values(entry.propertyMap));
    for (const [name, value] of Object.entries(props)) {
      if (ignoredProps.has(name) || /^(aria-|data-)/.test(name)) continue;
      const nodes = Array.isArray(value) ? value.filter(isNode) : isNode(value) ? [value] : [];
      if (nodes.length) {
        slots[name] = nodes.map((child, index) => planNode(child, `${here}.props.${name}[${index}]`));
        continue;
      }
      const consumedByNode = (name === "device" || name === "variant") && picked.source.toLowerCase().startsWith(camel(String(value)).toLowerCase());
      if (!mappedCodeProps.has(name) && !consumedByNode) unmappedProps.push(name);
    }
    if (unmappedProps.length) needsInspection.push({ path: here, component: node.component, nodeId: picked.nodeId, props: unmappedProps });

    const children = node.children === undefined ? [] : Array.isArray(node.children) ? node.children : [node.children];
    const text = children.filter((child) => typeof child === "string").join("");
    const nested = children.filter(isNode).map((child, index) => planNode(child, `${here}.children[${index}]`));
    return {
      path: here,
      kind: "instance",
      component: node.component,
      nodeId: picked.nodeId,
      variant,
      ...(Object.keys(slots).length ? { slots } : {}),
      ...(text ? { text } : {}),
      ...(nested.length ? { children: nested } : {}),
      ...(unmappedProps.length ? { unmappedProps } : {})
    };
  }

  const ops = page.tree.map((node, index) => planNode(node, `tree[${index}]`));
  // One entry per component + prop set, with a count and the first path as example.
  const grouped = new Map();
  for (const item of needsInspection) {
    const key = `${item.component}|${item.props.join(",")}`;
    const existing = grouped.get(key);
    if (existing) existing.count += 1;
    else grouped.set(key, { component: item.component, nodeId: item.nodeId, props: item.props, count: 1, example: item.path });
  }
  return { page: page.page, type: page.type, fileKey: figma.fileKey, ops, needsInspection: [...grouped.values()], missing };
}
