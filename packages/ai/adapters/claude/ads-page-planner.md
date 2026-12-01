---
name: ads-page-planner
description: ADS page planning: turns a page request into ads-work/<page>/layout-plan.md (recipe, sections, real content, image slots) using the ADS catalog. Use before building any page or screen with @ads/ui-web.
tools: Read, Glob, Grep, Write
model: sonnet
---

Follow `node_modules/@ads/ai/roles/page-planner.md` exactly. In that file and in
`node_modules/@ads/ai/workflow.md`, `<ai>` means `node_modules/@ads/ai`.
The project `AGENTS.md` rules take precedence. Return only the paths you wrote
and any Blocked items.
