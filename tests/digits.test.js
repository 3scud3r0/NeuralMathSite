import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import katex from 'katex';
import samples from '../src/digits/samples.json' with { type: 'json' };
import { course } from '../src/digits/course.js';
import { chapterById } from '../src/library/catalog.js';
import {
  initialize,
  forward,
  pixelStep,
  accumulate,
  zeroLike,
  train,
  fixed,
  paired,
} from '../src/digits/network.js';
import {
  vector,
  imageAt,
  project,
  rebuild,
  energy,
  dot,
  translate,
  classes,
  bernoulli,
  compare,
  nearest,
} from '../src/digits/models.js';
import { digitNotebook } from '../src/digits/notebook.js';

const close = (a, b, tolerance = 1e-8) => assert.ok(Math.abs(a - b) < tolerance, `${a} ≠ ${b}`);
test('Digits split, training-only PCA and complete reconstruction', () => {
  const { sizes, labels, pixels, basis, mean, ratios } = samples;
  assert.deepEqual(sizes, [1197, 300, 300]);
  assert.equal(labels.length, 1797);
  assert.equal(pixels.length, 1797);
  for (const row of pixels)
    assert.ok(row.length === 64 && row.every((v) => Number.isInteger(v) && v >= 0 && v <= 16));
  for (const c of classes) {
    for (const start of [1197, 1497])
      assert.equal(labels.slice(start, start + 300).filter((y) => y === c).length, 30);
  }
  const training = vector(sizes[0], (j) => imageAt(samples, j));
  for (const [i, v] of mean.entries()) close(v, training.reduce((s, x) => s + x[i], 0) / training.length);
  for (const [j, axis] of basis.entries()) basis.forEach((q, i) => close(dot(axis, q), Number(i === j)));
  const z = training.map((row) => project(samples, row));
  const eigen = vector(64, (i) => z.reduce((s, row) => s + row[i] ** 2, 0) / training.length);
  const total = eigen.reduce((a, b) => a + b);
  eigen.forEach((v, i) => close(v / total, ratios[i]));
  for (const k of [1, 3, 12, 32, 64]) {
    const residual = z.reduce((sum, row, j) => {
      const back = rebuild(samples, row, k);
      return sum + energy(back.map((v, i) => v - training[j][i]));
    }, 0);
    close(
      residual / training.length,
      eigen.slice(k).reduce((a, b) => a + b, 0),
    );
  }
});
test('Neighbors, posterior odds and zero-padded translations', () => {
  const x = imageAt(samples, 4);
  const z = project(samples, x);
  const neighbors = nearest(samples, [z, vector(64)], z, 1, 64);
  assert.equal(neighbors.neighbors[0].distance, 0);
  const { evidence, priorOdds, logits, prediction, rival, scores } = bernoulli(samples, 6, 1)(x);
  close(
    evidence.reduce((a, b) => a + b, priorOdds),
    logits[prediction] - logits[rival],
  );
  close(
    scores.reduce((a, b) => a + b),
    1,
  );
  for (const dx of [-1, 1]) {
    const shifted = translate(x, dx);
    for (let i = 0; i < 64; i++) assert.equal(shifted[i], i % 8 === (dx === 1 ? 0 : 7) ? 0 : x[i - dx]);
  }
});
test('All dense gradients agree with numerical derivatives', () => {
  const x = imageAt(samples, 1),
    y = samples.labels[1],
    m = initialize(5, 17),
    g = zeroLike(m);
  accumulate(m, g, x, y);
  const loss = () => -Math.log(forward(m, x).scores[y]);
  const epsilon = 1e-5;
  for (const key of Object.keys(m))
    m[key].forEach((v, j) => {
      m[key][j] = v + epsilon;
      const plus = loss();
      m[key][j] = v - epsilon;
      const minus = loss();
      m[key][j] = v;
      close(g[key][j], (plus - minus) / (2 * epsilon));
    });
});
test('Pre-registered comparison is paired and excludes the test partition during validation', () => {
  const { history } = train(samples, fixed);
  assert.equal(history.length, 13);
  assert.ok(history.at(-1).loss < history[0].loss);
  close(history.at(-1).accuracy, 277 / 300);
  const r = paired(samples, fixed, 1, 1);
  assert.deepEqual(
    r.runs.map((m) => m.correct),
    [114, 265],
  );
  assert.deepEqual([r.wins, r.losses], [152, 1]);
  assert.ok(r.runs.every((run) => run.results.every((res) => res.index >= 1197 && res.index < 1497)));
  const fake = (answers) => ({ results: answers.map((correct, index) => ({ correct, index })) });
  close(compare(fake([1, 1]), fake([1, 1])).p, 1);
  close(compare(fake([0, 0, 0, 1]), fake([1, 1, 1, 0])).p, 0.625);
});
test('Five Python exercises reject the faulty examples and accept the worked solutions', () => {
  for (const s of course) {
    assert.equal(s.cases.length, 4);
    for (const link of s.related) assert.ok(chapterById(link));
    for (const [, , tex] of s.proof) katex.renderToString(tex, { throwOnError: true });
  }
  execFileSync(
    'python3',
    [
      '-c',
      `
import json, sys
runner=open("src/digits/evaluate.py").read()
for task in json.load(sys.stdin):
    for source in ['starter','solution']:
        scope={'config_json':json.dumps({**task,'source':task[source]}),'print':lambda *a:None}
        exec(runner,scope)
        assert (json.loads(scope['result_json'])['passed']==4)==(source=='solution'),task
`,
    ],
    {
      input: JSON.stringify(
        course.map(({ starter, solution, cases }) => ({
          starter,
          solution,
          cases,
          name: starter.match(/def (\w+)/)[1],
        })),
      ),
    },
  );
});
test('Digit notebook compiles and optionally reproduces validation with PyTorch', () => {
  const notebook = digitNotebook(samples, fixed, 1);
  assert.deepEqual(JSON.parse(readFileSync('digitos.ipynb', 'utf8')), notebook);
  const code = notebook.cells
    .filter((c) => c.cell_type === 'code')
    .map((c) => c.source.join(''))
    .join('\n');
  execFileSync(
    process.env.TORCH_PYTHON || 'python3',
    [
      '-c',
      `
import sys,os
code=compile(sys.stdin.read(),"digitos.ipynb","exec")
if "TORCH_PYTHON" in os.environ:
    exec(code)
    assert (resultado["A"], resultado["B"], resultado["ganhos"],resultado["perdas"])==(114,265,152,1)
`,
    ],
    { input: code },
  );
});
test('Pixel sensitivity includes all hidden paths and clips each intensity', () => {
  const x = imageAt(samples, 30),
    m = initialize(12, 17),
    y = 3;
  const { before, gradient, changed, predicted, after } = pixelStep(m, x, y, 0.0001);
  close(predicted, after, 1e-6);
  assert.ok(changed.every((v) => v >= 0 && v <= 1));
  close(before, -Math.log(forward(m, x).scores[y]));
  for (let k = 0; k < 64; k++) {
    const loss = (h) =>
      -Math.log(
        forward(
          m,
          x.map((v, i) => (i === k ? v + h : v)),
        ).scores[y],
      );
    close((loss(0.00001) - loss(-0.00001)) / 0.00002, gradient[k]);
  }
});
