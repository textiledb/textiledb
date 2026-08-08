#!/usr/bin/env node
import type { Garment } from '@textiledb/core';
import {
  renderTechPack,
  renderTechPackAllColorways,
} from '@textiledb/render';
import { startStudio } from '@textiledb/studio';
import { Command } from 'commander';
import path from 'node:path';
import { createProject } from './create.js';
import { loadGarmentsFromEntry, resolveProjectEntry } from './load.js';

const program = new Command();

program
  .name('textiledb')
  .description('Design garments with code — preview flats and render tech packs')
  .version('0.1.0');

program
  .command('create')
  .argument('[name]', 'project name', 'hello-garment')
  .option('-d, --dir <dir>', 'target directory')
  .description('Scaffold a new TextileDB garment project')
  .action(async (name: string, opts: { dir?: string }) => {
    const dest = await createProject(name, opts.dir);
    console.log(`Created project at ${dest}`);
    console.log('');
    console.log('Next steps:');
    console.log(`  cd ${path.relative(process.cwd(), dest) || '.'}`);
    console.log('  pnpm install');
    console.log('  pnpm studio');
  });

program
  .command('studio')
  .description('Open the local preview studio')
  .option('-c, --cwd <dir>', 'project directory', process.cwd())
  .option('-e, --entry <file>', 'entry file (default: src/Root.ts)')
  .option('-p, --port <port>', 'port', '3333')
  .option('--no-open', 'do not open the browser')
  .action(
    async (opts: {
      cwd: string;
      entry?: string;
      port: string;
      open?: boolean;
    }) => {
      await startStudio({
        cwd: path.resolve(opts.cwd),
        entry: opts.entry,
        port: Number(opts.port),
        open: opts.open,
      });
    },
  );

program
  .command('render')
  .argument('[id]', 'garment id (omit with --all)')
  .description('Render tech pack PDF(s)')
  .option('-c, --cwd <dir>', 'project directory', process.cwd())
  .option('-e, --entry <file>', 'entry file (default: src/Root.ts)')
  .option('-o, --out <dir>', 'output directory', 'out')
  .option('--all', 'render all garments')
  .option('--colorways', 'render one PDF per colorway')
  .action(
    async (
      id: string | undefined,
      opts: {
        cwd: string;
        entry?: string;
        out: string;
        all?: boolean;
        colorways?: boolean;
      },
    ) => {
      const cwd = path.resolve(opts.cwd);
      const entry = resolveProjectEntry(cwd, opts.entry);
      const garments: Garment[] = await loadGarmentsFromEntry(entry);
      const outDir = path.resolve(cwd, opts.out);

      const targets = opts.all
        ? garments
        : garments.filter((g: Garment) => g.id === id);

      if (!opts.all && !id) {
        program.error('Provide a garment id or pass --all');
      }
      if (targets.length === 0) {
        program.error(
          `No matching garments. Available: ${garments.map((g: Garment) => g.id).join(', ')}`,
        );
      }

      for (const garment of targets) {
        if (opts.colorways) {
          const results = await renderTechPackAllColorways(garment, outDir);
          for (const result of results) {
            console.log(`Wrote ${result.out}`);
          }
        } else {
          const result = await renderTechPack(garment, {
            out: path.join(outDir, `${garment.id}.pdf`),
          });
          console.log(`Wrote ${result.out}`);
        }
      }
    },
  );

program.parseAsync(process.argv).catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
