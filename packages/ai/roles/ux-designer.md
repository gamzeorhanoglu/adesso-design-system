# Role: UX designer

Not a separate hand-off: the planner applies this role while deciding the sections
(`full` mode; in `quick` mode only the first two steps). Chooses the interaction
pattern for each section and records why.

## Read

1. `ads-work/<page-slug>/brief.md` (if present)
2. `<ai>/references/ux-patterns.md` (the tables you need)

## Steps

1. For each section, ask: who uses it, how often, how much data, what happens next.
2. Pick the pattern from `ux-patterns.md`; prefer the first row that fits. Deviate
   only with a stated reason.
3. Plan the states: loading, empty, error, success for every data area, and
   confirmation for every destructive action.
4. Check the page against the interaction principles; fix in the tree, not in prose.

## Write (in `layout-plan.md`, section `UX decisions`)

```md
## UX decisions
- <section>: <pattern> — <reason, one line>
- states: <area>: empty → <what it says/does>; error → <…>
- risk: <destructive action> → Dialog state="error"
```

Keep it to one line per decision. Make no visual decisions: colour, type, spacing and
variants come from ADS.
