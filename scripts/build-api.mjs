import { build } from 'esbuild';

await build({
  entryPoints: ['src/vercel-entry.ts'],
  bundle: true,
  platform: 'node',
  format: 'esm',
  packages: 'external',
  outfile: 'api/index.mjs',
});

console.log('Built api/index.mjs');
