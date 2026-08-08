import type { Garment } from '@textiledb/core';
import { gradeSizes } from '@textiledb/core';
import { renderFlatPair } from '@textiledb/flats';
import { renderTechPack } from '@textiledb/render';
import type { IncomingMessage, ServerResponse } from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer as createViteServer } from 'vite';
import react from '@vitejs/plugin-react';
import { loadGarmentsFromEntry, resolveProjectEntry } from './loadProject.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export interface StartStudioOptions {
  cwd?: string;
  entry?: string;
  port?: number;
  open?: boolean;
}

export interface StudioPayload {
  garments: Array<{
    garment: Garment;
    graded: ReturnType<typeof gradeSizes>;
    flats: { front: string; back: string };
  }>;
}

async function readBody(req: IncomingMessage): Promise<string> {
  const chunks: Buffer[] = [];
  for await (const chunk of req) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
  }
  return Buffer.concat(chunks).toString('utf8');
}

function sendJson(res: ServerResponse, status: number, data: unknown) {
  const body = JSON.stringify(data);
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json');
  res.end(body);
}

export async function startStudio(
  options: StartStudioOptions = {},
): Promise<{ port: number; url: string; close: () => Promise<void> }> {
  const cwd = options.cwd ?? process.cwd();
  const entry = resolveProjectEntry(cwd, options.entry);
  const port = options.port ?? 3333;

  let garments = await loadGarmentsFromEntry(entry);

  const buildPayload = (): StudioPayload => ({
    garments: garments.map((garment) => ({
      garment,
      graded: gradeSizes(garment),
      flats: renderFlatPair(garment),
    })),
  });

  const uiRoot = path.join(__dirname, '../ui');

  const vite = await createViteServer({
    root: uiRoot,
    configFile: false,
    appType: 'spa',
    resolve: {
      alias: {
        '@textiledb/core': path.resolve(__dirname, '../../core/src/index.ts'),
        '@textiledb/flats': path.resolve(__dirname, '../../flats/src/index.ts'),
      },
    },
    plugins: [
      react(),
      {
        name: 'textiledb-api',
        configureServer(server) {
          server.middlewares.use(async (req, res, next) => {
            const url = req.url ?? '/';
            try {
              if (url.startsWith('/api/garments') && req.method === 'GET') {
                return sendJson(res, 200, buildPayload());
              }
              if (url.startsWith('/api/reload') && req.method === 'POST') {
                garments = await loadGarmentsFromEntry(entry);
                return sendJson(res, 200, buildPayload());
              }
              if (url.startsWith('/api/render') && req.method === 'POST') {
                const body = JSON.parse(await readBody(req)) as {
                  id?: string;
                  all?: boolean;
                };
                const targets = body.all
                  ? garments
                  : garments.filter((g) => g.id === body.id);
                if (targets.length === 0) {
                  return sendJson(res, 404, { error: 'Garment not found' });
                }
                const results = [];
                for (const g of targets) {
                  results.push(
                    await renderTechPack(g, {
                      out: path.join(cwd, 'out', `${g.id}.pdf`),
                    }),
                  );
                }
                return sendJson(res, 200, { results });
              }
            } catch (error) {
              const message =
                error instanceof Error ? error.message : String(error);
              return sendJson(res, 500, { error: message });
            }
            next();
          });
        },
      },
    ],
    server: {
      port,
      strictPort: true,
      open: options.open !== false,
    },
  });

  await vite.listen();
  const urls = vite.resolvedUrls;
  const url = urls?.local[0] ?? `http://localhost:${port}`;

  console.log(`TextileDB Studio → ${url}`);
  console.log(`Entry: ${entry}`);
  console.log(`Garments: ${garments.map((g) => g.id).join(', ')}`);

  return {
    port,
    url,
    close: async () => {
      await vite.close();
    },
  };
}

const isDirect =
  process.argv[1] &&
  path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isDirect) {
  startStudio({ cwd: process.cwd() }).catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
