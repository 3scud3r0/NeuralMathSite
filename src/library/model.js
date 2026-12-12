// As abscissas centradas tornam as colunas da matriz de desenho ortogonais.
export const positions = [-1, 0, 1];
export const defaults = { y: [3, 1, 5], penalty: 2, noise: 1, query: 1, epochs: 30, rate: 0.6, hidden: true };
export const predict = ({ b, w, v }, x) => b + w * x + v * Math.max(0, x);
export function fit(y, penalty = 0) {
  const [a, b, c] = y;
  return { b: (a + b + c) / 3, w: (c - a) / (2 + penalty), v: 0 };
}
export function derivative(y, weights) {
  const errors = positions.map((x, i) => predict(weights, x) - y[i]);
  const [left, middle, right] = errors;
  return { b: (left + middle + right) / 3, w: (right - left) / 3, v: right / 3 };
}
export function train(y, epochs, rate, hidden) {
  const weights = fit(y);
  for (let i = 0; i < epochs; i++) {
    const g = derivative(y, weights);
    weights.b -= rate * g.b;
    weights.w -= rate * g.w;
    if (hidden) weights.v -= rate * g.v;
  }
  return weights;
}
export function experiment(stage, params) {
  const { y, penalty, noise, query, epochs, rate, hidden } = params;
  const base = fit(y);
  const model = stage === 0 ? base : stage === 3 ? train(y, epochs, rate, hidden) : fit(y, penalty);
  const residuals = positions.map((x, i) => y[i] - predict(model, x));
  const spread = (2 * noise) / (2 + penalty);
  const bias = model.w - base.w;
  const variance = 1 / 3 + query ** 2 / (2 + penalty);
  return {
    base,
    model,
    residuals,
    spread,
    bias,
    risk: bias ** 2 + spread ** 2,
    mse: residuals.reduce((total, r) => total + r * r, 0) / 3,
    mean: predict(model, query),
    variance,
    test: ((predict(model, -0.5) - 2) ** 2 + (predict(model, 0.5) - 3) ** 2) / 2,
    gradient: derivative(y, model),
  };
}
