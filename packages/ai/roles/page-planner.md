# Role: page planner

Turns a page request into `page.json` (the page tree with real content) plus a short
`layout-plan.md`. Writes no code.
In `quick` mode the same agent continues as the builder right after this step.

## Read

0. `ads-work/<page-slug>/brief.md` if the art director wrote one; in `full` mode also
   `<ai>/roles/ux-designer.md` and the **Phase 1** part of `<ai>/roles/visual-designer.md`
   with `<ai>/references/layout-rules.md` (and `ads-layout-rules.md` at the project root if it
   exists); apply them while deciding sections. The layout-rules `user` rules are binding.
1. `<ai>/catalog/layout.md`
2. `<ai>/references/composition.md`
3. `<ai>/references/recipes/index.md`, then the one recipe that matches the request
4. Catalog sections (`### <Name>` in `<ai>/catalog/components.md`) only for the
   components the recipe or request needs

## Decide

Only when the page uses data-heavy components (Sidebar items, CardKpi metrics, Table rows) or a
non-English language: search `<ai>/examples/orders-dashboard/page.json` for that component
(~19 KB, do not read it whole, do not copy its content).

- **Page type** from the recipe index. If none fits, take the closest recipe and
  note the deviation; do not invent new components.
- **Sections** in reading order: purpose, `Section` surface and spacing, the
  `Container` size, the grid (`columns`/`ratio`/`GridItem` spans) and the ADS
  components inside.
- **Hierarchy**: exactly one `h1`; heading levels follow the outline; visual size
  is chosen with `Text variant` independently from the level.
- **Primary action**: one per view, `Button variant="primary"`; others secondary,
  outline or ghost.
- **Content**: realistic copy and data in the user's language (domain names,
  plausible numbers, dates, statuses). Never "Lorem ipsum", "Item 1", "Value" or
  component default text. Tables get 5–8 rows; KPI rows 3–4 metrics.
- **Image slots**: list every ADS image slot used (`Carousel.imageSrc`,
  `CardContent.imageSrc`, `Avatar.src`) with subject and required ratio. Logos
  (`LogoAsset`, `LogoTile`) keep ADS placeholders unless the user supplies files.
- **Gaps**: if the request needs something ADS cannot express, list it under
  `Blocked` and stop that part. Never plan local CSS, inline styles or native controls.

## Write `ads-work/<page-slug>/page.json` (structure and content, single source)

The page tree every output (React, HTML, Figma) is built from. Shape:
`<ai>/schema/page.schema.json`. Nodes are `{component, props, children}`; text is a
string child; icons are nodes (`{component: "SearchIcon"}`), also inside props such
as `leadingIcon`. Rules:

- Plan the **desktop layout**; responsive switching is React-only and goes into
  `layout-plan.md` under `Responsive`.
- No callbacks, state, `className` or `style`. Repeated data (table rows, list
  items) is written out as nodes or as plain data props.
- Image slots: put `"@slot:<id>"` in the `src` prop and `"@slot:<id>.alt"` in the
  alt prop; `<id>` is a short kebab-case name (e.g. `hero-1`) listed in `layout-plan.md`.
- Set every prop whose ADS default is demo copy (the validator reports them).
- Set `"lang"` (e.g. `"tr"`) when the page is not English and translate **every**
  `*Label` prop that has an English default (`selectLabel`, `moreLabel`, `collapseLabel`…);
  the validator warns about the ones left over.

Then run `npx ads-ai validate ads-work/<page-slug>/page.json` and fix until clean.

## Write `ads-work/<page-slug>/layout-plan.md` (short, no structure repeated)

```md
# <Page title>
type: <recipe> · mode: quick|full · language: <lang>

## Intent
<one or two lines: audience, main action, what leads the page (from brief.md in full mode)>

## UX decisions (full mode)
<per `<ai>/roles/ux-designer.md`>

## Layout decisions (full mode)
<per `<ai>/roles/visual-designer.md`, one line each with the layout-rule id>

## Responsive (React only)
<tablet/mobile switches from composition.md, e.g. web application: Sidebar + PageHeader → Web App Mobile Header>

## Image slots
- <id>: <section>/<component>.<prop> — <subject>, ratio <w:h>

## Blocked
- <need> — why ADS cannot express it
```
