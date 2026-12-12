import { argmax, vector, softmax, imageAt, translate, measure, compare } from './models.js';

export const fixed = { width: 16, rate: 0.15, epochs: 12, seed: 17 };
export function initialize(width, seed) {
  let state = seed;
  function uniform() {
    state = (Math.imul(1664525, state) + 1013904223) >>> 0;
    return state / 4294967296;
  }
  const weights = (rows, cols) =>
    vector(rows * cols, () => (2 * uniform() - 1) * Math.sqrt(6 / (rows + cols)));
  return { W: weights(width, 64), b: vector(width), V: weights(10, width), c: vector(10) };
}

function dense(input, W, b) {
  return b.map((initial, i) => {
    let s = initial;
    for (let j = 0; j < input.length; j++) s += W[i * input.length + j] * input[j];
    return s;
  });
}

export function forward(model, x) {
  const h = dense(x, model.W, model.b).map((t) => Math.max(0, t));
  const z = dense(h, model.V, model.c);
  const scores = softmax(z);
  return { h, z, scores, prediction: argmax(scores) };
}
const fields = ['W', 'b', 'V', 'c'];
export const zeroLike = (model) => Object.fromEntries(fields.map((key) => [key, vector(model[key].length)]));

export function accumulate(model, g, x, y) {
  const { h, scores } = forward(model, x);
  const dh = vector(h.length);
  for (let i = 0; i < 10; i++) {
    const delta = scores[i] - (i === y ? 1 : 0);
    g.c[i] += delta;
    for (let j = 0; j < h.length; j++) {
      g.V[i * h.length + j] += delta * h[j];
      dh[j] += delta * model.V[i * h.length + j];
    }
  }
  for (let j = 0; j < h.length; j++)
    if (h[j] > 0) {
      g.b[j] += dh[j];
      for (let k = 0; k < 64; k++) g.W[j * 64 + k] += dh[j] * x[k];
    }
  return -Math.log(scores[y]);
}

export function train(data, params, augment = false, onEpoch) {
  const { width, seed, epochs, rate } = params;
  const model = initialize(width, seed);
  const inputs = vector(data.sizes[0], (i) => imageAt(data, i));
  const shifted = augment ? inputs.map((x) => translate(x, 1)) : null;
  const history = [];
  for (let epoch = 0; epoch <= epochs; epoch++) {
    if (epoch > 0) {
      for (let start = 0; start < inputs.length; start += 32) {
        const g = zeroLike(model);
        const end = Math.min(start + 32, inputs.length);
        for (let i = start; i < end; i++) {
          const x = augment && (epoch + i) % 2 === 0 ? shifted[i] : inputs[i];
          accumulate(model, g, x, data.labels[i]);
        }
        for (const key of fields)
          for (let j = 0; j < g[key].length; j++) model[key][j] -= (rate * g[key][j]) / (end - start);
      }
    }
    const validation = measure(data, (x) => forward(model, x).prediction);
    const loss =
      inputs.reduce((sum, x, i) => sum - Math.log(forward(model, x).scores[data.labels[i]]), 0) /
      inputs.length;
    if (!Number.isFinite(loss)) throw new Error('A perda deixou de ser finita. Reduza a taxa.');
    history.push({ epoch, loss, accuracy: validation.accuracy });
    onEpoch?.({ model, history, validation });
  }
  return { model, history };
}
export function paired(data, params, group, dx, onProgress) {
  const runs = [false, true].map((augmented, j) => {
    const { model } = train(data, params, augmented, ({ history }) => onProgress?.(j, history.length - 1));
    return measure(data, (x) => argmax(forward(model, x).scores), group, dx);
  });
  return { runs, ...compare(...runs) };
}

// Transpõe a primeira camada para propagar o erro até as intensidades da imagem.
export function pixelStep(model, x, target, step) {
  const g = zeroLike(model);
  const before = accumulate(model, g, x, target);
  const gradient = vector(64, (k) => g.b.reduce((total, v, j) => total + v * model.W[j * 64 + k], 0));
  const changed = x.map((u, k) => Math.min(1, Math.max(0, u - step * gradient[k])));
  const predicted = before + gradient.reduce((sum, v, k) => sum + v * (changed[k] - x[k]), 0);
  const result = forward(model, changed);
  return { before, gradient, changed, predicted, after: -Math.log(result.scores[target]), result };
}
