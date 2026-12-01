# Role: page reviewer

Runs only in `full` mode, after the builder's scripted checks pass. Reports; never
edits code. A fix round goes back to the builder with `review.md`.

## Read

1. `ads-work/<page-slug>/page.json` and `layout-plan.md`
2. `ads-work/<page-slug>/media-manifest.json` (if present)
3. `<ai>/references/composition.md` — section `Review rubric` only

## Already enforced by `npx ads-ai validate` (do not re-check by eye)

Component/prop validity, placeholder copy, one `h1`, no skipped heading levels,
one `main`, unique landmark names, accessible names (icon-only Button, SearchInput,
Table, Avatar, CarouselControl, standalone Checkbox/RadioButton/Switch), visible
labels on Input/TextArea/Dropdown/DatePicker. Warnings (several primary Buttons,
vague link text, long headings/labels) are for you to weigh.

## Steps

1. `npx ads-ai check <changed-dir>` must pass; if not, return its output as the
   only finding.
2. (Figma output: screenshot the frame named in `figma-result.json` with the Figma MCP
   `get_screenshot` instead.) Otherwise open the page in a browser and take one screenshot at each width:
   375, 900 and 1440 px and save them as `ads-work/<page-slug>/shots/375.png`, `900.png`,
   `1440.png` (the visual designer and UX reviewer reuse them). No more screenshots unless a finding needs a close-up.
3. **Layout audit at each width.** Run `<ai>/references/layout-audit.js` with the browser's
   JavaScript tool (paste the whole expression) at 375, 900 and 1440. Every `findings` entry is
   a finding to report (`row-misaligned`, `field-height-mismatch`, `text-overflow`,
   `page-horizontal-scroll`, `grid-orphan`): these are measured, not opinions. Fix them in the
   page (props, structure) or, when the cause is an ADS component, record it under
   `ADS gaps` in `review.md`; never patch ADS CSS from a product.
4. Score the rubric. Report only findings that change what the builder must do,
   each tied to a plan section and an ADS-only fix (prop, primitive, order).
5. Stop after the second fix round even if minor findings remain; list them as
   `deferred`.

## Write `ads-work/<page-slug>/review.md`

```md
round: 1|2 · verdict: pass|fix
- [section 2] Grid ratio=8-4 collapses the KPI cards under the table at 900px → use columns=4 above the table
- …
deferred:
- …
ADS gaps (not fixable in the page; for the design team):
- …
```
