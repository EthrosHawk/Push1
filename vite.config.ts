import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import type { Plugin } from 'vite';
import { defineConfig } from 'vite';

/**
 * Injects the complete list of built relative assets (`./assets/*`, icons, manifest)
 * into `dist/sw.js` after every production build and writes `dist/.nojekyll` so
 * GitHub Pages serves all static files cleanly without Jekyll interference.
 */
function pwaPrecacheManifestPlugin(): Plugin {
  let outDir = 'dist';
  return {
    name: 'pwa-precache-manifest',
    apply: 'build',
    configResolved(config) {
      outDir = config.build.outDir || 'dist';
    },
    closeBundle() {
      const distRoot = path.resolve(__dirname, outDir);

      // Ensure GitHub Pages skips Jekyll processing
      fs.writeFileSync(path.join(distRoot, '.nojekyll'), '', 'utf-8');

      const swPath = path.join(distRoot, 'sw.js');
      if (!fs.existsSync(swPath)) return;

      const relativeAssets: string[] = ['./', './index.html', './manifest.json'];
      const walk = (dir: string) => {
        for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
          const full = path.join(dir, entry.name);
          if (entry.isDirectory()) {
            const relDir = path.relative(distRoot, full).replace(/\\/g, '/');
            if (relDir === 'assets/aistudio') continue;
            walk(full);
          } else {
            const rel = './' + path.relative(distRoot, full).replace(/\\/g, '/');
            if (
              rel === './sw.js' ||
              rel === './index.html' ||
              rel === './manifest.json' ||
              rel === './.nojekyll' ||
              rel.endsWith('.map')
            ) {
              continue;
            }
            relativeAssets.push(rel);
          }
        }
      };

      walk(distRoot);

      const buildVersion = `push-pwa-v2-${Date.now().toString(36)}`;
      let swSource = fs.readFileSync(swPath, 'utf-8');
      swSource = swSource.replace(
        /const CACHE_NAME = ['"][^'"]+['"];/,
        `const CACHE_NAME = '${buildVersion}';`
      );
      swSource = swSource.replace(
        /const CORE_ASSETS = \[[\s\S]*?\];/,
        `const CORE_ASSETS = ${JSON.stringify(relativeAssets, null, 2)};`
      );
      fs.writeFileSync(swPath, swSource, 'utf-8');
    },
  };
}

export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss(), pwaPrecacheManifestPlugin()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, '.'),
    },
  },
  server: {
    // HMR is disabled in AI Studio via DISABLE_HMR env var.
    // Do not modify—file watching is disabled to prevent flickering during agent edits.
    hmr: process.env.DISABLE_HMR !== 'true',
    // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
    watch: process.env.DISABLE_HMR === 'true' ? null : {},
  },
});
