// The live demo (GitHub Pages): the app plus demo.html, a stand-in for Home Assistant with simulated
// devices. The demo page becomes the site's index.html and the app moves to app.html.
//   pnpm build:demo   ->  dist-demo/
//
// 复用 vite.config.js 的别名（three 指向仓库里那一份），别在这里另写一份。
import { defineConfig } from 'vite';
import { renameSync } from 'node:fs';
import { resolve } from 'node:path';
import base from './vite.config.js';

const out = resolve(__dirname, 'dist-demo');

export default defineConfig({
  ...base,
  base: './', // works at https://<user>.github.io/<repo>/ and anywhere else
  build: {
    ...base.build,
    outDir: out,
    rollupOptions: { input: { app: resolve(__dirname, 'index.html'), demo: resolve(__dirname, 'demo.html') } },
  },
  plugins: [{
    name: 'house3d-demo-pages',
    closeBundle() {
      renameSync(resolve(out, 'index.html'), resolve(out, 'app.html'));
      renameSync(resolve(out, 'demo.html'), resolve(out, 'index.html'));
    },
  }],
});
