import { writeFileSync } from 'node:fs';
import samples from '../src/digits/samples.json' with { type: 'json' };
import { fixed } from '../src/digits/network.js';
import { digitNotebook } from '../src/digits/notebook.js';

writeFileSync(
  new URL('../digitos.ipynb', import.meta.url),
  JSON.stringify(digitNotebook(samples, fixed, 1), null, 1) + '\n',
);
