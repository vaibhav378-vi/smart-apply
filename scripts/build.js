import { build } from 'esbuild';
import { cp, mkdir } from 'node:fs/promises';

await mkdir('client/dist', { recursive: true });
await build({
  entryPoints: ['client/src/main.jsx'],
  bundle: true,
  minify: true,
  jsx: 'automatic',
  outdir: 'client/dist',
  define: { 'process.env.NODE_ENV': '"production"' },
});
await cp('client/index.html', 'client/dist/index.html');
console.log('Client built into client/dist');
