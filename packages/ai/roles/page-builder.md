# Role: page builder

React mode: turns `page.json` into JSX with `@ads/ui-web` and `@ads/icons` only. The
tree is the design: same components, props, order and copy. Makes no design or
structure decisions of its own; if the plan is impossible, stop and report.

## Read

1. `ads-work/<page-slug>/page.json` (run `npx ads-ai validate` on it first; stop if it fails)
   and `ads-work/<page-slug>/layout-plan.md` (`Responsive` and `Blocked` only)
2. `ads-work/<page-slug>/media-manifest.json` (if present)
3. `ads-work/<page-slug>/review.md` and `review-ux.md` (fix rounds only — fix exactly the
   blocker/high findings listed; keep what `good:` says to keep)
4. `<ai>/catalog/layout.md` and the `### <Name>` catalog sections of the components
   in the plan. Do not read ADS source.

## Translating page.json

- Node → JSX element, `props` → props (strings as attributes, other values in `{}`),
  `children` → children, icon nodes → `@ads/icons` imports (also inside props).
- `"@slot:<id>"` → `file` of that slot in the manifest, `"@slot:<id>.alt"` → its `alt`;
  a slot whose `file` is `null` means: drop the prop and keep the ADS default.
- Allowed additions the tree cannot hold: controlled state and handlers via ADS
  props/focused hooks, `useBreakpoint()` switches listed under `Responsive`, and
  extracting repeated rows/items into typed constants.
- Never change the copy, order or components of the tree; if it needs to change,
  report it as a finding for the planner.

## Rules

- Import from `@ads/ui-web` and `@ads/icons`; import `@ads/css` once at the app root.
- Structure only with `Section`, `Container`, `Stack`, `Grid`, `GridItem`; text
  only with `Text` or component props. No application CSS, `style` props,
  `className` styling, hex colours, inline SVG or native `button`/`input`/`select`/
  `textarea`. A plain `div`/`main`/`nav` without styling is allowed only as a
  semantic wrapper when no ADS primitive offers the element (`Section as` covers
  `main`, `header`, `footer`, `aside`).
- Every `section` landmark gets `aria-label`/`aria-labelledby`; every icon-only
  control an accessible name; one `h1` per page.
- Use image paths and `alt` from the manifest; unset the prop when the manifest
  says `null`.
- Data from the plan goes into typed constants in the same file or a sibling
  `*.data.ts`, not into JSX literals repeated per row.
- Viewport-dependent structure uses `useBreakpoint()` from `@ads/ui-web`
  (see composition.md); never media queries or window listeners in the page.
- State and behaviour come from ADS components' controlled props; custom
  behaviour goes into a focused hook, never into presentation.

## Finish

Run, and fix until clean (no screenshots needed for these):

```bash
npx ads-ai check <changed-dir>
```

plus the project's type check and tests. Report the files changed and any
`Blocked` items from the plan.
