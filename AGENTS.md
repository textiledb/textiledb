# AGENTS.md

Guidance for coding agents working in this repository or generating TextileDB garments.

## Source of truth

Garments are typed data validated by `defineGarment()` in `@textiledb/core`. Prefer editing `src/Root.ts` (or equivalent) over inventing parallel formats.

## Minimal valid garment

Every garment needs:

- `id` — kebab-case
- `category` — `woven-shirt` | `woven-pant`
- `silhouette` — category-specific enum
- `fabric.fiber` + `fabric.weightGsm`
- `construction` — category-specific knobs
- `measurements` — base-size cm values
- `gradeRule` — `mens-woven-standard` | `womens-woven-standard`
- `sizeRange` — non-empty list of sizes
- `colorways` — at least one
- `bom` — at least one line item

Use `safeDefineGarment()` when you need field-level validation errors instead of thrown exceptions.

## Register for discovery

Studio and CLI discover garments from the project entry (`src/Root.ts`):

```ts
registerGarment(defineGarment({ ... }));
export { getRegisteredGarments };
export const garments = getRegisteredGarments();
```

## Workflows

1. **Edit + preview** — change `Root.ts`, run `textiledb studio`, click Reload entry.
2. **Export** — `textiledb render <id>` or `textiledb render --all --colorways`.
3. **Batch variants** — keep construction/measurements stable; vary `colorways` (or clone garments with new ids).

## Do not invent

- New categories beyond `woven-shirt` / `woven-pant` without implementing flats
- Freeform measurement keys (grading only knows the typed fields)
- Side-channel “prompt” files as the source of truth — write valid garment objects instead

## Repo commands

```bash
pnpm install
pnpm build
cd templates/hello-garment && pnpm studio
cd templates/hello-garment && pnpm render
```
