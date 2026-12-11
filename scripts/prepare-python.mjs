import { copyFile, mkdir } from 'node:fs/promises';

const distribution = new URL('../node_modules/pyodide/', import.meta.url);
const destination = new URL('../public/python/', import.meta.url);
const files = ['pyodide.mjs', 'pyodide.asm.mjs', 'pyodide.asm.wasm', 'python_stdlib.zip', 'pyodide-lock.json'];
await mkdir(destination, { recursive: true });
await Promise.all(files.map(name => copyFile(new URL(name, distribution), new URL(name, destination))));
