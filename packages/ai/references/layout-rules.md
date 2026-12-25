# Layout rules

Placement, grouping and hierarchy rules for ADS pages. The visual designer applies them at
plan time and checks them after the build. ADS fixes colour, type, spacing and variants; these
rules decide **where things go**, never what they look like.

Each rule: what, why, source. `user` rules come from a design decision and always win over
`default` rules. Never invent a `user` rule.

## Rules from design decisions (`user`)

- **H-1 Filter toolbar.** Quick filters (`ChipGroup`) sit on the **left**; `SearchInput` and
  narrowing `Dropdown`s sit on the **right**, search before dropdowns.
  Why: quick filters are the most used and scanned first; search and refinements are tools.
- **H-2 One family per row.** Controls in one row share one centre line (`align="center"`).
  Fields (`SearchInput`, `Dropdown`, `Input`) are 48 px; quick-filter `Chip`s are `size="medium"`;
  toolbar fields hide their label (`showLabel={false}`) and carry a `placeholder`.
  Why: unequal heights and a label above one field break the row.

## Defaults (`default`; replace by a `user` rule when told otherwise)

- **H-3 Page header (desktop only in web applications).** Left: breadcrumb → `h1` → one-line context. Right: actions, one primary.
- **H-4 Proximity.** Related controls sit close (`gap="sm"`), groups further apart (`md`/`lg`).
  Never give unrelated groups the same gap as related items.
- **H-5 Reading order.** Summary (what needs attention) → filters → data. Top-left is read first:
  put the most used control there.
- **H-6 One focal point per section.** One element carries visual weight (heading or primary
  action); everything else is visibly secondary (`outline`, `ghost`, lighter text variants).
- **H-7 Shared edges.** Header, summary, toolbar and table share the container's left and right
  edge. No block floats narrower or wider than its neighbours without a reason.
- **H-8 Tables.** Primary identifier first, status near the end, row actions last; at most five
  columns on desktop, three below it; short cell copy (cells do not truncate).
- **H-9 Balance.** A row with a group on the left and a group on the right keeps the heavier
  group on the left; avoid a single control stranded on one side.

## Adding a rule

When the user corrects a placement, grouping or hierarchy decision:

1. Restate it as one rule (what, why) and confirm it with the user.
2. In a product project, append it to `ads-layout-rules.md` at the project root (read together
   with this file; project rules override). In the ADS repository, add it here with the next id
   and `user`.
3. Re-run the visual designer's plan check on pages that already exist only when asked.
