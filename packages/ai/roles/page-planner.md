# Role: page planner

Turns a page request into a layout plan with real content. Writes no code.
In `quick` mode the same agent continues as the builder right after this step.

## Read

1. `<ai>/catalog/layout.md`
2. `<ai>/references/composition.md`
3. `<ai>/references/recipes/index.md`, then the one recipe that matches the request
4. Catalog sections (`### <Name>` in `<ai>/catalog/components.md`) only for the
   components the recipe or request needs

## Decide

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

## Write `ads-work/<page-slug>/layout-plan.md`

```md
# <Page title>
type: <recipe> · mode: quick|full · language: <lang>

## Sections
1. <name> — Section surface=<…> spacing=<…> as=<…> aria-label="<…>"
   Container size=<…>
   Grid ratio=8-4 | columns=<n> | Stack direction=<…> justify=<…>
   - <Component> { prop: value, … }
   - Text variant=heading-lg as=h2: "<copy>"
2. …

## Image slots
- <section>/<component>.<prop>: <subject>, ratio <w:h>, alt "<text>"

## Data
<tables / lists as compact JSON or Markdown tables>

## Blocked
- <need> — why ADS cannot express it
```
