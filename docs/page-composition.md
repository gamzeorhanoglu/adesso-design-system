# ADS Page Composition and Art Direction

Canonical page-composition guidance for AI tools and designers working with ADS.
Consumer prompts live in the ADS implementation guideline repository and link here.

Read this whenever you create or redesign a page, landing
page, marketing page, or multi-section screen. ADS gives you components and
tokens; this guide tells you how to compose them into a page that looks designed,
not merely compliant. A page that uses only ADS parts but is flat, monochrome,
and image-free is a failed result, not a safe one.

Nothing here changes ADS foundations. Every color, font, spacing, radius, and
elevation still comes from published ADS semantic tokens and typography styles.

## 1. Use published ADS components first

ADS already ships most page building blocks in `@ads/ui-web`. Inspect the package
exports before building anything, and use these instead of local markup. Verified
against the ADS repository (`packages/ui-web/src/components`); re-check exports
when the ADS version changes.

| Need | ADS component |
| --- | --- |
| Full-width page band with vertical rhythm | `Section` (`surface`: `base`, `surface`, `raised`, `inset`; `spacing`: `sm`-`xl`) |
| Content width | `Container` (`size`: `narrow`, `default`, `wide`, `full`; `device`) |
| Layout | `Grid`, `GridItem`, `Stack` |
| Carousel / hero slider | `Carousel` (+ `CarouselControl`, `CarouselDot`): image, title, subtitle, optional button, `count`, controlled `selectedIndex` |
| Image + text + action card | `CardContent` (`showImage`, `showText`, `showButton`) |
| News / blog card | `CardNewsBlog` |
| Static figures and milestones on websites only | `CardStats` (Fill Container, equal widths and consistent gaps) |
| Performance metrics in web applications only | `CardKpi` (Single for one metric, Multiple for three related metrics) |
| Partner / client logos | `PartnerLogoGrid` + `LogoTile` |
| Outbound link card | `CardExternalLink` |
| FAQ | `Accordion` |
| Labels and filters | `Tag`, `Chip`, `ChipGroup` |
| Navigation | Choose one family by product type; see [Navigation families](#navigation-families) |

### Navigation families

Choose the family by product type, not by screen width, and never mix families.
The names match the Figma components.

| Product | Desktop (≥ 1200 px) | Tablet and mobile (< 1200 px) |
| --- | --- | --- |
| **Website** (public, marketing) | `Navigation / Website / Header / Desktop` + `Navigation / Website / Footer / Desktop`; expanded groups use `Navigation / Website / Desktop Menu` | `Navigation / Website / Header / Mobile` + `Navigation / Website / Mobile Menu` (Main, Detail) + `Navigation / Website / Footer / Mobile` |
| **Web App** (dashboard, admin, portal) | `Navigation / Web App / Sidebar` **and** `Navigation / Web App / Page Header`; both are required | `Navigation / Web App / Mobile Header` with a Mobile Drawer; omit Sidebar and Page Header |
| **Mobile App** (native) | Not applicable | `Navigation / Mobile App / Top App Bar`; main screens also use `Navigation / Mobile App / Bottom Navigation Bar` |

- React: Website uses `TopNavigation`, `NavigationItem`, `NavigationGroup` and
  `Footer`; Web App uses `Sidebar` and `PageHeader`.
- **ADS gaps:** Web App Mobile Header (`5768:1022`), Top App Bar (`5640:2574`) and
  Bottom Navigation Bar (`5641:4124`) have no React component. The Mobile Drawer
  has no Figma component either. Report the gap and request approval; do not
  substitute `TopNavigation` or a local lookalike.

Rules:

- **A page without `Carousel`, `CardContent`, `CardStats`, or `PartnerLogoGrid`
  when the brief or the recipe below calls for them is a failed page.** Do not
  hand-write lookalike markup for something in this table.
- ADS components take images through props (`imageSrc`, `imageAlt`); pass
  project images in. Do not rely on the bundled default sample images.
- `Carousel` renders one slide at a time. The product owns the slide data and
  the `selectedIndex` state. Put slide state, autoplay-with-pause, and keyboard
  handling in a focused hook (for example `useCarouselSlides`); the hook holds
  no visual decisions.
- **Hero:** ADS has no dedicated Hero. Use `Carousel` as the hero when the brief
  has slides; otherwise compose a product-named `HomeHero` from `Section`,
  `Container`, `Grid`, `Text`, `ButtonGroup`, and an image slot.
- **Brand-toned band:** `Section.surface` offers only neutral surfaces. For a
  brand or inverse band, wrap content in a product-named component that uses the
  published semantic accent tokens (for example
  `--ads-color-background-accent-strong` with the matching
  `--ads-color-color-text-*-inverse` text tokens; confirm exact names in
  `packages/tokens/src/generated/figma.css`). Never use a raw hex value. Also
  file a short ADS gap note that `Section` lacks an accent surface.
- Name local compositions after the product or domain (`HomeHero`,
  `ServicesSection`), never generically (`Card`, `Slider`).

Report an **ADS gap** only when a pattern needs a new foundation or a new state
or variant of an existing ADS component (the ADS gap reporting guide), and keep
building the rest of the page. Never omit a requested section silently; if you
simplify or omit something, say so in the plan and in the final report.

## 2. Page recipe

Unless the brief says otherwise, a landing or marketing page must include:

1. **Navigation** from ADS.
2. **Hero** with a headline, one supporting sentence, a primary and a secondary
   action, and a **visual** (image, illustration, or media composition). Plain
   text on a white background is not a hero.
3. **At least one proof element** such as stats, logos, a testimonial, or case
   studies.
4. **At least one media-rich section**: `Carousel`, a `CardContent` grid, or a
   split section with an image.
5. **Services/features section** where each item has an ADS icon or image, not
   only a title and a sentence.
6. **Closing CTA band** with a strong surface and a single clear action.
7. **Footer** from ADS.

If the brief mentions a carousel, gallery, or slider, building it is required.

## ADS gradient fill styles

ADS Figma Color Styles `gradient-1/vertical`, `gradient-1/horizontal`,
`gradient-1/diagonal`, and `gradient-2` through `gradient-5` are mapped in
`packages/tokens/src/figma.gradients.json`. The generated CSS exposes
`--ads-gradient-gradient-1-vertical`, `--ads-gradient-gradient-1-horizontal`,
`--ads-gradient-gradient-1-diagonal`, and `--ads-gradient-gradient-2` through
`--ads-gradient-gradient-5`. Use them as `background-image: var(--ads-gradient-…);`
on a product composition such as a hero or closing CTA band. Check text contrast
across the entire fill. `gradient-2` starts from the theme-aware ADS inverse
accent variable. Do not override the fill of a published Button or Card variant
or present these as `Section.surface` options; that component still exposes
neutral surfaces only. In Figma, bind the corresponding published fill style.

## 3. Section rhythm

- Alternate surface tones so that no two adjacent sections share the same
  background. `Section` offers `base`, `surface`, `raised`, and `inset`; add a
  brand or inverse band with the semantic accent tokens (section 1). Use a
  deliberate sequence, for example: base, surface, base, brand band, base,
  inverse footer.
- Use **at least one** full-bleed brand or inverse section per page. It carries
  the main emphasis and usually holds the CTA.
- Vary layout from section to section: full-width, 2-column split (text and
  media), 3-up grid, carousel. Three consecutive identical card grids is a
  failure.
- Give sections generous vertical padding using ADS spacing tokens, and a
  consistent max content width. Dense, cramped stacking reads as unfinished.
- Heading size follows hierarchy (see the shared ADS rules): one clear page title,
  section headings clearly smaller, card titles smaller still. Contrast between
  levels creates the hierarchy; do not flatten it.

## 4. Imagery policy

Imagery is a required part of the design, not a decoration to skip. The default
source is Unsplash (unsplash.com), chosen and downloaded by the user.

- The agent does not download from Unsplash on its own. Instead it produces an
  **image shopping list** in the page plan: one row per image slot with slot
  name, target filename (for example `hero-home.jpg`), aspect ratio, minimum
  width, subject and mood, and 2-3 Unsplash search keywords. The user downloads
  the files into `public/images/` (or the project's asset folder) using those
  names.
- Until a file exists, render the slot with a clearly marked placeholder: a
  neutral semantic surface token, correct aspect ratio, descriptive `alt`, and a
  visible `TODO: replace image` note in code and report. Never leave a slot
  empty or drop the section.
- The Unsplash licence allows commercial use without attribution, but check the
  current licence on unsplash.com/license. It does not cover recognisable people
  without a model release, trademarks, logos, or branded products, and it does
  not allow reselling unaltered images. Prefer images without identifiable
  faces or brands, such as workspaces, architecture, devices, and abstract
  scenes.
- Record every image in `public/images/CREDITS.md` (filename, title, author,
  source URL, licence), even when attribution is not required. Add an
  attribution line to the site only if the source's licence asks for it.
- Other allowed sources, in order: assets the user or repo provides, assets from
  the Figma file, Pexels or Pixabay (same workflow and `CREDITS.md`), then
  generated assets if an image tool is available.
- Never hotlink external image URLs in committed code, and never use emoji as
  imagery.
- Choose a consistent visual style across the page (all photos or all
  illustrations, similar colour temperature; prefer images whose palette works
  with the ADS brand colours).
- Use consistent aspect ratios per pattern (hero 16:9 or 4:3, cards 3:2, avatars
  1:1), explicit width/height, lazy-loading below the fold, and meaningful `alt`
  text (empty `alt` only for purely decorative images). Optimise file size.
- Text on images must keep WCAG AA contrast; do not put essential text inside an
  image.
- Icons come only from the ADS icon package and never replace photography.

## 5. Motion and interaction

- Interactive patterns need all states: hover, focus-visible, active, disabled.
- Carousels: use ADS `Carousel` with its `CarouselControl`/`CarouselDot`; add
  keyboard support and autoplay (off by default, pausable) through the hook, and
  respect `prefers-reduced-motion`. Verify accessible names on the controls.
- Do not add decorative animation that has no ADS motion guidance. If an ADS
  motion token exists, use it.

## 6. Responsive behavior

- Provide desktop, tablet, and mobile layouts. Splits collapse to a single column
  with the image first or second, per the brief. Grids reduce columns. Carousels
  show one slide on mobile with swipe.
- Use each published ADS component's device variant at its intended breakpoint
  (see the shared ADS rules).

## 7. Plan before building

Before writing code, show a concise page plan that lists, per section: purpose,
layout, surface tone, ADS components and icons, imagery source, and any
interaction. Mark each item `ADS component`, `product composition`, or `ADS gap`.
Wait for approval where the shared ADS rules require it.

## 8. Self-review before handoff

Open the running page and check it visually at desktop and mobile widths. Fail
the page and fix it if any of these is true:

- [ ] Fewer than three distinct surface tones are visible, or two adjacent
      sections look identical.
- [ ] No full-bleed brand or inverse section.
- [ ] The hero has no visual.
- [ ] A requested carousel, gallery, or media section is missing or replaced by
      text.
- [ ] Three or more consecutive sections use the same layout.
- [ ] Cards contain only text, with no icon or image.
- [ ] A section is simplified or omitted without being listed in the report.
- [ ] A non-ADS color, font, spacing value, or icon was introduced.

Report the result of this checklist together with the ADS compliance audit. A page
passes only when both the audit and this checklist pass.
