import { chains } from './proofs.js';
import { refutation } from './refutations.js';
import { courses } from './lessons.js';
import { start } from './index.js';
import { buildGraph } from './graph.js';
import { lessons } from '../lessons.js';
import { advancedLessons } from '../advanced-lessons.js';
import { deeperMath } from '../deeper-math.js';
import { acts } from '../curriculum.js';
import { basics } from '../basics.js';
import { training } from '../training.js';
import { mathematics } from '../mathematics.js';
import { journeyLinks } from '../journey.js';
import { chapters, readingPaths } from '../library/catalog.js';
import { libraryLinks } from '../library/view.js';
import { problems as readings } from '../library/problems.js';
import { problems } from '../problems.js';
import { workshops } from '../library/workshops.js';
import { study } from '../library/study.js';
import { course } from '../digits/course.js';
import { units } from '../transformer/course.js';

const prerequisites = {
  'base-0': ['fracao'],
  'base-1': ['grupos', 'subtrair'],
  'base-2': ['potencia'],
  'base-3': ['fracao', 'potencia'],
  vetores: ['grupos', 'fracao', 'potencia'],
  matrizes: ['vetores'],
  decomposicoes: ['matrizes', 'base-3'],
  calculo: ['base-1', 'potencia'],
  projecao: ['calculo', 'matrizes'],
  espectro: ['decomposicoes'],
  vjp: ['calculo', 'matrizes'],
  curvatura: ['calculo'],
  bayes: ['base-0'],
  verossimilhanca: ['bayes', 'base-2', 'base-3'],
  generalizacao: ['verossimilhanca'],
  integral: ['calculo', 'bayes'],
  covariancia: ['base-3', 'matrizes'],
  logit: ['verossimilhanca', 'exponencial', 'calculo'],
  amostragem: ['base-3', 'bayes'],
  bellman: ['bayes', 'calculo'],
  trajetorias: ['bayes', 'base-2'],
  camadas: ['softmax', 'matrizes', 'base-1'],
  backprop: ['camadas', 'calculo', 'verossimilhanca'],
  otimizadores: ['backprop'],
  cnns: ['camadas'],
  sequencias: ['backprop'],
  atencao: ['mistura', 'vetores'],
  latentes: ['camadas', 'verossimilhanca'],
  pesquisa: ['generalizacao', 'amostragem'],
  tensores: ['programa', 'matrizes'],
  autograd: ['tensores', 'backprop'],
  treino: ['autograd', 'otimizadores'],
  refino: ['treino', 'generalizacao'],
  reforco: ['bellman', 'programa'],
  raciocinio: ['trajetorias', 'programa'],
  'estufa-1': ['projecao'],
  'estufa-2': ['estufa-1', 'generalizacao'],
  'estufa-3': ['estufa-2', 'bayes'],
  'estufa-4': ['estufa-3', 'backprop'],
  'digitos-1': ['decomposicoes'],
  'digitos-2': ['digitos-1'],
  'digitos-3': ['bayes', 'base-2'],
  'digitos-4': ['backprop', 'digitos-1'],
  'digitos-5': ['digitos-4', 'pesquisa'],
  'transformer-1': ['atencao', 'matrizes'],
  'transformer-2': ['transformer-1', 'otimizadores'],
  'transformer-3': ['transformer-2'],
  'transformer-4': ['transformer-2', 'logit', 'bellman'],
  'transformer-5': ['transformer-3', 'pesquisa'],
};
const routes = new Set(
  [...start, ...acts.flatMap((a) => a.lessons), ...journeyLinks, ...libraryLinks].map(([id]) => id),
);
const nodes = [],
  exercises = new Set();
const formulas = (body) => Array.from(body.matchAll(/\$\$([\s\S]+?)\$\$/g), (m) => m[1].trim());
const plain = (s) =>
  s
    .replace(/<[^>]*>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
function add(id, c, level, group, info) {
  const gate = c.gate?.prompt ?? c.gate?.[0];
  const key = id + '/gate';
  if (gate) exercises.add(key);
  const practice = (problems[id] ?? []).map((p, i) => {
    const url = 'pratica-' + id + '-' + i;
    if (p.prompt && p.steps.length) exercises.add(url);
    return url;
  });
  nodes.push({
    id,
    group,
    title: c.title,
    level,
    version: c.version ?? 1,
    requires: c.requires ?? prerequisites[id],
    recommended: c.recommended ?? [],
    exercises: [key, ...practice],
    description: c.intro ?? c.lead ?? c.intuition,
    aim: c.aim ?? gate,
    criteria: gate,
    lab: c.task ?? c.labTitle ?? c.explore ?? c.action,
    reference: null,
    ...info,
  });
}
for (const c of courses) {
  if (chains[c.id]?.steps.length) exercises.add(c.id + '/prova');
  if (refutation(c.id).check(refutation(c.id).witness).refuted) exercises.add(c.id + '/refutacao');
  for (const k of ['calculo', 'transferencia', 'python']) {
    if (
      (k === 'python' && c.code.length && c.cases.length) ||
      (k === 'calculo' && c.exercise) ||
      (k === 'transferencia' && c.transfer)
    )
      exercises.add(c.id + '/' + k);
  }
  add(
    c.id,
    c,
    ['exponencial', 'softmax', 'mistura', 'pares', 'linhas', 'correcao'].includes(c.id) ? 1 : 0,
    'Primeiros passos',
    {
      recommended: c.recommended ?? [],
      exercises: ['calculo', 'transferencia', 'python', 'refutacao', ...(chains[c.id] ? ['prova'] : [])].map(
        (k) => c.id + '/' + k,
      ),
      criteria: c.task,
      lab: c.try,
      reference: c.reference,
      formulas: c.proof.map((r) => r[2]),
      implementation: c.task,
      application: c.application,
      proof: c.proof.map((r) => r[0]),
    },
  );
}
basics.forEach((c, i) => {
  const id = 'base-' + i;
  routes.add(id);
  add(id, c, 1, 'Bases', { formulas: [c.formula], implementation: c.source, proof: [c.example] });
});
for (const [id, c] of Object.entries({ ...lessons, ...advancedLessons })) {
  const depth = deeperMath[id];
  add(id, c, 2, 'Atos', {
    recommended: { vetores: ['pares'], matrizes: ['linhas'], camadas: ['correcao'] }[id] ?? [],
    description: c.description,
    aim: c.labIntro,
    reference: [depth.paper, depth.url],
    formulas: formulas(c.worked.map((p) => p.html).join(' ') + depth.body),
    proof: c.worked.map((p) => p.title),
    application: c.code.text,
  });
}
for (const c of [...mathematics, ...training])
  add(c.id, c, training.includes(c) ? 3 : 2, 'Jornada', {
    formulas: formulas(c.body),
    proof: [c.example],
    implementation: c.snippet,
  });
for (const c of chapters) {
  const exercise = c.id + '/python';
  if (readings[c.id]?.cases.length) exercises.add(exercise);
  add(c.id, c, 3, c.book.id.toUpperCase(), {
    requires: [c.bridge],
    formulas: [c.formula],
    lab: c.metric,
    exercises: [c.id + '/gate', exercise],
    implementation: readings[c.id]?.title,
    reference: [c.book.name, c.book.url],
    proof: [c.reasoning],
    application: c.transfer,
  });
}
workshops.forEach((c, i) =>
  add('oficina-' + (i + 1), c, 4, 'Oficinas', {
    requires: [readingPaths[i][2][0]],
    recommended: readingPaths[i][2].slice(1),
    formulas: [c.formula],
    lab: c.hypothesis,
    proof: [c.derivation],
    implementation: c.mission,
  }),
);
for (const [prefix, label, series] of [
  ['estufa', 'Estufa', study],
  ['digitos', 'Dígitos', course],
  ['transformer', 'Transformer', units],
]) {
  series.forEach((c, i) => {
    const id = prefix + '-' + (i + 1),
      steps = c.steps ?? c.derivation ?? c.proof;
    const keys = [id + '/gate'];
    if (c.cases?.length) {
      keys.push(id + '/python');
      exercises.add(id + '/python');
    }
    add(id, c, 4, label, {
      exercises: keys,
      formulas: steps.map((r) => r[2]),
      proof: steps.map((r) => r[0]),
      implementation: c.challenge ?? c.coding,
      reference: c.paper?.slice(0, 2),
      recommended: (c.links ?? c.related ?? []).filter(
        (k) => routes.has(k) && !prerequisites[id].includes(k),
      ),
    });
  });
}
export const graph = buildGraph(nodes, routes, exercises);
