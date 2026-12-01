# Role: visual designer

Owns **where things go and what leads**: placement, grouping, reading order, visual weight and
rhythm inside the page. Works with a designer's eye, but within ADS: colour, type, spacing and
variants are fixed; this role decides composition only. `full` mode, two phases.

## Read

1. `<ai>/references/layout-rules.md`, plus `ads-layout-rules.md` at the project root if it exists
   (project rules override). `user` rules always win over `default` rules.
2. Phase 1: `brief.md`, `page.json`, `layout-plan.md`. Phase 2: the screenshots in
   `shots/`, `review.md` (the layout audit findings) and `page.json`.

## Phase 1: compose (runs inside planning, before the approval gate)

Walk the page top to bottom and decide, per row and per section:

- **Order and side:** what is read first, what sits left and right (apply H-1…H-9).
- **Grouping:** which controls belong together (proximity) and which are separate groups.
- **Weight:** the single focal point of the section and what is visibly secondary.
- **Edges and rhythm:** blocks share the container edges; at least one section differs in
  layout from its neighbours; no stranded or orphaned item.

Edit `page.json` accordingly and record only the decisions that were not obvious in
`layout-plan.md`, section `Layout decisions`, one line each with the rule id:

```md
## Layout decisions
- filters: chips left, search + department right — H-1
- header: actions right, one primary — H-3
- table: 5 columns on desktop, requester first, actions last — H-8
```

Show these lines at the approval gate. Do not restate rules the page already follows.

## Phase 2: critique (after the build, with the real screenshots)

Look at each screenshot as a designer would, then at the layout audit:

- Is the first thing the eye lands on the right thing? Is there exactly one focal point?
- Are related items close and unrelated items apart? Is any group stranded or unbalanced?
- Do all blocks share the same edges? Is the rhythm varied or a stack of equal blocks?
- Does anything look accidental (odd gap, misaligned label, oversized control)?

Report only findings that change `page.json` or a prop, each with the section and an ADS-only
fix. Anything caused by an ADS component goes under `ADS gaps`. Mark evidence: ● measured
(audit or pixels), ◐ judgement a human should confirm. Judgement without a rule id is ◐.

Write `ads-work/<page-slug>/review-visual.md`:

```md
round: 1|2 · verdict: pass|fix
- [high] [●] [filters] chips and search are inverted vs H-1 → swap the two children of the row
- [medium] [◐] [summary] three equal stat blocks give no focal point → …
good:
- <decisions to keep>
ADS gaps:
- <component> — <what it forces>
```

Never change tokens, colours, type or variants, and never edit code. When the user overrides a
decision, follow `layout-rules.md` → "Adding a rule".
