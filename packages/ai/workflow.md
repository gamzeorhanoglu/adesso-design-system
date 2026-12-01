# ADS page composition workflow

Tool-neutral. Works in Claude Code, Codex, Gemini CLI or any agent that can read
files and run shell commands. Roles are run in sequence in one session by default;
tools with subagents may run a role as a subagent, the contract stays the same.

`<ai>` below means this package's directory: `node_modules/@ads/ai` in a
consuming project, `packages/ai` inside the ADS repository.

## Start: ask once

Before any work on a new page, ask the user **one short question** that settles the two
choices below. Skip every part they already stated in the request ("full", "prototype",
"in Figma", "as HTML", "React"). If both are stated, do not ask; just start.

> Two quick questions so I build the right thing:
> 1. **Depth** — `quick` (prototype, one pass, scripted checks) or `full` (a page that
>    will be shown: art direction, UX decisions, media, visual and UX review)?
> 2. **Output** — React code (default), static HTML, or a Figma frame?

Offer a recommendation based on the wording (a deliverable, a customer or a launch
suggests `full`). Wait for the answer; do not start planning first. Continuing work on an
existing `ads-work/<page>/` keeps its earlier answers. Record them as the first line of
`layout-plan.md` (`mode: … · output: …`).

## Modes

| Mode | When | Roles | Review |
|---|---|---|---|
| `quick` (default) | prototypes, tests, a single screen | planner and builder in one pass | `ads-ai check` only |
| `full` | a real page or flow that will be shown | art director → planner (with UX decisions) → media → builder → reviewer → UX reviewer | one visual review and one UX review, at most 2 fix rounds |

`full` costs noticeably more (extra roles and two reviews); recommend it only for a
real deliverable, and `quick` otherwise.

## Output modes

`page.json` is built into one of three outputs, chosen in the start question (or from
the request wording; React when unspecified and the user declines to choose).

| Output | Built by | Command / role |
|---|---|---|
| `react` (default) | page builder | `roles/page-builder.md` |
| `html` | script | `npx ads-ai render ads-work/<page>/page.json` |
| `figma` | Figma builder | `npx ads-ai figma-plan …` then `roles/figma-builder.md` |

Planning, media and the UX review are identical for all three. In `figma` mode the
reviewer takes its three screenshots with the Figma MCP `get_screenshot` of the frame
(375/900/1440 do not apply: review the desktop frame), and fix rounds go to the Figma
builder.

## Hand-off files

All work for one page lives in `ads-work/<page-slug>/`. Each role reads only the
files listed for it, never the conversation history of the previous role.

| File | Written by | Read by |
|---|---|---|
| `page.json` | planner | media, builder, reviewer, renderers |
| `layout-plan.md` | planner | media, builder, reviewer |
| `brief.md` | art director | planner, ux reviewer |
| `media-manifest.json` | media | builder, reviewer |
| `review.md` | reviewer | builder (fix round), ux reviewer |
| `shots/*.png` | reviewer | ux reviewer |
| `review-ux.md` | ux reviewer | builder (fix round) |
| `figma-plan.json` | `ads-ai figma-plan` | figma builder |
| `figma-keys.json`, `figma-cache.json` | figma builder | figma builder (reuse) |
| `figma-result.json` | figma builder | reviewer |

`page.json` is the machine-readable page tree (shape: `<ai>/schema/page.schema.json`;
nodes are `{component, props, children}`, no callbacks or styling). Validate it with
`npx ads-ai validate ads-work/<page-slug>/page.json` before building. Do not read
`<ai>/catalog/components.json`; it exists for the validator, the `.md` catalog is for agents.
`npx ads-ai render ads-work/<page-slug>/page.json` writes `html/index.html` + `html/ads.css`
(the HTML mode: static, real ADS components and CSS).

## Roles

- `<ai>/roles/art-director.md` — full mode: intent, lead, density, rhythm (`brief.md`).
- `<ai>/roles/page-planner.md` — page type, `page.json` (structure and real content);
  applies `<ai>/roles/ux-designer.md` (pattern choices, states) while planning.
- `<ai>/roles/media-curator.md` — images for ADS image slots only.
- `<ai>/roles/page-builder.md` — code from `@ads/ui-web` only.
- `<ai>/roles/figma-builder.md` — figma mode: page.json → frame of ADS instances.
- `<ai>/roles/page-reviewer.md` — scripted checks first, then one visual review.
- `<ai>/roles/ux-reviewer.md` — full mode: heuristic judgement, evidence-marked findings.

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
