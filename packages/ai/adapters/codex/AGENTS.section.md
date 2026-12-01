## ADS page composition

Pages and screens are composed only from `@ads/ui-web`, `@ads/icons` and `@ads/css`.
When asked to build or redesign a page, follow `node_modules/@ads/ai/workflow.md`
(`<ai>` = `node_modules/@ads/ai`): new pages run `full` (ask the output once, plan with
`roles/art-director.md` and `roles/page-planner.md`, show `npx ads-ai outline` and wait for
approval, then build, then `roles/page-reviewer.md`, `roles/visual-designer.md` and `roles/ux-reviewer.md`). Updates to an
existing page go by request type: design changes run `full` on the affected sections, content or
behaviour edits run `quick` (edit, validate, check; no reviewers). Read the generated catalog (`<ai>/catalog/*.md`), never ADS
source. Before finishing, `npx ads-ai check <changed paths>` must pass.
For a Figma output follow `roles/figma-builder.md` (needs the Figma MCP); for HTML run
`npx ads-ai render`.
