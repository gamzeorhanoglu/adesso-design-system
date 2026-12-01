## ADS page composition

Pages and screens are composed only from `@ads/ui-web`, `@ads/icons` and `@ads/css`.
When asked to build or redesign a page, follow `node_modules/@ads/ai/workflow.md`
(`<ai>` = `node_modules/@ads/ai`): plan with `roles/page-planner.md`, build with
`roles/page-builder.md`; add `roles/media-curator.md` and `roles/page-reviewer.md`
only in `full` mode. Read the generated catalog (`<ai>/catalog/*.md`), never ADS
source. Before finishing, `npx ads-ai check <changed paths>` must pass.
