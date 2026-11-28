#!/usr/bin/env node
// Lists every media path referenced in src/config/personalization.ts and
// whether it exists in /public. Missing optional files are fine — the app
// falls back to illustrations / generated sound — but this shows what's live.
import { existsSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const root = new URL('..', import.meta.url).pathname;
const config = readFileSync(join(root, 'src/config/personalization.ts'), 'utf8');
const code = config
  .split('\n')
  .map((line) => line.replace(/\/\/.*$/, ''))
  .join('\n');

const paths = [...new Set([...code.matchAll(/'(\/(?:images|videos|audio)\/[^']+)'/g)].map((m) => m[1]))];
let found = 0;
for (const p of paths) {
  const file = join(root, 'public', p);
  const ok = existsSync(file);
  if (ok) found++;
  const size = ok ? `${(statSync(file).size / 1024 / 1024).toFixed(2)} MB` : '';
  console.log(`${ok ? '✓' : '·'} ${p}${ok ? `  (${size})` : '  — not uploaded yet (fallback will be used)'}`);
}
console.log(`\n${found}/${paths.length} referenced media files present.`);
