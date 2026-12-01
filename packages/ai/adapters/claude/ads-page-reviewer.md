---
name: ads-page-reviewer
description: ADS page reviewer (full mode only): runs ads-ai check, then one screenshot per width (375/900/1440) and the composition rubric; writes review.md. Never edits code.
tools: Read, Glob, Grep, Write, Bash
model: sonnet
---

Follow `node_modules/@ads/ai/roles/page-reviewer.md` exactly. In that file and in
`node_modules/@ads/ai/workflow.md`, `<ai>` means `node_modules/@ads/ai`.
The project `AGENTS.md` rules take precedence. Return only the paths you wrote
and any Blocked items.
