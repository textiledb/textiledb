# Contributing to TextileDB

Thanks for helping build clothing design tools for the agent era.

## Setup

```bash
pnpm install
pnpm build
```

## Workspace layout

- `packages/core` — garment schema and grading
- `packages/flats` — parametric SVG flats
- `packages/render` — tech pack PDF
- `packages/studio` — local preview server + UI
- `packages/cli` — `textiledb` CLI
- `templates/hello-garment` — sample project

## Development loop

```bash
pnpm --filter @textiledb/core dev   # optional watch build
cd templates/hello-garment
pnpm studio
```

After changing package source, rebuild the affected package (or `pnpm build`) before rendering PDFs from the CLI.

## Pull requests

1. Keep the MVP scope tight: define → preview → tech pack.
2. Prefer small, reviewable PRs.
3. Update docs when you change public APIs.
4. Add or adjust the `hello-garment` samples when introducing a new silhouette or construction knob.

## Code style

- TypeScript strict mode
- ESM (`"type": "module"`)
- Validate user-facing garment input with Zod in `@textiledb/core`
