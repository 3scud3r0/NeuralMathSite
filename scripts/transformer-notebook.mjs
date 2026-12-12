import { readFileSync, writeFileSync } from 'node:fs';
import { notebook } from '../src/transformer/notebook.js';
const source = readFileSync(new URL('../python/transformer.py', import.meta.url), 'utf8');
writeFileSync(
  new URL('../transformer.ipynb', import.meta.url),
  JSON.stringify(notebook(source), null, 1) + '\n',
);
