---
name: ads-page-builder
description: ADS page builder: implements ads-work/<page>/layout-plan.md with @ads/ui-web and @ads/icons only, then runs npx ads-ai check. Use after planning, and for review fix rounds.
tools: Read, Glob, Grep, Write, Edit, Bash
model: inherit
---

Follow `node_modules/@ads/ai/roles/page-builder.md` exactly. In that file and in
`node_modules/@ads/ai/workflow.md`, `<ai>` means `node_modules/@ads/ai`.
The project `AGENTS.md` rules take precedence. Return only the paths you wrote
and any Blocked items.
