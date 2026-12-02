import { defineConfig } from 'vite';
import { resolve } from 'node:path';
import { VIDEOS } from './src/content/index.mjs';
const pages = { main: 'index.html', play: 'play/index.html', stats: 'stats/index.html', notfound: '404.html' };
for (const v of VIDEOS) pages[v.id] = `${v.path.slice(1)}index.html`;
export default defineConfig({
  build: { rollupOptions: { input: Object.fromEntries(Object.entries(pages).map(([k, p]) => [k, resolve(__dirname, p)])) }, assetsInlineLimit: 0 },
});
