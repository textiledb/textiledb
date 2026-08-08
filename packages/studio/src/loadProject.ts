import type { Garment } from '@textiledb/core';
import * as esbuild from 'esbuild';
import { existsSync } from 'node:fs';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

export async function loadGarmentsFromEntry(
  entry: string,
): Promise<Garment[]> {
  const absEntry = path.resolve(entry);
  const outDir = await mkdtemp(path.join(tmpdir(), 'textiledb-'));
  const outfile = path.join(outDir, 'bundle.mjs');

  try {
    await esbuild.build({
      entryPoints: [absEntry],
      bundle: true,
      platform: 'node',
      format: 'esm',
      outfile,
      logLevel: 'silent',
      banner: {
        js: 'import { createRequire as __tdb_createRequire } from "module"; const require = __tdb_createRequire(import.meta.url);',
      },
    });

    const mod = await import(`${pathToFileURL(outfile).href}?t=${Date.now()}`);

    if (typeof mod.default === 'function') {
      await mod.default();
    }

    if (typeof mod.getRegisteredGarments === 'function') {
      const fromRegistry = mod.getRegisteredGarments() as Garment[];
      if (fromRegistry.length > 0) return fromRegistry;
    }

    const exported = mod.garments ?? mod.default;
    if (Array.isArray(exported)) {
      const list = exported.filter(isGarmentLike) as Garment[];
      if (list.length > 0) return list;
    }

    const values = Object.values(mod).filter(isGarmentLike) as Garment[];
    if (values.length > 0) return values;

    throw new Error(
      `No garments found in ${absEntry}. Export \`garments\` or call registerGarment() and re-export getRegisteredGarments.`,
    );
  } finally {
    await rm(outDir, { recursive: true, force: true }).catch(() => undefined);
  }
}

function isGarmentLike(value: unknown): boolean {
  return (
    typeof value === 'object' &&
    value !== null &&
    'id' in value &&
    'category' in value &&
    'measurements' in value &&
    'fabric' in value
  );
}

export function resolveProjectEntry(cwd: string, entry?: string): string {
  if (entry) return path.resolve(cwd, entry);
  const candidates = [
    'src/Root.ts',
    'src/Root.tsx',
    'src/root.ts',
    'Root.ts',
    'index.ts',
  ];
  for (const candidate of candidates) {
    const full = path.join(cwd, candidate);
    if (existsSync(full)) return full;
  }
  throw new Error(
    `Could not find project entry in ${cwd}. Expected src/Root.ts`,
  );
}
