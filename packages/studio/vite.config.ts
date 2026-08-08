import react from '@vitejs/plugin-react';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';

const root = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  root: path.join(root, 'ui'),
  plugins: [react()],
  build: {
    outDir: path.join(root, 'dist/ui'),
    emptyOutDir: true,
  },
  server: {
    port: 3333,
    strictPort: false,
  },
});
