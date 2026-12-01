// Layout audit: measures the rendered page instead of trusting the code.
// Run it with the browser's JavaScript tool (paste the whole expression) at each
// review width (375, 900, 1440). It returns { viewport, findings: [{ rule, detail }] }.
// An empty `findings` list means: aligned rows, equal field heights, no clipped text,
// no page-level horizontal scroll and no orphaned grid items.
(() => {
  const findings = [];
  const add = (rule, detail) => findings.push({ rule, detail });
  const box = (el) => el.getBoundingClientRect();
  const visible = (el) => { const r = box(el); return r.width > 0 && r.height > 0; };
  const name = (el) => `${el.tagName.toLowerCase()}.${String(el.className).split(" ").filter((c) => c.startsWith("ads-"))[0] ?? "?"}`;

  const controlSelector = ".ads-search-input, .ads-dropdown-trigger, .ads-field-control, .ads-btn, .ads-chip, .ads-tab";
  const fieldSelector = ".ads-search-input, .ads-dropdown-trigger, .ads-field-control";
  const controls = [...document.querySelectorAll(controlSelector)].filter(visible);

  // Every horizontal flex container that holds two or more controls is a candidate row, so
  // controls are compared across wrapper boundaries (e.g. a chip group inside its own Stack).
  const rows = new Map();
  for (const el of document.querySelectorAll("*")) {
    const cs = getComputedStyle(el);
    if (!cs.display.includes("flex") || !cs.flexDirection.startsWith("row")) continue;
    const members = [...el.querySelectorAll(controlSelector)].filter(visible);
    if (members.length > 1) rows.set(el, members);
  }
  const reported = new Set();
  for (const [row, members] of rows) {
    // Only controls on the same visual line (wrapped lines are separate). Two controls share
    // a line when their vertical ranges overlap by at least half of the shorter one.
    const lines = [];
    for (const m of [...members].sort((a, b) => box(a).top - box(b).top)) {
      const r = box(m);
      const line = lines.find((l) => Math.min(l.bottom, r.bottom) - Math.max(l.top, r.top) >= Math.min(l.minHeight, r.height) / 2);
      if (line) { line.items.push(m); line.top = Math.min(line.top, r.top); line.bottom = Math.max(line.bottom, r.bottom); line.minHeight = Math.min(line.minHeight, r.height); }
      else lines.push({ items: [m], top: r.top, bottom: r.bottom, minHeight: r.height });
    }
    for (const { items: line } of lines) {
      if (line.length < 2) continue;
      const mids = line.map((m) => Math.round(box(m).top + box(m).height / 2));
      const centres = `${line.map((m, i) => `${name(m)}@${mids[i]}`).join(", ")}`;
      if (Math.max(...mids) - Math.min(...mids) > 2 && !reported.has(`c:${centres}`)) { reported.add(`c:${centres}`); add("row-misaligned", `${name(row)}: control centres differ (${centres})`); }
      const fields = line.filter((m) => m.matches(fieldSelector));
      const heights = fields.map((m) => Math.round(box(m).height));
      const sizes = fields.map((m, i) => `${name(m)}=${heights[i]}px`).join(", ");
      if (fields.length > 1 && Math.max(...heights) - Math.min(...heights) > 1 && !reported.has(`h:${sizes}`)) { reported.add(`h:${sizes}`); add("field-height-mismatch", sizes); }
    }
  }

  // Text that does not fit its box (overlapping or clipped copy).
  for (const el of document.querySelectorAll('[class*="ads-"]')) {
    if (!visible(el) || el.children.length) continue;
    if (el.scrollWidth > el.clientWidth + 1 && el.textContent.trim()) add("text-overflow", `${name(el)} "${el.textContent.trim().slice(0, 30)}" (${el.scrollWidth}px in ${el.clientWidth}px)`);
  }

  // Whole-page horizontal scroll.
  if (document.documentElement.scrollWidth > innerWidth + 1) add("page-horizontal-scroll", `${document.documentElement.scrollWidth}px content in ${innerWidth}px viewport`);

  // Orphaned last item in a grid (e.g. 2 + 1 cards).
  for (const grid of document.querySelectorAll(".ads-grid")) {
    const items = [...grid.children].filter(visible);
    if (items.length < 3) continue;
    const perRow = new Map();
    for (const item of items) { const t = Math.round(box(item).top); perRow.set(t, (perRow.get(t) ?? 0) + 1); }
    const counts = [...perRow.entries()].sort((a, b) => a[0] - b[0]).map((e) => e[1]);
    if (counts.length > 1 && counts[counts.length - 1] === 1 && counts[0] > 1) add("grid-orphan", `${items.length} items laid out as ${counts.join("+")}`);
  }

  return { viewport: innerWidth, findings };
})()
