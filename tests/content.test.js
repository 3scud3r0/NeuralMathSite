import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import katex from 'katex';
import { books, chapters, chapterById, readingPaths, pythonSource } from '../src/library/catalog.js';
import { mathematics } from '../src/mathematics.js';
import { problems } from '../src/problems.js';
import { scenes, sampleScene } from '../src/spatial.js';

test('All reading units have valid links, math and numeric gates', () => {
  assert.deepEqual(
    books.map((b) => b.chapters.length),
    [12, 18, 19, 20],
  );
  assert.equal(new Set(chapters.map((ch) => ch.id)).size, 69);
  for (const [, , ids] of readingPaths) for (const id of ids) assert.ok(chapterById(id), id);
  for (const ch of chapters) {
    katex.renderToString(ch.formula, { throwOnError: true });
    assert.equal(ch.gate.length, 4);
    assert.ok(Number.isFinite(ch.gate[1]));
    assert.equal(ch.transfer.length, 2);
    assert.ok(
      [...Object.keys(problems), 'base-1', ...mathematics.map((m) => m.id)].includes(ch.bridge),
      ch.bridge,
    );
  }
});

test('The Python and chart definitions agree throughout every reading unit', () => {
  const cases = chapters.map((ch) => {
    const values = Array.from(
      { length: 1 + Math.round((ch.max - ch.min) / ch.step) },
      (_, i) => ch.min + i * ch.step,
    );
    assert.ok(
      values.every((v) => Number.isFinite(ch.f(v))),
      ch.id,
    );
    return { source: pythonSource(ch), values, expected: values.map(ch.f), id: ch.id };
  });
  execFileSync(
    'python3',
    [
      '-c',
      `
import json,sys,math
for ch in json.load(sys.stdin):
    scope={'print':lambda *args:None}
    exec(ch['source'],scope)
    for x,y in zip(ch['values'],ch['expected']):
        assert math.isclose(scope['medida'](x),y,abs_tol=1e-9), (ch['id'],x)
`,
    ],
    { input: JSON.stringify(cases) },
  );
});

test('Every Python reference answer passes all numeric cases', () => {
  const tasks = Object.values(problems).flat();
  assert.equal(tasks.length, 75);
  const fields = tasks
    .filter((t) => t.cases)
    .map((t) => ({ cases: t.cases, reference: t.answer, answer: t.answer }));
  assert.equal(fields.length, 15);
  execFileSync(
    'python3',
    [
      '-c',
      `
import sys,json
from python.grade import check
for field in json.load(sys.stdin):
    assert check(field)['correct'], field
    assert not check(dict(field,answer='42'))['correct']
`,
    ],
    { input: JSON.stringify(fields) },
  );
});

test('All five 3D paths stay finite and on the displayed mesh', () => {
  for (const s of scenes) {
    const [a, b] = s.controls;
    for (const x of [a[1], a[2], a[4]])
      for (const y of [b[1], b[2], b[4]]) {
        const { path, f } = sampleScene(s, x, y);
        for (const [u, z, v] of path) {
          assert.ok(Math.max(Math.abs(u), Math.abs(v)) <= 3.000001);
          assert.ok(Number.isFinite(z));
          assert.equal(f(u, v), z);
        }
      }
  }
});

import { workshops, workshopCode } from '../src/library/workshops.js';
test('Every cross-book workshop produces finite charts on minimum, default and maximum settings', () => {
  assert.equal(workshops.length, 6);
  for (const w of workshops) {
    katex.renderToString(w.formula, { throwOnError: true });
    for (const p of w.control.slice(1)) {
      execFileSync('python3', [
        '-c',
        workshopCode(w, p) + '\nassert len(trace)>1 and all(len(row)==3 for row in trace)',
      ]);
    }
  }
});
