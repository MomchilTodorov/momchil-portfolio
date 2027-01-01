import {randomUUID} from 'node:crypto';
import {mkdir, rm} from 'node:fs/promises';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import {build} from 'esbuild';
import {root} from './runtime.mjs';

export async function runUiChecks(options) {
  const directory = path.join(root, '.local');
  await mkdir(directory, {recursive: true});
  const bundle = path.join(directory, `ui-checks-${randomUUID()}.mjs`);
  try {
    await build({
      entryPoints: [path.join(root, 'scripts/ui-checks.jsx')],
      outfile: bundle,
      bundle: true,
      platform: 'node',
      format: 'esm',
      packages: 'external',
      jsx: 'automatic',
      define: {'import.meta.env.VITE_WP_API_BASE': JSON.stringify('/api/')},
    });
    const {checkUI} = await import(pathToFileURL(bundle).href);
    return await checkUI(options);
  } finally {
    await rm(bundle, {force: true});
  }
}
