# hello-garment

Sample TextileDB project — one woven shirt and one woven pant defined as code.

## Commands

```bash
pnpm install
pnpm studio          # preview flats + graded specs
pnpm render          # write tech pack PDFs to ./out
pnpm render:colorways  # one PDF per colorway (batch demo)
```

## The batch aha

Same garment, multiple colorways:

```bash
pnpm exec textiledb render relaxed-linen-shirt --colorways
```

This writes:

- `out/relaxed-linen-shirt-natural.pdf`
- `out/relaxed-linen-shirt-indigo.pdf`
- `out/relaxed-linen-shirt-olive.pdf`

## Edit the source of truth

Open [`src/Root.ts`](src/Root.ts), change measurements, construction, or colorways, then reload the studio or re-render.
