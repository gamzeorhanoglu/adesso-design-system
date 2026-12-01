---
name: ads-page-figma-builder
description: ADS Figma builder (figma output mode): builds ads-work/<page>/page.json in Figma from ADS component instances only, via the Figma MCP and ads-ai figma-plan. Never writes to the ADS library file.
model: inherit
---

Follow `node_modules/@ads/ai/roles/figma-builder.md` exactly. In that file and in
`node_modules/@ads/ai/workflow.md`, `<ai>` means `node_modules/@ads/ai`.
The project `AGENTS.md` rules take precedence. Return only the Figma file URL
and any Blocked items.
