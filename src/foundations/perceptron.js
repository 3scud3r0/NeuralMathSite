export const tasks = {
  deslocada: ['Reta deslocada', 'A classe 1 exige que a primeira medida mais a segunda seja pelo menos 3.'],
  centro: ['Reta pela origem', 'A classe 1 exige que a primeira medida mais a segunda seja pelo menos zero.'],
  xor: [
    'Sinais opostos',
    'A classe 1 exige que o produto das medidas seja negativo. Nos eixos a classe é zero.',
  ],
};
export const seeds = [7, 19, 31, 43, 59];
export const initial = { task: 'deslocada', epochs: 4, noise: 0 };
function check(config) {
  if (
    !Object.hasOwn(tasks, config.task) ||
    !Number.isInteger(config.epochs) ||
    config.epochs < 1 ||
    config.epochs > 15 ||
    ![0, 4, 8].includes(config.noise)
  )
    throw Error('Configuração inválida');
}
// Fisher–Yates. Inteiros pequenos o bastante para as mesmas operações exatas em JS e Python.
function shuffled(values, seed) {
  const order = values.slice();
  for (let i = order.length - 1; i > 0; i--) {
    seed = (seed * 48271) % 2147483647;
    const j = seed % (i + 1);
    [order[i], order[j]] = [order[j], order[i]];
  }
  return order;
}
export function split(config) {
  check(config);
  const grid = Array.from({ length: 81 }, (_, id) => {
    const x = (id % 9) - 4,
      y = Math.floor(id / 9) - 4;
    const truth = Number(config.task === 'xor' ? x * y < 0 : x + y >= (config.task === 'centro' ? 0 : 3));
    return { x, y, truth, label: truth, id };
  });
  const all = shuffled(grid, 911);
  const train = all.slice(0, 54),
    valid = all.slice(54);
  for (const p of train.slice(0, config.noise)) p.label = 1 - p.truth;
  return { train, valid };
}
export const logit = ([u, v, b], p) => u * p.x + v * p.y + b;
const predict = (w, p) => Number(logit(w, p) >= 0);
const correct = (w, data) => data.filter((p) => predict(w, p) === p.label).length;
export function run(config, seed, bias) {
  const { train, valid } = split(config);
  const frames = [];
  let w = [0, 0, 0];
  const push = (step) => frames.push({ ...step, w, train: correct(w, train), valid: correct(w, valid) });
  push({ epoch: 0 });
  for (let epoch = 1; epoch <= config.epochs; epoch++) {
    for (const p of shuffled(train, seed + epoch)) {
      const z = logit(w, p),
        guess = Number(z >= 0),
        error = p.label - guess;
      const delta = [error * p.x, error * p.y, bias ? error : 0];
      w = w.map((v, i) => v + delta[i]);
      push({ epoch, p, z, guess, error, delta });
    }
  }
  return frames;
}
export function compare(config) {
  const { train, valid } = split(config);
  const majority = Number(2 * train.filter((p) => p.label).length >= train.length);
  const baseline = valid.filter((p) => p.label === majority).length;
  const rows = seeds.map((seed) => {
    const final = (b) => run(config, seed, b).at(-1);
    const withBias = final(true),
      without = final(false);
    return { seed, withBias: withBias.valid, without: without.valid, diff: withBias.valid - without.valid };
  });
  const avg = rows.reduce((s, r) => s + r.diff, 0) / rows.length;
  const sd = Math.sqrt(rows.reduce((s, r) => s + (r.diff - avg) ** 2, 0) / (rows.length - 1));
  return { majority, baseline, rows, avg, sd };
}
export function script(config, source) {
  check(config);
  return source.replace(
    /^(TASK|EPOCHS|NOISE) = .+$/gm,
    (_, key) => key + ' = ' + JSON.stringify(config[key.toLowerCase()]),
  );
}
