import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createServer } from 'vite';
import katex from 'katex';
import { buildGraph, itinerary } from '../src/foundations/graph.js';
import { courses, inputs, casesFor, solution } from '../src/foundations/lessons.js';
import { empty, restore, evidence, legacyDone } from '../src/foundations/record.js';
import { scene } from '../src/foundations/labs.js';
import { readFileSync } from 'node:fs';

const archive = JSON.parse(readFileSync('docs/inventory-607e5dd.json'));
const one = (id) => courses.find((c) => c.id === id);
test('O grafo se resolve sobre as rotas e portões reais da referência', async () => {
  const server = await createServer({
    server: { middlewareMode: true },
    appType: 'custom',
    logLevel: 'silent',
    optimizeDeps: { noDiscovery: true },
  });
  try {
    const { graph } = await server.ssrLoadModule('/src/foundations/catalog.js');
    assert.equal(graph.size, 143);
    for (const node of graph.values()) {
      const old = archive.records[node.id];
      assert.ok(old?.gate || one(node.id), node.id);
      assert.ok(node.proof.length);
      for (const eq of node.formulas) katex.renderToString(eq, { throwOnError: true });
      for (const k of node.requires) assert.ok(graph.get(k).dependents.includes(node.id));
      for (const k of node.exercises.filter((k) => k.startsWith('pratica-'))) assert.ok(archive.records[k]);
    }
    const keys = itinerary(graph, 'transformer-1');
    assert.equal(new Set(keys).size, keys.length);
    const chain = [
      'contar',
      'somar',
      'grupos',
      'potencia',
      'exponencial',
      'softmax',
      'mistura',
      'atencao',
      'transformer-1',
    ];
    assert.deepEqual(
      keys.filter((k) => chain.includes(k)),
      chain,
    );
    assert.deepEqual(
      itinerary(graph, 'mistura', (k) => ['softmax', 'grupos'].includes(k)),
      ['mistura'],
    );
    assert.ok(!keys.includes('programa'));
  } finally {
    await server.close();
  }
});
test('IDs, dependências, níveis, conteúdo, exercícios e ciclos obrigatórios têm validação negativa', () => {
  const node = {
    id: 'a',
    title: 'A',
    aim: 'X',
    criteria: 'Y',
    description: 'D',
    lab: 'L',
    level: 1,
    exercises: ['q'],
    requires: [],
    recommended: ['b'],
    formulas: ['c'],
  };
  const b = { ...node, id: 'b', recommended: ['a'] };
  const validate = (...ns) => buildGraph(ns, new Set(['a', 'b']), new Set(['q']));
  assert.equal(validate(node, b).size, 2);
  assert.throws(() => validate(node, node), /duplicado/);
  assert.throws(() => validate(node), /ausente/);
  assert.throws(() => validate({ ...node, id: 'x' }), /Rota/);
  assert.throws(() => validate(node, { ...b, exercises: ['missing'] }), /Exercício/);
  assert.throws(() => validate({ ...node, requires: ['b'] }, { ...b, requires: ['a'] }), /Ciclo/);
  assert.throws(() => validate({ ...node, requires: ['b'] }, { ...b, level: 2 }), /Nível/);
  assert.throws(() => validate({ ...node, formulas: [] }, b), /incompleta/);
});
test('Todas as aulas mostram resultados numéricos em todos os extremos e têm duas famílias de exercícios', () => {
  for (const c of courses) {
    assert.ok(c.reference[1].startsWith('https://'));
    for (const [, , f] of [...c.proof, ...c.code]) katex.renderToString(f, { throwOnError: true });
    for (const fn of [c.exercise, c.transfer])
      for (let i = 3; i <= 8; i++) {
        const [text, result, why] = fn(i);
        assert.ok(text.length > 15 && Number.isFinite(result) && why.length > 15);
      }
    for (let i = 0; i < 2 ** c.controls.length; i++) {
      const values = c.controls.map((r, j) => r[1 + ((i >> j) & 1)]);
      if (c.id === 'fracao') values[1] = Math.min(...values);
      const output = scene(c, values);
      assert.ok(output.svg.includes('aria-label'));
      assert.doesNotMatch(output.svg, /NaN|undefined|Infinity/);
      assert.notEqual(output.result, 'fora da faixa');
    }
  }
  assert.equal(scene(one('contar'), [4]).result, '4');
  assert.equal(scene(one('contar'), [0]).result, '0');
  assert.equal(scene(one('somar'), [4, 6]).result, '10');
});
test('Invariantes de divisão, proporção, estabilidade e convexidade da leitura', () => {
  for (let n = 0; n <= 24; n++)
    for (let d = 1; d <= 6; d++) {
      assert.equal(one('dividir').calc(n, d) * d + (n % d), n);
      assert.equal(one('fracao').calc(d, n % d), one('fracao').calc(2 * d, 2 * (n % d)));
    }
  for (let a = -4; a <= 4; a++)
    for (let b = -4; b <= 4; b++) {
      const p = one('softmax').calc;
      assert.equal(p(a, b), p(a + 1000, b + 1000));
      assert.ok(Math.abs(p(a, b) + p(b, a) - 1) < 1e-12);
      for (const [u, v] of [
        [1, 9],
        [9, 1],
        [3, 3],
      ]) {
        const y = one('mistura').calc(a, b, u, v);
        assert.ok(y >= Math.min(u, v) - 1e-12 && y <= Math.max(u, v) + 1e-12);
        assert.ok(Math.abs(y - one('mistura').calc(b, a, v, u)) < 1e-12);
      }
    }
});
test('CPython executa os casos de todas as unidades e o código editado não recebe crédito pelos exemplos', () => {
  const payload = courses.map((c) => ({
    args: c.args,
    source: solution(c),
    sample: inputs(
      c,
      c.controls.map((r) => r[3]),
    ),
    cases: casesFor(c),
  }));
  const output = execFileSync(
    'python3',
    [
      '-c',
      `
from python.foundation_runner import run
import sys,json
answers=[]
for c in json.load(sys.stdin):
    r=run(c)
    assert r['passed']==len(c['cases']), r
    assert r['steps'][-1]['output']==r['value']
    assert r['steps'][0]['line']==2
    c['source']=c['source'].splitlines()[0]+'\\n    return 0'
    assert run(c)['passed'] < len(c['cases'])
    answers.append([r['passed'],r['value']])
print(json.dumps(answers))
`,
    ],
    { input: JSON.stringify(payload) },
  );
  const pairs = JSON.parse(output);
  assert.equal(
    pairs.reduce((s, [n]) => s + n, 0),
    101,
  );
  pairs.forEach(([, value], i) =>
    assert.ok(Math.abs(courses[i].calc(...courses[i].controls.map((r) => r[3])) - value) < 1e-9),
  );
});
test('Histórico v1 valida formatos e preserva separadamente revisão, ajuda e progresso anterior', () => {
  const before = {
    completed: ['vetores'],
    journey: ['treino'],
    basics: [0],
    reading: { 'prml-4': { passed: true } },
  };
  for (const key of ['vetores', 'treino', 'base-0', 'prml-4']) assert.ok(legacyDone(before, key));
  const data = empty(),
    day = 86400000;
  const add = (kind, date, pass = true) =>
    data.events.push({ kind, id: 'somar', date: date * day, variant: 2, pass, version: 1 });
  add('calculo', 1);
  add('transferencia', 1);
  assert.equal(evidence(data, 'somar', 2 * day).review, true);
  assert.equal(evidence(data, 'somar').completed, false);
  add('python', 1);
  add('pista', 2, false);
  add('transferencia', 2);
  assert.equal(evidence(data, 'somar').retained, 0);
  add('transferencia', 3);
  assert.equal(evidence(data, 'somar').retained, 1);
  assert.equal(evidence(data, 'somar').due, 6 * day);
  assert.ok(evidence(data, 'somar').completed);
  add('calculo', 4, false);
  assert.equal(evidence(data, 'somar').retained, 0);
  assert.equal(evidence(data, 'somar').errors, 1);
  data.notes.somar = 'Anotação';
  data.drafts.somar = 'print(42)';
  data.bookmarks = ['somar'];
  assert.deepEqual(restore(JSON.stringify(data)), data);
  for (const bad of [
    { version: 4 },
    { events: [{}] },
    { notes: { ghost: 'x' } },
    { bookmarks: ['?'] },
    { drafts: { somar: 42 } },
  ])
    assert.throws(() => restore(JSON.stringify({ ...data, ...bad })));
});

import { refutation } from '../src/foundations/refutations.js';
test('Contraexemplos satisfazem as hipóteses e invalidam a alegação', () => {
  for (const c of courses) {
    const { check, witness } = refutation(c.id);
    assert.ok(check(witness).refuted, c.id);
    assert.ok(!check([-1, 0]).valid);
  }
  assert.equal(refutation('dividir').check([8, 0]).valid, false);
  assert.equal(refutation('dividir').check([8, 4]).refuted, false);
  assert.equal(refutation('fracao').check([3, 4]).valid, false);
  assert.equal(refutation('mistura').check([1, 9]).refuted, true);
});

import { chains } from '../src/foundations/proofs.js';
import { parts } from '../src/foundations/symbols.js';
test('Sondagem recomenda bases em ordem, sem dar crédito. Provas e símbolos levam a conceitos reais', async () => {
  const server = await createServer({
    server: { middlewareMode: true },
    appType: 'custom',
    logLevel: 'silent',
    optimizeDeps: { noDiscovery: true },
  });
  try {
    const { recommendation } = await server.ssrLoadModule('/src/foundations/diagnostic.js');
    const { graph } = await server.ssrLoadModule('/src/foundations/catalog.js');
    const history = empty();
    for (const kind of ['pular', 'sondagem', 'prova'])
      history.events.push({ id: 'pares', date: 1, version: 1, pass: kind !== 'pular', kind, variant: 0 });
    assert.deepEqual(restore(JSON.stringify(history)), history);
    const ev = evidence(history, 'pares');
    assert.equal(ev.completed, false);
    assert.equal(ev.due, null);
    assert.ok(ev.passed('prova'));
    const rec = recommendation(
      new Map([
        ['pares', false],
        ['acumular', true],
        ['decisao', false],
      ]),
      history,
    );
    assert.equal(rec.path.at(-1), 'pares');
    assert.ok(rec.path.includes('nomes') && !rec.path.includes('acumular'));
    assert.ok(rec.path.indexOf('nomes') < rec.path.indexOf('decisao'));
    assert.equal(courses.filter((c) => parts(c.id).length).length, 8);
    for (const c of courses) {
      for (const [expr, description, id] of parts(c.id)) {
        assert.ok(graph.has(id) && description.length > 15);
        katex.renderToString(expr, { throwOnError: true, strict: 'error' });
      }
      if (!chains[c.id]) continue;
      assert.ok(graph.get(c.id).exercises.includes(c.id + '/prova'));
      for (const [, expr] of chains[c.id].steps)
        katex.renderToString(expr, { throwOnError: true, strict: 'error' });
    }
  } finally {
    await server.close();
  }
});
test('Propriedades do produto, da parcela fixa e da atualização em entradas com sinal', () => {
  for (let x = -5; x <= 5; x++)
    for (let y = -5; y <= 5; y++)
      for (let w = -5; w <= 5; w++) {
        assert.equal(one('pares').calc(x, y, w, 3), one('pares').calc(w, 3, x, y));
        assert.equal(one('pares').calc(x + 1, y, w, 3) - one('pares').calc(x, y, w, 3), w);
        const f = one('linhas').calc;
        assert.equal(f(1, x, y, w) - f(0, x, y, w), 2 * x + 2 * y);
        for (const label of [0, 1]) {
          const b = y;
          const v = one('correcao').calc(x, w, b, label);
          const e = label - Number(x * w + b >= 0);
          assert.equal(0 + (v - w) * x, 0 + e * x * x);
        }
      }
});
