import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import katex from 'katex';
import { chapters, chapterById } from '../src/library/catalog.js';
import { problems } from '../src/library/problems.js';
import { defaults, experiment, train, derivative, fit, predict, positions } from '../src/library/model.js';
import { study } from '../src/library/study.js';
import { source } from '../src/library/studio-python.js';

test('Each chapter has a distinct implementation and informative failure cases', () => {
  assert.deepEqual(
    Object.keys(problems),
    chapters.map((ch) => ch.id),
  );
  const tasks = Object.values(problems);
  assert.equal(new Set(tasks.map((t) => t.title)).size, tasks.length);
  for (const { steps, cases, args } of tasks) {
    assert.ok(steps.length >= 3 && cases.length >= 3);
    for (const inputs of cases) assert.deepEqual(Object.keys(inputs), args);
  }
  execFileSync(
    'python3',
    [
      '-c',
      `
from python.grade import check
import json,sys,math
for t in json.load(sys.stdin):
    ref=t["fields"][0]["reference"]
    field=dict(reference=ref, answer=ref, cases=t["cases"])
    assert check(field)['correct'], ref
    for case in t["cases"]:
        expected=eval(ref,{"math":math},case)
        result=check(dict(field,cases=[case],answer='-99999'))
        assert math.isclose(result['expected'],expected,abs_tol=1e-10), ref
    result=check(dict(field,answer='0'))
    assert not result['correct'] and 'case' in result and result["actual"]==0, ref
for invalid in ('1/0','(1e308)**2','[1]', 'math.__dict__','x=2', 'eval("2")', '1j'):
    assert not check(dict(field,answer=invalid))['correct']
`,
    ],
    { input: JSON.stringify(tasks) },
  );
});
test('Derivations, cross references and interactive cases for the greenhouse', () => {
  for (const { links, steps } of study) {
    for (const id of links) assert.ok(chapterById(id));
    for (const [, , formula] of steps) katex.renderToString(formula, { throwOnError: true });
  }
  assert.deepEqual(fit(defaults.y), { b: 3, w: 1, v: 0 });
  assert.equal(experiment(0, defaults).mse, 2);
  assert.equal(experiment(1, defaults).risk, 0.5);
  assert.ok(Math.abs(experiment(2, defaults).variance - 7 / 12) < 1e-12);
  assert.ok(experiment(3, { ...defaults, epochs: 300 }).mse < 1e-5);
  const highMiddle = { ...defaults, y: [3, 5, 5], epochs: 300 };
  const withUnit = experiment(3, highMiddle);
  const ablation = experiment(3, { ...highMiddle, hidden: false });
  assert.ok(withUnit.mse < ablation.mse && withUnit.test > ablation.test);
  for (const y of [defaults.y, [1, 2, 6], [0, 0, 0]]) {
    const at = train(y, 8, 0.7, true);
    const objective = (m) => positions.reduce((s, x, j) => s + (predict(m, x) - y[j]) ** 2 / 6, 0);
    const g = derivative(y, at);
    for (const key of ['w', 'v', 'b']) {
      const h = 1e-5;
      const diff =
        (objective({ ...at, [key]: at[key] + h }) - objective({ ...at, [key]: at[key] - h })) / (2 * h);
      assert.ok(Math.abs(diff - g[key]) < 1e-8);
    }
  }
});
test('Greenhouse editor Python agrees with the live model in all four stages', () => {
  const rows = [
    defaults,
    { ...defaults, query: -2, penalty: 0, y: [1, 0, 6], rate: 0.95, epochs: 300 },
    { ...defaults, noise: 2, hidden: false, penalty: 8 },
  ].flatMap((p) => study.map((_, i) => ({ i, code: source(i, p), ...experiment(i, p) })));
  execFileSync(
    'python3',
    [
      '-c',
      `
import json,sys,math
for r in json.load(sys.stdin):
    scope={'print':lambda *args:None}
    exec(r['code'],scope)
    checks = [{'b':r['model']['b'],'w':r['model']['w']},
              {'risco':r['risk'],'vies':r['bias']},
              {'media':r['mean'],'var':r['variance']},r['model']][r['i']]
    for k,v in checks.items():
        assert math.isclose(scope[k],v,abs_tol=1e-10),(k,v,scope[k])
`,
    ],
    { input: JSON.stringify(rows) },
  );
});

import { notebook } from '../src/library/studio-python.js';
test('Torch notebook contains executable Python and preserves the experiment parameters', () => {
  const rows = [
    defaults,
    { ...defaults, y: [3, 5, 5], epochs: 300 },
    { ...defaults, hidden: false, rate: 0.1, epochs: 0 },
  ].map((p) => ({
    code: notebook(p)
      .cells.filter((cell) => cell.cell_type === 'code')
      .map((cell) => cell.source.join(''))
      .join('\n'),
    ...experiment(3, p),
  }));
  execFileSync(
    process.env.TORCH_PYTHON || 'python3',
    [
      '-c',
      `
import sys,json,math,os
for row in json.load(sys.stdin):
    code=compile(row['code'],'estufa.ipynb','exec')
    if 'TORCH_PYTHON' in os.environ:
        s={'print':lambda *args:None}
        exec(code,s)
        for k,v in zip(('b','w','v'),s['pesos'].tolist()):
            assert math.isclose(row['model'][k],v,abs_tol=1e-9)
        assert math.isclose(row['test'],s['curva'][-1][1],abs_tol=1e-9)
`,
    ],
    { input: JSON.stringify(rows) },
  );
});
