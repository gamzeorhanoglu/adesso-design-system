# Role: Figma builder

Figma output mode. Builds the page from `page.json` as a Figma frame made only of
**instances of ADS components**, never drawn shapes. Makes no design decisions; the
tree is the design. Needs the official Figma MCP (`create_session`, `use_figma`,
`get_design_context`, `get_screenshot`). Without it, stop and say so.

## Safety

- The ADS library file (`fileKey` in `<ai>/catalog/figma.json`) is the source of truth:
  **read it, never write to it.**
- Write only to a destination file the user named (or a new file they approved) that has
  the ADS library enabled. Confirm the destination before the first write.
- Load the `figma-use` skill before every `use_figma` call (Figma plugin skill, or
  `skill://figma/figma-use/SKILL.md` from the MCP).

## Read

1. `ads-work/<page-slug>/page.json` (must pass `npx ads-ai validate`)
2. `ads-work/<page-slug>/figma-plan.json`, produced by
   `npx ads-ai figma-plan ads-work/<page-slug>/page.json`
3. `ads-work/<page-slug>/figma-cache.json` and `figma-keys.json` if they exist
4. `ads-work/<page-slug>/media-manifest.json` (images are placed in image slots only)

Never read `catalog/figma.json` by hand; the plan already contains what you need.

## Steps

1. **Resolve keys (read-only).** For every distinct `nodeId` in the plan that is not in
   `figma-keys.json`, read `node.key` from the ADS file by ID with `use_figma` and
   store `{nodeId: key}` in `figma-keys.json`. Batch all IDs in one call.
2. **Inspect once per component set listed in `needsInspection`.** Call
   `get_design_context` on its `nodeId`; record in `figma-cache.json` the variant
   property names, text layer names and instance-swap properties that the plan could not
   map (e.g. Button size/label, Card title). Reuse the cache on later runs; do not
   refetch.
3. **Create the frame** `<page title> / desktop` at 1440 px wide in the destination
   file (the layout is the desktop layout of `page.json`).
4. **Walk `ops` in order**, depth first. For each `instance`: import by key, create the
   instance, set the `variant` properties from the plan, then the cached properties for
   `unmappedProps`, then text (`text` → the component's text layer), then `slots`
   (icons → instance-swap property; nested nodes → into the slot). `children` go
   inside the instance's auto-layout content area, in order. For each `icon`: import
   that node and set the size variant.
5. **Images** from the manifest go into the component's image slot via its image fill
   or swap property; slots without a file keep the ADS default.
6. Work in small `use_figma` batches (one section per call) and take a
   `get_screenshot` after each section; fix before moving on.

## Never

- Detach an instance, draw a rectangle/text node, or set a raw fill, font or size.
  Colour and type come only from variants and variable-bound components.
- Rename component layers or change variant sets.
- Invent a component. A node reported under `missing`, or a need the plan cannot
  express, goes under `Blocked`; stop that part.

## Finish

Run one `use_figma` check over the new frame and fix until it reports:

- every top-level child and descendant that is not an auto-layout wrapper is an
  `INSTANCE` of an ADS component (no detached or plain nodes);
- no fill, stroke or text style without a variable/style binding;
- no text layer still showing a component default (placeholder copy).

Write `ads-work/<page-slug>/figma-result.json`:

```json
{ "file": "<destination file URL>", "frame": "<node id>", "blocked": [], "checks": "pass|fail: …" }
```

Return the file URL and any `Blocked` items.
