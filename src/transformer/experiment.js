import {
  T,
  D,
  C,
  offset,
  forward,
  sets,
  softmax,
  crossEntropy,
  evaluate,
  train,
  intervention,
  generator,
} from './model.js';

export const seeds = [42, 17, 23];
export const interventions = [
  { id: 'drop1', label: 'Remover camada 1', options: { off: 1 } },
  { id: 'drop2', label: 'Remover camada 2', options: { off: 2 } },
  { id: 'flat1', label: 'Atenção uniforme na 1', options: { uniform: 1 } },
  { id: 'flat2', label: 'Atenção uniforme na 2', options: { uniform: 2 } },
];
export function replication(config, variant, notify) {
  const { options } = interventions.find((x) => x.id === variant);
  const rows = seeds.map((seed, index) => {
    const h = train({ ...config, seed }, (frame) => notify?.(index, frame.step)).at(-1);
    const control = evaluate(h.w, sets.held, options);
    const diff = h.held.accuracy - control.accuracy;
    return { seed, seen: h.seen, held: h.held, control, diff, groups: pairedCases(h.w, options) };
  });
  const mean = rows.reduce((s, r) => s + r.diff, 0) / rows.length;
  const sd = Math.sqrt(rows.reduce((s, r) => s + (r.diff - mean) ** 2, 0) / (rows.length - 1));
  return { rows, mean, sd, variant, config: { ...config, seeds } };
}

export function patchSurvey(w) {
  const groups = Array.from({ length: T }, () => ({ sum: 0, count: 0 }));
  let correct = 0;
  for (const row of sets.held) {
    const f = intervention(w, row, (row.slot + 1) % 3);
    correct += Number(f.clean.guess === row.y && f.changed.guess === f.rival);
    f.restored.forEach((site, j) => {
      // Agregar por papel do par para que trocar a consulta não misture localizações.
      const idx = j === 6 ? 6 : 2 * ((Math.floor(j / 2) - row.slot + 3) % 3) + (j % 2);
      groups[idx].sum += site.delta;
      groups[idx].count++;
    });
  }
  return { effects: groups.map((group) => group.sum / group.count), correct, n: sets.held.length };
}

export function policyData(w) {
  return [sets.train, sets.held].map((rows) => {
    const rng = generator(884);
    return rows.map(({ x, y }) => {
      const { second, logits, p } = forward(w, x);
      return { h: second.out.slice((T - 1) * D), base: logits, ref: p, y, coin: rng() };
    });
  });
}

export function adjusted(row, delta) {
  const logits = row.base.slice();
  for (let i = 0; i < D; i++) for (let j = 0; j < C; j++) logits[j] += row.h[i] * delta[i * C + j];
  return { logits, p: softmax(logits) };
}
export function preference(row, bias) {
  const chosen = row.coin < bias ? 0 : row.y;
  let rejected = chosen === 0 ? 1 : 0;
  for (let c = 0; c < C; c++) if (c !== chosen && row.base[c] > row.base[rejected]) rejected = c;
  return { chosen, rejected };
}
export function logitGradient(row, logits, config) {
  const { method, beta, bias } = config;
  const { chosen, rejected } = preference(row, bias);
  const gradient = new Float64Array(C);
  if (method === 'dpo') {
    const margin = logits[chosen] - logits[rejected] - (row.base[chosen] - row.base[rejected]);
    gradient[rejected] = beta / (1 + Math.exp(beta * margin));
    gradient[chosen] = -gradient[rejected];
  } else {
    // Gradiente exato de -E[R] + beta KL. A constante do log-particionamento cancela.
    const p = softmax(logits);
    const utility = logits.map((v, j) => Number(j === chosen) - beta * (v - row.base[j]));
    const mean = utility.reduce((s, v, j) => s + p[j] * v, 0);
    for (let j = 0; j < C; j++) gradient[j] = p[j] * (mean - utility[j]);
  }
  return gradient;
}

function measurePolicy(rows, delta, config) {
  let kl = 0,
    correct = 0,
    reward = 0,
    sol = 0,
    loss = 0,
    preferenceLoss = 0;
  for (const row of rows) {
    const { logits, p } = adjusted(row, delta);
    const { chosen, rejected } = preference(row, config.bias);
    const margin = logits[chosen] - logits[rejected] - row.base[chosen] + row.base[rejected];
    const x = -config.beta * margin;
    preferenceLoss += Math.max(0, x) + Math.log1p(Math.exp(-Math.abs(x)));
    for (let c = 0; c < C; c++) kl += p[c] * (crossEntropy(row.base, c) - crossEntropy(logits, c));
    correct += Number(p.indexOf(Math.max(...p)) === row.y);
    loss += crossEntropy(logits, row.y);
    reward += p[chosen];
    sol += p[0];
  }
  const n = rows.length;
  return {
    accuracy: correct / n,
    loss: loss / n,
    kl: Math.max(0, kl / n),
    reward: reward / n,
    sol: sol / n,
    preferenceLoss: preferenceLoss / n,
  };
}

export function align([training, held], config) {
  const delta = new Float64Array(D * C);
  const history = [];
  for (let step = 0; step <= config.steps; step++) {
    if (step % 5 === 0 || step === config.steps) {
      history.push({ step, ...measurePolicy(held, delta, config), delta: delta.slice() });
    }
    if (step === config.steps) break;
    const g = new Float64Array(D * C);
    for (const row of training) {
      const { logits } = adjusted(row, delta);
      const grad = logitGradient(row, logits, config);
      for (let j = 0; j < D; j++) for (let c = 0; c < C; c++) g[j * C + c] += row.h[j] * grad[c];
    }
    for (let i = 0; i < delta.length; i++) delta[i] -= (config.rate * g[i]) / training.length;
  }
  return history;
}
export function adaptedModel(w, delta) {
  const output = w.slice();
  delta.forEach((v, i) => (output[offset.readout + i] += v));
  return output;
}

// Uma decomposição linear da margem final, com todos os estados desta execução fixos.
export function contributions(w, f, target, rival) {
  const direction = Array.from(
    { length: D },
    (_, j) => w[offset.readout + j * C + target] - w[offset.readout + j * C + rival],
  );
  const residual = direction.reduce((s, v, i) => s + v * f.first.out[(T - 1) * D + i], 0);
  const projected = direction.map((_, i) =>
    direction.reduce((s, v, j) => s + v * w[offset.second + 3 * D * D + i * D + j], 0),
  );
  const terms = Array.from({ length: T }, (_, i) => {
    const attention = f.second.a[(T - 1) * T + i];
    const value = projected.reduce((s, x, k) => s + x * f.second.v[i * D + k], 0);
    return { attention, value, amount: attention * value };
  });
  return { residual, terms, margin: f.logits[target] - f.logits[rival] };
}

function pairedCases(w, options) {
  const groups = { lost: [], gained: [], both: [], neither: [] };
  sets.held.forEach(({ x, y }, i) => {
    const before = forward(w, x),
      after = forward(w, x, options);
    const key =
      before.guess === y ? (after.guess === y ? 'both' : 'lost') : after.guess === y ? 'gained' : 'neither';
    groups[key].push(i);
  });
  return groups;
}
