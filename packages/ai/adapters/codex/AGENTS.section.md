## ADS page composition

Pages and screens are composed only from `@ads/ui-web`, `@ads/icons` and `@ads/css`.
When asked to build or redesign a page, follow `node_modules/@ads/ai/workflow.md`
(`<ai>` = `node_modules/@ads/ai`): plan with `roles/page-planner.md`, build with
`roles/page-builder.md`; add `roles/art-director.md` (before planning), `roles/media-curator.md`,
`roles/page-reviewer.md` and `roles/ux-reviewer.md` only in `full` mode. Read the generated catalog (`<ai>/catalog/*.md`), never ADS
source. Before finishing, `npx ads-ai check <changed paths>` must pass.
For a Figma output follow `roles/figma-builder.md` (needs the Figma MCP); for HTML run
`npx ads-ai render`.
