import { renderToFile } from '@react-pdf/renderer';
import { gradeSizes, type Garment } from '@textiledb/core';
import { mkdir } from 'node:fs/promises';
import path from 'node:path';
import { createElement } from 'react';
import { TechPackDocument } from './TechPackDocument.js';

export interface RenderTechPackOptions {
  /** Output file path (`.pdf`). Defaults to `./out/<id>.pdf`. */
  out?: string;
  /** Override colorway name embedded in filename when batching. */
  colorway?: string;
}

export interface RenderTechPackResult {
  out: string;
  garmentId: string;
}

/**
 * Render a factory-ready tech pack PDF for a garment.
 */
export async function renderTechPack(
  garment: Garment,
  options: RenderTechPackOptions = {},
): Promise<RenderTechPackResult> {
  const graded = gradeSizes(garment);
  let docGarment: Garment = garment;

  if (options.colorway) {
    const matched = garment.colorways.filter((c) => c.name === options.colorway);
    if (matched.length === 0) {
      throw new Error(
        `Colorway "${options.colorway}" not found on garment "${garment.id}"`,
      );
    }
    docGarment = { ...garment, colorways: matched };
  }

  const suffix = options.colorway
    ? `-${options.colorway.toLowerCase().replace(/\s+/g, '-')}`
    : '';
  const out =
    options.out ??
    path.join(process.cwd(), 'out', `${garment.id}${suffix}.pdf`);

  await mkdir(path.dirname(out), { recursive: true });

  const element = createElement(TechPackDocument, {
    garment: docGarment,
    graded,
  });

  await renderToFile(element as Parameters<typeof renderToFile>[0], out);

  return {
    out,
    garmentId: garment.id,
  };
}

/**
 * Render one PDF per colorway (the batch aha demo).
 */
export async function renderTechPackAllColorways(
  garment: Garment,
  outDir = path.join(process.cwd(), 'out'),
): Promise<RenderTechPackResult[]> {
  const results: RenderTechPackResult[] = [];
  for (const colorway of garment.colorways) {
    const slug = colorway.name.toLowerCase().replace(/\s+/g, '-');
    results.push(
      await renderTechPack(garment, {
        colorway: colorway.name,
        out: path.join(outDir, `${garment.id}-${slug}.pdf`),
      }),
    );
  }
  return results;
}
