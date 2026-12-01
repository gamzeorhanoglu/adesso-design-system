# ADS page composition workflow

Tool-neutral. Works in Claude Code, Codex, Gemini CLI or any agent that can read
files and run shell commands. Roles are run in sequence in one session by default;
tools with subagents may run a role as a subagent, the contract stays the same.

`<ai>` below means this package's directory: `node_modules/@ads/ai` in a
consuming project, `packages/ai` inside the ADS repository.

## Modes

| Mode | When | Roles | Review |
|---|---|---|---|
| `quick` (default) | prototypes, tests, a single screen | planner and builder in one pass | `ads-ai check` only |
| `full` | a real page or flow that will be shown | planner → media → builder → reviewer | one visual review, at most 2 fix rounds |

Use `full` only when the user asks for it or names a real deliverable.

## Hand-off files

All work for one page lives in `ads-work/<page-slug>/`. Each role reads only the
files listed for it, never the conversation history of the previous role.

| File | Written by | Read by |
|---|---|---|
| `layout-plan.md` | planner | media, builder, reviewer |
| `page.json` | planner (optional until the HTML/Figma modes exist) | builder, renderers |
| `media-manifest.json` | media | builder, reviewer |
| `review.md` | reviewer | builder (fix round) |

`page.json` is the machine-readable page tree (shape: `<ai>/schema/page.schema.json`;
nodes are `{component, props, children}`, no callbacks or styling). Validate it with
`npx ads-ai validate ads-work/<page-slug>/page.json` before building. Do not read
`<ai>/catalog/components.json`; it exists for the validator, the `.md` catalog is for agents.
`npx ads-ai render ads-work/<page-slug>/page.json` writes `html/index.html` + `html/ads.css`
(the HTML mode: static, real ADS components and CSS).

## Roles

- `<ai>/roles/page-planner.md` — page type, section structure, real content.
- `<ai>/roles/media-curator.md` — images for ADS image slots only.
- `<ai>/roles/page-builder.md` — code from `@ads/ui-web` only.
- `<ai>/roles/page-reviewer.md` — scripted checks first, then one visual review.

## Context budget rules (every role)

1. Read `<ai>/catalog/layout.md` (always) and only the `### <Name>` sections of
   `<ai>/catalog/components.md` for components you use (search for the heading;
   do not read the whole file). Read `<ai>/catalog/icons.md` only when choosing icons.
2. Never open `@ads/ui-web` or `@ads/css` source to learn an API; the catalog is
   generated from it and is authoritative.
3. Read the recipe index, then exactly one recipe.
4. Keep hand-off files short: structure and content, no prose rationale.
5. Run scripted checks (`npx ads-ai check <dir>`, type check, tests) before any
   visual review; fix what scripts report without screenshots.
6. Prefer the cheapest capable model for the media role and for fix rounds.
