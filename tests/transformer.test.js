import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import katex from 'katex';
import {
  T,
  D,
  count,
  initialize,
  sets,
  forward,
  accumulate,
  train,
  defaults,
  evaluate,
  intervention,
  crossEntropy,
  softmax,
} from '../src/transformer/model.js';
import {
  interventions,
  replication,
  patchSurvey,
  policyData,
  preference,
  logitGradient,
  align,
  adaptedModel,
  contributions,
} from '../src/transformer/experiment.js';
import { units } from '../src/transformer/course.js';
import { notebook } from '../src/transformer/notebook.js';

const close = (a, b, tol = 1e-8) => assert.ok(Math.abs(a - b) < tol, a + ' ≠ ' + b);
const read = (p) => readFileSync(p, 'utf8');
const config = { bias: 0.75, beta: 0.25, rate: 0.35, steps: 60 };
let history, policies;
function frames() {
  return (history ??= train());
}
function comparePolicies() {
  return (policies ??= ['dpo', 'rl'].map((method) =>
    align(policyData(frames()[3].w), { ...config, method }).at(-1),
  ));
}

test('As regras de treino e avaliação são disjuntas, com alternativas de treino do mesmo tamanho', () => {
  const contexts = new Set();
  for (const rows of [sets.train, sets.held]) {
    assert.equal(rows.length, 864);
    for (const { x, y, slot } of rows) {
      assert.equal(x[slot * 2], x.at(-1));
      assert.equal(x[slot * 2 + 1], y + 4);
      assert.equal(new Set(x).size, 6);
      contexts.add(x.join());
    }
  }
  assert.equal(contexts.size, 1728);
  assert.equal(sets.first.length, 288);
  assert.ok(sets.first.every((r) => !r.slot));
  assert.deepEqual(
    sets.first.map((r) => r.x.slice(0, 6)),
    sets.matched.map((r) => r.x.slice(0, 6)),
  );
  assert.deepEqual(
    [0, 1, 2].map((i) => sets.matched.filter((r) => r.slot === i).length),
    [96, 96, 96],
  );
});

test('A máscara proíbe olhar o futuro nas duas camadas e preserva o prefixo', () => {
  const w = initialize(13);
  const [a, b] = sets.held.slice(0, 2).map((r) => forward(w, r.x));
  for (const name of ['first', 'second']) {
    assert.deepEqual(a[name].out.slice(0, 6 * D), b[name].out.slice(0, 6 * D));
    for (let i = 0; i < T; i++) {
      const row = a[name].a.slice(i * T, (i + 1) * T);
      close(
        row.reduce((s, v) => s + v, 0),
        1,
      );
      assert.ok(row.slice(i + 1).every((v) => v === 0));
    }
  }
  close(crossEntropy([1000, 1000], 0), Math.log(2));
});

function checkGradient(variables, gradient, cost) {
  const eps = 1e-5;
  variables.forEach((x, i) => {
    variables[i] = x + eps;
    const high = cost();
    variables[i] = x - eps;
    const low = cost();
    variables[i] = x;
    close((high - low) / (2 * eps), gradient[i], 2e-7);
  });
}
test('Diferenças centrais conferem as 1.380 derivadas da retropropagação', () => {
  const w = initialize(7),
    row = sets.held[1];
  assert.equal(count, 1380);
  const gradient = new Float64Array(count);
  const cost = () => crossEntropy(forward(w, row.x).logits, row.y);
  close(accumulate(w, row, gradient), cost());
  checkGradient(w, gradient, cost);
});
test('DPO e recompensa com KL têm gradientes consistentes com seus objetivos', () => {
  const row = { base: Float64Array.of(0.1, -0.2, 0.3, 0.5), coin: 0.9, y: 1 };
  const z = Float64Array.of(-0.5, 0.4, 1, 0.1);
  const { chosen: i, rejected: j } = preference(row, config.bias);
  assert.deepEqual([i, j], [1, 3]);
  for (const method of ['dpo', 'rl']) {
    const gradient = logitGradient(row, z, { ...config, method });
    checkGradient(z, gradient, () => {
      if (method === 'dpo')
        return Math.log1p(Math.exp(-config.beta * (z[i] - z[j] - row.base[i] + row.base[j])));
      const p = softmax(z),
        q = softmax(row.base);
      return config.beta * p.reduce((s, x, a) => s + x * Math.log(x / q[a]), 0) - p[i];
    });
  }
});
test('O treino restrito generaliza só na primeira posição. As intervenções têm efeitos diferentes', () => {
  const shortcut = train({ ...defaults, mode: 'first' }).at(-1);
  assert.deepEqual(shortcut.held.bySlot, [1, 0, 0]);
  assert.equal(shortcut.seen.correct, 288);
  const matched = train({ ...defaults, mode: 'matched' }).at(-1);
  assert.equal(matched.seen.n, 288);
  assert.equal(matched.held.correct, 783);
  const { w, held } = frames().at(-1);
  assert.equal(held.correct, 864);
  assert.deepEqual(
    interventions.map((v) => evaluate(w, sets.held, v.options).correct),
    [277, 219, 586, 282],
  );
  for (const { x, y } of sets.held) {
    const f = forward(w, x);
    const { terms, residual, margin } = contributions(w, f, y, (y + 1) % 4);
    close(
      terms.reduce((sum, t) => sum + t.amount, residual),
      margin,
    );
  }
  const f = intervention(w, sets.held[1], 2);
  assert.equal(f.restored[0].delta, 0);
  close(f.restored[3].delta, 22.89796350577);
  const survey = patchSurvey(w);
  assert.equal(survey.n, 864);
  assert.ok(survey.effects.every(Number.isFinite));
});
test('As réplicas pareadas capturam a dependência da semente', () => {
  const report = replication(defaults, 'drop1');
  assert.deepEqual(
    report.rows.map((r) => [r.held.correct, r.control.correct]),
    [
      [864, 277],
      [486, 263],
      [290, 242],
    ],
  );
  for (const { groups, diff } of report.rows) {
    assert.equal(new Set(Object.values(groups).flat()).size, 864);
    close(diff, (groups.lost.length - groups.gained.length) / 864);
  }
  close(report.mean, 0.3310185185185);
  close(report.sd, 0.318249, 1e-6);
});
test('A recompensa do avaliador enviesado pode subir enquanto a precisão cai', () => {
  const { w, held } = frames()[3];
  assert.equal(held.correct, 539);
  const [dpo, rl] = comparePolicies();
  close(dpo.reward, 0.70222833691585);
  for (const policy of [dpo, rl]) {
    assert.ok(policy.accuracy < held.accuracy);
    assert.ok(policy.kl > 0);
    close(evaluate(adaptedModel(w, policy.delta), sets.held).accuracy, policy.accuracy);
  }
});

test('Cada gabarito passa nos quatro casos e cada função inicial falha antes da correção', () => {
  for (const u of units)
    for (const [, , tex] of u.derivation) katex.renderToString(tex, { throwOnError: true });
  const evaluator = read('src/transformer/grade.py');
  const payload = units.map((u) => ({ ...u, name: u.starter.match(/def (\w+)/)[1] }));
  execFileSync(
    'python3',
    [
      '-c',
      `
import json, sys
units, grade = json.load(sys.stdin)
for unit in units:
    for key in ('starter','solution'):
        args = dict(name=unit['name'], source=unit[key], cases=unit['cases'])
        env = dict(config_json=json.dumps(args), print=lambda *xs: None)
        exec(grade,env)
        assert (json.loads(env['result_json'])['passed']==4)==(key=='solution'), (unit['name'],key)
`,
    ],
    { input: JSON.stringify([payload, evaluator]) },
  );
});
test('O notebook reproduz o script de origem em células compiláveis', () => {
  const content = JSON.parse(read('transformer.ipynb'));
  assert.deepEqual(content, notebook(read('python/transformer.py')));
  for (const cell of content.cells.filter((c) => c.cell_type === 'code')) {
    execFileSync('python3', ['-c', 'import sys; compile(sys.stdin.read(), "cell", "exec")'], {
      input: cell.source.join(''),
    });
  }
});

test(
  'O PyTorch independente reproduz a curva, intervenção, pós-treino e amostra balanceada',
  { skip: !process.env.TORCH_PYTHON },
  () => {
    const out = execFileSync(
      process.env.TORCH_PYTHON,
      [
        '-c',
        `
import runpy,json
r=runpy.run_path('python/transformer.py')
print(json.dumps([r['curva'],r['efeitos'],r['ajuste'],r['ajustar']('rl',.25,.75),r['dados']['matched'].tolist()]))
`,
      ],
      { encoding: 'utf8' },
    );
    const [curve, effects, dpo, rl, matched] = JSON.parse(out.trim().split('\n').at(-1));
    assert.deepEqual(
      matched,
      sets.matched.map((r) => [...r.x, r.y]),
    );
    for (const f of frames()) {
      assert.equal(curve[f.step][0], f.held.correct);
      close(curve[f.step][1], f.held.loss);
    }
    intervention(frames().at(-1).w, sets.held[1], 2).restored.forEach((site, i) =>
      close(effects[i], site.delta),
    );
    comparePolicies().forEach((f, i) => {
      const [correct, reward] = [dpo, rl][i];
      close(f.accuracy, correct / 864);
      close(f.reward, reward);
    });
  },
);
