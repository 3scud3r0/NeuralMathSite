export const classes = Array.from({ length: 10 }, (_, i) => i);
export const vector = (length, fn = () => 0) => Array.from({ length }, (_, i) => fn(i));
export const argmax = (scores) => scores.indexOf(Math.max(...scores));
export const dot = (u, v) => u.reduce((sum, x, i) => sum + x * v[i], 0);
export const energy = (x) => dot(x, x);
export const imageAt = (data, i) => data.pixels[i].map((value) => value / 16);
export function project(data, image) {
  const centered = image.map((v, i) => v - data.mean[i]);
  return data.basis.map((axis) => dot(axis, centered));
}
export function rebuild(data, coordinates, k) {
  const decoded = data.mean.slice();
  for (let j = 0; j < k; j++) for (let i = 0; i < 64; i++) decoded[i] += coordinates[j] * data.basis[j][i];
  return decoded;
}
export function translate(image, dx) {
  return image.map((_, i) => ((i % 8) - dx < 0 || (i % 8) - dx >= 8 ? 0 : image[i - dx]));
}
export function nearest(data, training, point, k, dims) {
  const neighbors = training
    .map((row, i) => {
      let squared = 0;
      for (let j = 0; j < dims; j++) squared += (row[j] - point[j]) ** 2;
      return { index: i, label: data.labels[i], distance: Math.sqrt(squared) };
    })
    .sort((a, b) => a.distance - b.distance)
    .slice(0, k);
  const scores = vector(10);
  for (const { label } of neighbors) scores[label] += 1 / k;
  return { neighbors, scores, prediction: argmax(scores) };
}

export function softmax(z) {
  const top = Math.max(...z);
  const e = z.map((t) => Math.exp(t - top));
  const total = e.reduce((a, b) => a + b, 0);
  return e.map((v) => v / total);
}

export function bernoulli(data, threshold, alpha) {
  const n = data.sizes[0];
  const counts = vector(10),
    mass = vector(10, () => vector(64));
  for (let i = 0; i < n; i++) {
    const label = data.labels[i];
    counts[label]++;
    data.pixels[i].forEach((v, j) => {
      if (v >= threshold) mass[label][j]++;
    });
  }
  const probabilities = mass.map((row, c) => row.map((m) => (m + alpha) / (counts[c] + 2 * alpha)));
  const prior = counts.map((m) => Math.log(m / n));
  return (image) => {
    const binary = image.map((v) => v * 16 >= threshold);
    const terms = probabilities.map((row) => row.map((p, j) => (binary[j] ? Math.log(p) : Math.log1p(-p))));
    const logits = terms.map((row, c) => row.reduce((sum, x) => sum + x, prior[c]));
    const scores = softmax(logits);
    const [prediction, rival] = [...classes].sort((a, b) => logits[b] - logits[a]);
    const evidence = terms[prediction].map((x, j) => x - terms[rival][j]);
    return {
      scores,
      prediction,
      rival,
      evidence,
      priorOdds: prior[prediction] - prior[rival],
      binary,
      logits,
      probabilities,
      counts,
      mass,
    };
  };
}

export function measure(data, predict, group = 1, dx = 0) {
  const start = data.sizes.slice(0, group).reduce((a, b) => a + b, 0);
  const matrix = vector(10, () => vector(10));
  const results = vector(data.sizes[group], (j) => {
    const index = start + j,
      label = data.labels[index];
    const guess = predict(translate(imageAt(data, index), dx));
    matrix[label][guess]++;
    return { index, label, guess, correct: label === guess };
  });
  const correct = results.filter((r) => r.correct).length;
  return { matrix, results, correct, accuracy: correct / results.length };
}

// McNemar bilateral exato. Neste conjunto n nunca ultrapassa 300.
export function compare(left, right) {
  let wins = 0,
    losses = 0;
  for (let i = 0; i < left.results.length; i++) {
    const a = left.results[i],
      b = right.results[i];
    if (a.index !== b.index) throw new Error('As observações precisam estar pareadas.');
    if (a.correct && !b.correct) losses++;
    if (!a.correct && b.correct) wins++;
  }
  const n = wins + losses;
  let term = 2 ** -n,
    tail = term;
  for (let j = 1; j <= Math.min(wins, losses); j++) {
    term *= (n - j + 1) / j;
    tail += term;
  }
  return { wins, losses, delta: (wins - losses) / left.results.length, p: Math.min(1, 2 * tail) };
}
