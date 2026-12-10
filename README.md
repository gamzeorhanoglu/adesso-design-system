# adesso Design System (ADS)

Production code counterpart of the ADS Figma library.

## Before you start

ADS uses the company-licensed Klavika font. Authorized Adesso users must
[download it from the internal SharePoint folder](https://o365adessogroup.sharepoint.com/:f:/s/UXUI926/IgDyCycCjkODR5HOZH2LIqVIAXpvSKOF911RPjqycjhDDHE?e=i93c6b)
and install it locally, then restart the browser, dev server, and design tools.
Font files are not distributed here. Without Klavika, ADS falls back to
`Open Sans`, `Helvetica Neue`, Arial, then system sans-serif, which can change
text wrapping, so do visual QA with Klavika installed.

Product teams using Claude Code, Gemini CLI, or Codex should follow the private
[ADS Implementation Guideline](https://github.com/gamzeorhanoglu/ads-implementation-guideline).

## Packages

- `@ads/tokens`: ADS tokens and CSS custom properties.
- `@ads/css`: component styles built on ADS tokens.
- `@ads/icons`: 280 React icons in six Figma sizes (`xs` 16, `sm` 20, `md` 24, `lg` 32, `xl` 40, `2xl` 48 px). Set `fluid` to let the chosen variant shrink within a narrower container while keeping its square SVG proportions.
- `@ads/ui-web`: accessible React components mapped to Figma components.

Component APIs model runtime behavior rather than Figma-only states.

## Component coverage

The ADS Figma file has 341 component sets, 38 standalone components, and 2,263
variants or standalone items. All icons and `Flag` are implemented, as are most
other component sets; 14 component sets remain to build.

- Coverage and phased order: `docs/component-coverage.md`
- Inventory with Figma node IDs: `docs/figma-component-inventory.json`

## Figma synchronization

| Source | Build | Check | Output |
| --- | --- | --- | --- |
| Variables (898 tokens, Light/Dark) | `npm run tokens:build` | `npm run tokens:check` | `packages/tokens/src/generated/` |
| Icons (280 sets, 1,680 variants) | `npm run icons:build` | `npm run icons:check` | `packages/icons/src/generated/` |

Raw exports live in `packages/tokens/src/figma.tokens.json` and
`packages/icons/src/figma/`. Generated files must not be edited manually.
Theme selector: `[data-ads-theme="light|dark"]`.

## Code Connect

Parserless templates in `code-connect/*.figma.ts` map published Figma
components to `@ads/ui-web` and `@ads/icons`; configuration is in
`figma.config.json`. Run `npm run code-connect:build` after changing the icon
manifest. To publish, set `FIGMA_ACCESS_TOKEN` and run
`npm run code-connect:publish`. Input contract gaps:
`code-connect/INPUT-GAPS.md`.

## Local development

```sh
npm install
npm run check
npm run dev
```

The repository is not ready for public npm publishing until font and icon
licensing, package ownership, and the remaining component inventory are
confirmed.
