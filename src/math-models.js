export const sum = values => values.reduce((total, x) => total + x, 0);
export const mean = values => sum(values) / values.length;
export const dot = (a, b) => sum(a.map((value, i) => value * b[i]));
export const range = (n, fn) => Array.from({ length: n }, (_, i) => fn(i));
export const sigmoid = x => 1 / (1 + Math.exp(-x));
export function softmax(logits) {
  const exp = logits.map(x => Math.exp(x - Math.max(...logits)));
  const total = sum(exp);
  return exp.map(x => x / total);
}

export function randomSource(seed) {
  let state = seed >>> 0;
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

const truth = x => .65 * Math.sin(3 * x) + .3 * x;
const pointGrid = (count, fn) => range(count, i => fn(2 * i / (count - 1) - 1));

export function regressionData(seed, count, noise) {
  const random = randomSource(seed);
  const training = pointGrid(count, x => [x, truth(x) + noise * (2 * random() - 1)]);
  const test = pointGrid(41, x => [x, truth(x)]);
  return { training, test };
}

export function fitPolynomial(data, degree, strength, penalty) {
  const features = data.map(([x]) => range(degree + 1, j => Math.cos(j * Math.acos(x))));
  const weight = range(degree + 1, () => 0);
  const residual = data.map(([, y]) => y);
  const l1 = penalty === 'L1' ? strength : 0;
  const l2 = penalty === 'L2' ? strength : 0;
  for (let sweep = 0; sweep < 85; sweep++) {
    for (let j = 0; j < weight.length; j++) {
      let correlation = 0;
      let norm = 0;
      for (let i = 0; i < data.length; i++) {
        const value = features[i][j];
        correlation += value * (residual[i] + weight[j] * value);
        norm += value * value;
      }
      const rho = correlation / data.length;
      const denom = norm / data.length + (j ? l2 : 0);
      const next = denom > 1e-12 ? Math.sign(rho) * Math.max(0, Math.abs(rho) - (j ? l1 : 0)) / denom : 0;
      for (let i = 0; i < data.length; i++) residual[i] += (weight[j] - next) * features[i][j];
      weight[j] = next;
    }
  }
  return { weight, predict: x => sum(weight.map((w, j) => w * Math.cos(j * Math.acos(x)))) };
}

export const mse = (data, predict) => mean(data.map(([x, y]) => (y - predict(x)) ** 2));

export function crossValidation(data, degree, strength, penalty, folds = 3) {
  return mean(range(folds, fold => {
    const train = data.filter((_, i) => i % folds !== fold);
    const val = data.filter((_, i) => i % folds === fold);
    return mse(val, fitPolynomial(train, degree, strength, penalty).predict);
  }));
}

export function regressionAblation({ seed, degree, noise, lambda, penalty = 'L2' }) {
  const { training, test } = regressionData(seed, 10, noise);
  const baseline = fitPolynomial(training, degree, 0, penalty);
  const treatment = fitPolynomial(training, degree, lambda, penalty);
  return {
    training, test, baseline, treatment,
    trainA: mse(training, baseline.predict), trainB: mse(training, treatment.predict),
    testA: mse(test, baseline.predict), testB: mse(test, treatment.predict),
  };
}

export function optimizationTrace({ x, y, steps, eta, method, batch = 1, saddle = false }) {
  const loss = ([a, b]) => saddle ? a ** 4 / 4 - a * a / 2 + .3 * a + b * b / 2 : .15 * a * a + 2 * b * b;
  const random = randomSource(15);
  const path = [[x, y]];
  let first = [0, 0];
  let second = [0, 0];
  for (let t = 1; t <= steps; t++) {
    const current = path.at(-1);
    const [a, b] = current;
    const perturbation = batch === 0 ? 0 : mean(range(batch, () => .55 * (2 * random() - 1)));
    const gradient = saddle ? [a ** 3 - a + .3, b] : [.3 * a, 4 * b];
    gradient[0] += perturbation;
    gradient[1] -= perturbation;
    first = gradient.map((g, i) => .9 * first[i] + .1 * g);
    second = gradient.map((g, i) => .99 * second[i] + .01 * g * g);
    const update = gradient.map((g, i) => {
      if (method === 'Momentum') return first[i] / .1;
      if (method === 'RMSProp') return g / (Math.sqrt(second[i]) + .01);
      if (method === 'Adam') return first[i] / (1 - .9 ** t) / (Math.sqrt(second[i] / (1 - .99 ** t)) + .01);
      return g;
    });
    const next = current.map((value, i) => value - eta * update[i]);
    if (next.some(value => !Number.isFinite(value) || Math.abs(value) > 20)) break;
    path.push(next);
  }
  return { path, loss, stopped: path.length < steps + 1 };
}

export function attentionWeights(length, focus, strength, distractor) {
  const target = Math.round(focus * (length - 1));
  const scores = range(length, i => strength * (i === target ? 1 : i === length - 1 ? distractor : 0));
  const weights = softmax(scores);
  return { target, scores, weights, context: weights[target] };
}
