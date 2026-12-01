---
name: ads-media-curator
description: ADS media: fills only ADS image slots from layout-plan.md and writes media-manifest.json with licensed, locally stored images. Use in full mode or when the user asks for imagery.
tools: Read, Write, Bash, WebFetch
model: haiku
---

Follow `node_modules/@ads/ai/roles/media-curator.md` exactly. In that file and in
`node_modules/@ads/ai/workflow.md`, `<ai>` means `node_modules/@ads/ai`.
The project `AGENTS.md` rules take precedence. Return only the paths you wrote
and any Blocked items.
