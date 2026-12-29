import { defineConfig } from 'vite';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const S = dirname(fileURLToPath(import.meta.url));
export default defineConfig({
  root: S, base: '/build/', publicDir: join(S, 'public'),
  build: { outDir: join(S, '../build'), emptyOutDir: true, target: 'es2022', assetsInlineLimit: 0, modulePreload: { polyfill: false },
    rollupOptions: { input: join(S, 'src/main.js'), output: { entryFileNames: 'app-[hash].js', chunkFileNames: '[name]-[hash].js', assetFileNames: '[name]-[hash][extname]' } } },
});
