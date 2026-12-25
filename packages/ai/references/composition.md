# Composition rules

How to turn ADS components into a designed page instead of a vertical list of
components. Values refer to props in `<ai>/catalog/layout.md`.

## Page skeleton

- Marketing/content pages: `TopNavigation` → `Section`s → `Footer`.
- Application pages: use the [dashboard shell](recipes/dashboard.md). Place the
  full-height `Sidebar` flush against the flexible main column. Start that column
  with a full-width `PageHeader` from Web App Navigation aligned to the top of
  the Sidebar. Apply
  `Section` spacing and `Container` width limits only below the header.
- Responsive switches use `useBreakpoint()` (catalog → Hooks), never CSS:
  - `mobile` (< 768): replace the Sidebar with `TopNavigation device="mobile"`
    above the main column. Pass `device` to every component and
    `Container` that has a `device` prop.
  - `tablet` (768–1199): keep the `Sidebar` with `defaultOpen={isDesktop}` so it
    starts collapsed.
  - `desktop` (≥ 1200): full layout.
- Every `Section` holds one `Container`; pick `size` by page type:
  `narrow` forms, settings and reading · `default` marketing and detail pages ·
  `wide` dashboards and tables · `full` only for edge-to-edge media (`Carousel`).
- Known ADS limits (record under `Blocked` when a request depends on them):
  - `Carousel` has fixed frames (desktop 1440×720, mobile 393×720).
  - Web applications only: use `CardKpi` for performance metrics at every breakpoint.
    Single (361 px) shows one metric without a divider. Place independent cards
    directly in the grid without a shared background. Use Multiple (1200 px)
    for three related metrics with dividers. Add more only if readable.
    Split crowded groups into balanced rows (e.g. 3 + 2). Check the available
    content width after navigation and gutters. Record a sizing gap under
    `Blocked` if the required layout cannot fit.
  - Websites only: use `CardStats` for static figures and milestones. Explain
    the number with a label. Set each card to Fill Container and use equal
    columns with consistent gaps.
  - `Table` does not reflow; on mobile show at most 2–3 columns (drop secondary
    columns with `isMobile`). For cell selection, status color mapping, and
    header/row alignment, read `references/table-composition.md` before building
    any table. Preserve essential fields and report any omitted columns.
  - For tag emphasis, badge usage, and dense status rows, read
    `references/tag-usage.md` before choosing Soft or Solid.
  - No hero, image or empty-state primitive beyond `TableEmpty`.

## Rhythm

- Alternate `Section surface` between neighbours (`base` → `surface` → `base`);
  use `raised` for a highlighted band and `inset` for secondary or utility bands.
  Never two adjacent sections with the same surface unless they are one topic.
- `Section spacing`: `xl` hero/first band, `lg` primary bands, `md` default,
  `sm` dense utility bands (filters, toolbars).
- Inside a section: `Stack gap="lg"` between header block and content,
  `gap="md"` between groups, `gap="sm"` inside a group, `gap="xs"` label/value pairs.

## Toolbars and filter rows

Controls in one row must look like one family:

- Same row = same height and one centre line: `Stack direction="horizontal" align="center"`.
  Fields (`SearchInput`, `Dropdown`, `Input`) are 48 px; do not mix them with `Chip size="large"`
  (48 px, large type) unless the chips are the primary control. Quick filters use
  `Chip size="medium"`.
- Hide field labels in a toolbar (`Dropdown showLabel={false}` keeps its accessible name
  `"<label>: <value>"`); a label above one field breaks the row's centre line.
- `SearchInput` needs a `placeholder` (it has none by default and shows only an icon).
- Wrap a `ChipGroup` in its own `Stack direction="horizontal" align="center"`: ADS sets
  `align-self: flex-start` on it, so the parent cannot centre it.
- Primary controls first (search), then narrowing controls (dropdowns), quick filters last
  and visually lightest.
- Verify with the layout audit; do not trust the code.

## Section header block

`Stack gap="sm"`: optional eyebrow `Text variant="label-md-standard"`, title
`Text variant="heading-lg|xl" as="h2"`, lead `Text variant="body-lg-regular"`.
Put the section action on the same row with
`Stack direction="horizontal" justify="between" align="end" wrap`.

## Grids

- Equal cards: `Grid columns={3|4}`; KPI rows `columns={4}`; feature lists `columns={3}`.
- Main + side: `Grid ratio="8-4"` (content left, summary/actions right); `"4-8"`
  for filters + results; `"9-3"`/`"3-9"` for long content with a narrow rail.
- Custom spans: `Grid columns={12}` with `GridItem span`; spans in a row sum to 12.
- Grids collapse automatically (see catalog); do not add mobile-only variants
  except for components with a `device` prop, which you set for mobile layouts.

## Hierarchy

- One `h1` (`heading-2xl` or `heading-xl`); section titles `h2`; card or group titles `h3`.
- At most three text sizes per section.
- One primary `Button` per view; pair it with at most one secondary/outline.
- Lead with the most important information: KPIs before tables, summary before detail.

## Density

- Marketing: generous (`Section spacing="lg|xl"`, `Grid gap="lg"`).
- Application: compact (`spacing="md|sm"`, `gap="md"`), but never `sm` everywhere.

## Component defaults

Many components ship demo text as defaults (Lorem ipsum, "Button", "John Doe",
"45%"). Set every visible text prop, or hide it with its `show*` prop;
`ads-ai check` reports the ones it knows (`catalog/placeholder-defaults.json`).
Props follow the data: set each `CardKpi` metric's `trend` to `increase`,
`decrease`, or `none` and its `change` text accordingly; never render both
directions for one metric. Use `showMore={false}` without a menu action.

## Anti-patterns ("flat page" smells)

- Components stacked full width one after another with no `Section`/`Container`.
- Every section on the same surface and spacing.
- Cards without a section title; tables without a header block and actions.
- Default component text (Lorem ipsum, "Button", "Value") left in place.
- Grids with a single item, or `columns` larger than the number of items.
- More than one primary action, or none.

## Review rubric

Score each 0–2; any 0 is a finding.

1. Structure — sections, containers and grids follow the plan; landmarks named.
2. Hierarchy — one h1, ordered headings, clear primary action.
3. Rhythm — surfaces alternate, spacing matches the band's role.
4. Responsiveness — no overflow or cramped grids at 375/900/1440.
5. Content — realistic, consistent, no default text; images fit their slot.
6. ADS compliance — `ads-ai check` clean; no visual workaround outside ADS.
