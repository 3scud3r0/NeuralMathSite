// Transformer causal de duas camadas. Matrizes em ordem de linhas, sem transposição implícita.
export const names = ['Lia', 'Rui', 'Bia', 'Ivo'];
export const labels = ['sol', 'lua', 'mar', 'flor'];
export const tokens = [...names, ...labels];
export const T = 7,
  D = 12,
  C = 4;
const square = D * D,
  size = T * D,
  scale = 1 / Math.sqrt(D);
export const offset = {
  token: 0,
  position: 8 * D,
  first: 15 * D,
  second: 15 * D + 4 * square,
  readout: 15 * D + 8 * square,
};
export const count = offset.readout + D * C;
const zeros = (n) => new Float64Array(n);

export function generator(seed) {
  let s = seed;
  return () => {
    s = (Math.imul(1664525, s) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}
export function initialize(seed) {
  const random = generator(seed);
  return Float64Array.from(
    { length: count },
    (_, i) => (2 * random() - 1) * (i < offset.first ? 0.35 : Math.sqrt(3 / D)),
  );
}
const permutations = (a) =>
  a.length ? a.flatMap((v) => permutations(a.filter((w) => v !== w)).map((p) => [v, ...p])) : [[]];
export const orders = permutations([0, 1, 2, 3]);
export function odd(a) {
  let parity = 0;
  for (let i = 0; i < a.length; i++) for (let j = 0; j < i; j++) if (a[j] > a[i]) parity ^= 1;
  return parity === 1;
}
export function example(mapping, order, slot) {
  const query = order[slot];
  return { x: [...order.slice(0, 3).flatMap((id) => [id, mapping[id] + 4]), query], y: mapping[query], slot };
}
export const sets = { train: [], held: [], first: [], matched: [] };
for (const mapping of orders)
  for (const order of orders)
    for (let slot = 0; slot < 3; slot++) {
      const row = example(mapping, order, slot);
      if (odd(mapping)) sets.held.push(row);
      else {
        sets.train.push(row);
        if (slot === 0) sets.first.push(row);
        // Uma consulta por contexto. A cada dicionário, avance uma posição na escala.
        const context = Math.floor((sets.train.length - 1) / 3);
        if (slot === ((context % 24) + Math.floor(context / 24)) % 3) sets.matched.push(row);
      }
    }
export function softmax(logits) {
  const max = Math.max(...logits);
  const p = Float64Array.from(logits, (x) => Math.exp(x - max));
  const z = p.reduce((s, x) => s + x, 0);
  return p.map((v) => v / z);
}
function linear(x, w, k, out) {
  for (let i = 0; i < size; i += D)
    for (let j = 0; j < D; j++) {
      let s = 0;
      for (let r = 0; r < D; r++) s += x[i + r] * w[k + r * D + j];
      out[i + j] = s;
    }
}
function backwardLinear(x, w, k, dy, dx, g) {
  for (let i = 0; i < size; i += D)
    for (let r = 0; r < D; r++) {
      let s = 0;
      for (let j = 0; j < D; j++) {
        const p = k + r * D + j;
        s += dy[i + j] * w[p];
        g[p] += dy[i + j] * x[i + r];
      }
      dx[i + r] += s;
    }
}
function block(x, w, k, off, uniform) {
  const r = zeros(T),
    normalized = zeros(size);
  for (let i = 0; i < T; i++) {
    let sum = 0;
    for (let j = 0; j < D; j++) sum += x[i * D + j] ** 2;
    r[i] = 1 / Math.sqrt(sum / D + 1e-5);
    for (let j = 0; j < D; j++) normalized[i * D + j] = x[i * D + j] * r[i];
  }
  const q = zeros(size),
    key = zeros(size),
    v = zeros(size);
  linear(normalized, w, k, q);
  linear(normalized, w, k + square, key);
  linear(normalized, w, k + 2 * square, v);
  const a = zeros(T * T),
    scores = zeros(T * T),
    mix = zeros(size);
  for (let i = 0; i < T; i++) {
    let max = -Infinity;
    for (let j = 0; j <= i; j++) {
      let s = 0;
      for (let h = 0; h < D; h++) s += q[i * D + h] * key[j * D + h];
      scores[i * T + j] = uniform ? 0 : s * scale;
      max = Math.max(max, scores[i * T + j]);
    }
    let z = 0;
    for (let j = 0; j <= i; j++) z += a[i * T + j] = Math.exp(scores[i * T + j] - max);
    for (let j = 0; j <= i; j++) {
      const weight = (a[i * T + j] /= z);
      for (let h = 0; h < D; h++) mix[i * D + h] += weight * v[j * D + h];
    }
  }
  const update = zeros(size);
  if (!off) linear(mix, w, k + 3 * square, update);
  const out = x.map((u, i) => u + update[i]);
  return { r, normalized, q, key, v, scores, a, mix, update, out };
}
export function forward(w, x, { off = 0, uniform = 0, patch, temperature = 1 } = {}) {
  const embedding = zeros(size);
  for (let i = 0; i < T; i++)
    for (let j = 0; j < D; j++) embedding[i * D + j] = w[x[i] * D + j] + w[offset.position + i * D + j];
  const first = block(embedding, w, offset.first, off === 1, uniform === 1);
  if (patch) first.out.set(patch.value, patch.index * D);
  const second = block(first.out, w, offset.second, off === 2, uniform === 2);
  const logits = zeros(C);
  for (let i = 0; i < D; i++)
    for (let c = 0; c < C; c++) logits[c] += second.out[size - D + i] * w[offset.readout + i * C + c];
  const p = softmax(logits.map((u) => u / temperature));
  return { embedding, first, second, logits, p, guess: p.indexOf(Math.max(...p)) };
}
function backwardBlock(b, w, k, dy, g) {
  const { r, normalized, q, key, v, a, mix } = b;
  const dm = zeros(size),
    dq = zeros(size),
    dk = zeros(size),
    dv = zeros(size);
  backwardLinear(mix, w, k + 3 * square, dy, dm, g);
  const da = zeros(T);
  for (let i = 0; i < T; i++) {
    let center = 0;
    for (let j = 0; j <= i; j++) {
      let s = 0;
      for (let h = 0; h < D; h++) {
        s += dm[i * D + h] * v[j * D + h];
        dv[j * D + h] += a[i * T + j] * dm[i * D + h];
      }
      da[j] = s;
      center += a[i * T + j] * s;
    }
    for (let j = 0; j <= i; j++) {
      const ds = a[i * T + j] * (da[j] - center) * scale;
      for (let h = 0; h < D; h++) {
        dq[i * D + h] += ds * key[j * D + h];
        dk[j * D + h] += ds * q[i * D + h];
      }
    }
  }
  const dn = zeros(size);
  backwardLinear(normalized, w, k, dq, dn, g);
  backwardLinear(normalized, w, k + square, dk, dn, g);
  backwardLinear(normalized, w, k + 2 * square, dv, dn, g);
  const dx = dy.slice();
  for (let i = 0; i < T; i++) {
    let proj = 0;
    for (let j = 0; j < D; j++) proj += normalized[i * D + j] * dn[i * D + j];
    for (let j = 0; j < D; j++) dx[i * D + j] += r[i] * (dn[i * D + j] - (normalized[i * D + j] * proj) / D);
  }
  return dx;
}
export function crossEntropy(logits, y) {
  const m = Math.max(...logits);
  return m - logits[y] + Math.log(logits.reduce((s, v) => s + Math.exp(v - m), 0));
}
export function accumulate(w, row, g) {
  const f = forward(w, row.x);
  const dy = zeros(size);
  for (let i = 0; i < D; i++)
    for (let c = 0; c < C; c++) {
      const delta = f.p[c] - Number(c === row.y);
      const idx = offset.readout + i * C + c;
      dy[size - D + i] += w[idx] * delta;
      g[idx] += f.second.out[size - D + i] * delta;
    }
  const d1 = backwardBlock(f.second, w, offset.second, dy, g);
  const dx = backwardBlock(f.first, w, offset.first, d1, g);
  for (let i = 0; i < T; i++)
    for (let j = 0; j < D; j++) {
      g[row.x[i] * D + j] += dx[i * D + j];
      g[offset.position + i * D + j] += dx[i * D + j];
    }
  return crossEntropy(f.logits, row.y);
}
export function evaluate(w, rows, options) {
  const bySlot = [0, 0, 0],
    totals = [0, 0, 0];
  let loss = 0,
    correct = 0;
  for (const row of rows) {
    const f = forward(w, row.x, options);
    const ok = Number(f.guess === row.y);
    loss += crossEntropy(f.logits, row.y);
    correct += ok;
    bySlot[row.slot] += ok;
    totals[row.slot]++;
  }
  return {
    loss: loss / rows.length,
    accuracy: correct / rows.length,
    correct,
    n: rows.length,
    bySlot: bySlot.map((v, i) => (totals[i] ? v / totals[i] : null)),
  };
}
export const defaults = { seed: 42, mode: 'train', steps: 240, rate: 0.012, batch: 32 };
export function train(config = defaults, callback) {
  const { seed, mode, steps, rate, batch } = config,
    rows = sets[mode];
  const w = initialize(seed),
    rng = generator(seed + 91),
    m = zeros(count),
    v = zeros(count),
    g = zeros(count);
  const history = [];
  for (let step = 0; step <= steps; step++) {
    if (step > 0) {
      g.fill(0);
      for (let i = 0; i < batch; i++) accumulate(w, rows[Math.floor(rng() * rows.length)], g);
      const c1 = 1 - 0.9 ** step,
        c2 = 1 - 0.999 ** step;
      for (let j = 0; j < count; j++) {
        const d = g[j] / batch;
        m[j] = 0.9 * m[j] + 0.1 * d;
        v[j] = 0.999 * v[j] + 0.001 * d * d;
        w[j] -= (rate * (m[j] / c1)) / (Math.sqrt(v[j] / c2) + 1e-8);
      }
    }
    if (step % 24 === 0 || step === steps) {
      const frame = { step, w: w.slice(), seen: evaluate(w, rows), held: evaluate(w, sets.held) };
      history.push(frame);
      callback?.(frame);
    }
  }
  return history;
}

export function intervention(w, row, otherSlot) {
  const altered = row.x.slice(),
    a = 2 * row.slot + 1,
    b = 2 * otherSlot + 1;
  [altered[a], altered[b]] = [altered[b], altered[a]];
  const clean = forward(w, row.x),
    changed = forward(w, altered);
  const rival = altered[a] - 4;
  const margin = (f) => f.logits[row.y] - f.logits[rival];
  const gap = margin(clean) - margin(changed);
  const restored = Array.from({ length: T }, (_, index) => {
    const value = clean.first.out.slice(index * D, (index + 1) * D);
    const patched = forward(w, altered, { patch: { index, value } });
    const delta = margin(patched) - margin(changed);
    return { margin: margin(patched), delta, ratio: Math.abs(gap) < 1e-6 ? null : delta / gap, p: patched.p };
  });
  return {
    altered,
    clean,
    changed,
    rival,
    cleanMargin: margin(clean),
    changedMargin: margin(changed),
    gap,
    restored,
  };
}
