<p align="center">
  <strong>textiledb</strong>
</p>

<p align="center">
  Design garments with code.
</p>

<p align="center">
  Clothing design tools for the agent era.
</p>

<p align="center">
  <a href="https://textiledb.com">Website</a>
  ·
  <a href="https://app.textiledb.com">Studio</a>
  ·
  <a href="https://github.com/textiledb/textiledb/issues">Issues</a>
</p>

---

TextileDB turns garment design into something you can describe, version, automate, and ship — from a typed garment definition to factory-ready tech packs.

**Design specs are the source of truth.** Switch your workflow at any point: agent, interactive studio, or code.

## Garment Creation

- **Design clothes agentically**: Turn a brief into technical flats, graded specs, and tech packs with your coding agent.
- **Design clothes interactively**: Refine cut, fabric, construction, and fit in the local studio.
- **Design clothes programmatically**: Define garments as data — connect catalogs, size runs, and production systems with code.

## Garment Automation

- **Design systems**: Build a reusable library of silhouettes, fabrics, trims, and construction rules for your brand.
- **Batch production files**: Generate tech packs and size runs across a full line.
- **Applications**: Ship a simple design tool or a full apparel studio on top of TextileDB.

## Get started

Requires Node.js 20+ and [pnpm](https://pnpm.io).

```console
git clone https://github.com/textiledb/textiledb.git
cd textiledb
pnpm install
pnpm build
cd templates/hello-garment
pnpm studio
```

Render tech packs:

```console
pnpm render                 # one PDF per garment → ./out
pnpm render:colorways       # one PDF per colorway (batch demo)
```

Scaffold a new project from the monorepo:

```console
pnpm exec textiledb create my-line
cd my-line
pnpm install
pnpm studio
```

## Pipeline

1. **Define** — Fabric, cut, color, construction, and base-size measurements in `src/Root.ts`
2. **Preview** — `textiledb studio` shows flats, graded specs, and BOM
3. **Grade** — Size tables expand from the base size via a grade rule
4. **Export** — `textiledb render` writes a factory-ready tech pack PDF

## Define a garment

```ts
import { defineGarment, registerGarment, getRegisteredGarments } from '@textiledb/core';

registerGarment(
  defineGarment({
    id: 'relaxed-linen-shirt',
    category: 'woven-shirt',
    silhouette: 'relaxed',
    fabric: { fiber: 'linen', weightGsm: 180 },
    construction: { collar: 'camp', placket: 'french', cuff: 'none', hem: 'straight' },
    measurements: { chest: 112, length: 72, shoulder: 48, sleeve: 24 },
    gradeRule: 'mens-woven-standard',
    sizeRange: ['XS', 'S', 'M', 'L', 'XL'],
    colorways: [{ name: 'Natural', pantone: '11-0602 TPX' }],
    bom: [{ part: 'shell', material: 'Linen', consumption: '2.1 yd' }],
  }),
);

export { getRegisteredGarments };
export const garments = getRegisteredGarments();
```

## Packages

| Package | Purpose |
| --- | --- |
| `@textiledb/core` | Schema, `defineGarment`, `registerGarment`, `gradeSizes` |
| `@textiledb/flats` | Parametric SVG technical flats (woven shirt + pant) |
| `@textiledb/render` | Tech pack PDF export |
| `@textiledb/studio` | Local Vite preview UI |
| `@textiledb/cli` | `create` / `studio` / `render` commands |

## CLI

```console
textiledb create [name]          # scaffold a project
textiledb studio                 # local preview
textiledb render <id>            # PDF for one garment
textiledb render --all           # PDF for every garment
textiledb render --all --colorways
```

## What you get

| Output | Purpose |
| --- | --- |
| Technical flats | Front/back production sketches driven by construction knobs |
| Graded specs | Measurement tables across sizes with tolerances |
| BOM & construction | Fabrics, trims, and notes |
| Tech pack PDF | Factory-ready package (summary, flats, specs, BOM) |

## Why open source

Apparel still runs on fragmented tools, tribal knowledge, and slow sample cycles. TextileDB makes garment intent portable — something agents can generate, humans can edit, and factories can execute.

Clothing design should be a first-class programming problem.

## Status

MVP covers the define → preview → tech pack loop for **woven shirts** and **woven pants**. APIs may change as the project grows. The hosted product at [app.textiledb.com](https://app.textiledb.com) is separate from this open-source framework.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md). Agent-oriented schema notes live in [AGENTS.md](AGENTS.md).

## License

Apache License 2.0 — see [LICENSE](LICENSE).
