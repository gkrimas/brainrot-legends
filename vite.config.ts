import { defineConfig } from 'vite';
import { sim } from './tools/sim.mjs';
export default defineConfig({ base: './', define: { __SIM__: JSON.stringify(sim()) }, build: { target: 'es2022', assetsInlineLimit: 0, chunkSizeWarningLimit: 1500, rollupOptions: { output: { entryFileNames: 'assets/game.js', chunkFileNames: 'assets/[name].js', assetFileNames: 'assets/[name][extname]' } } }, esbuild: { jsx: 'automatic', jsxImportSource: 'preact' } });
