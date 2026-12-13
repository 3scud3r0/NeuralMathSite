import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { initial, tasks, seeds, run, split, compare, script, logit } from '../src/foundations/perceptron.js';
const source = readFileSync('python/first_classifier.py', 'utf8');
const configs = Object.keys(tasks).flatMap((task, i) =>
  [0, 4, 8].map((noise) => ({ task, noise, epochs: [1, 4, 15][i] })),
);
test('Divisão disjunta, ruído apenas no treino e orçamento limitado', () => {
  for (const config of configs) {
    const { train, valid } = split(config);
    assert.equal(train.length, 54);
    assert.equal(valid.length, 27);
    assert.equal(new Set([...train, ...valid].map((p) => [p.x, p.y].join())).size, 81);
    assert.equal(train.filter((p) => p.label !== p.truth).length, config.noise);
    assert.ok(valid.every((p) => p.label === p.truth));
    assert.deepEqual(valid, split({ ...config, noise: 0 }).valid);
  }
  for (const c of [{ noise: 2 }, { epochs: 0 }, { epochs: 16 }, { task: 'other' }])
    assert.throws(() => split({ ...initial, ...c }));
});
test('Passos pareados conservam a ordem e o deslocamento exato da nota', () => {
  for (const c of configs) {
    const a = run(c, 7, true),
      b = run(c, 7, false);
    assert.equal(a.length, c.epochs * 54 + 1);
    assert.deepEqual(
      a.map((f) => f.p),
      b.map((f) => f.p),
    );
    for (const frames of [a, b])
      for (const [i, f] of frames.entries()) {
        if (!i) continue;
        const { x, y } = f.p;
        assert.equal(f.z, logit(frames[i - 1].w, f.p));
        assert.equal(logit(f.w, f.p) - f.z, 0 + f.error * (x * x + y * y + (frames === a ? 1 : 0)));
        if (frames === b) assert.equal(f.w[2], 0);
      }
  }
});
test('CPython e navegador concordam em pesos, viés, acertos e referência para 90 treinos', () => {
  const checks = execFileSync(
    'python3',
    [
      '-c',
      `
import json,sys
from python.first_classifier import dataset,fit,evaluate
out=[]
for c in json.load(sys.stdin):
    train,valid=dataset(c['task'], c['noise'])
    majority=int(sum(p[2] for p in train)*2>=len(train))
    out.append(sum(p[2]==majority for p in valid))
    for seed in (7,19,31,43,59):
        for bias in [True,False]:
            w=fit(train,seed,c['epochs'],bias)
            out.append([w,evaluate(w,valid)])
print(json.dumps(out))
`,
    ],
    { input: JSON.stringify(configs) },
  );
  const results = [];
  for (const c of configs) {
    results.push(compare(c).baseline);
    for (const s of seeds)
      for (const bias of [true, false]) {
        const f = run(c, s, bias).at(-1);
        results.push([f.w, f.valid]);
      }
  }
  assert.deepEqual(JSON.parse(checks), results);
});
test('O arquivo Python exportado reproduz cada linha e o desvio é amostral', () => {
  const config = { task: 'xor', noise: 4, epochs: 2 },
    report = compare(config);
  const scriptText = script(config, source);
  const lines = execFileSync('python3', ['-c', scriptText], { encoding: 'utf8' }).trim().split('\n');
  assert.deepEqual(
    lines.slice(2),
    report.rows.map((r) => [r.seed, r.withBias, r.without, r.diff].join(' ')),
  );
  assert.equal(compare(initial).avg, 9);
  assert.equal(compare(initial).sd, Math.sqrt(1.5));
});

import { project, practiceRows } from '../src/foundations/project.js';
import { casesFor, solution } from '../src/foundations/lessons.js';
import { empty, evidence, restore } from '../src/foundations/record.js';
import katex from 'katex';
test('Implementação independente da época verifica os três parâmetros sem certificar o percurso', () => {
  const payload = {
    args: project.args,
    source: solution(project),
    sample: [practiceRows, 0],
    cases: casesFor(project),
  };
  const r = JSON.parse(
    execFileSync(
      'python3',
      [
        '-c',
        `
import json,sys
from python.foundation_runner import run
config=json.load(sys.stdin)
result=run(config)
for mutation in ['b = b + erro','u = u + erro * x','v = v + erro * y']:
    wrong=config['source'].replace(mutation,mutation[0]+' = 0')
    assert run(dict(config,source=wrong))['passed'] < 24
print(json.dumps(result))`,
      ],
      { input: JSON.stringify(payload) },
    ),
  );
  assert.equal(r.passed, 24);
  assert.equal(r.value, -1);
  const d = empty();
  d.drafts['primeiro-modelo'] = payload.source;
  d.events.push({ id: 'correcao', kind: 'projeto', version: 1, date: 1, variant: 0, pass: true });
  const restored = restore(JSON.stringify(d));
  assert.deepEqual(restored, d);
  assert.equal(evidence(restored, 'correcao').completed, false);
  for (const [, , expr] of project.code) katex.renderToString(expr, { throwOnError: true });
});
