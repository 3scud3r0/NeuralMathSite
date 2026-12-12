import { T, D, tokens, labels } from './model.js';

export const num = (v, n = 3) => Number(v.toFixed(n)).toLocaleString('pt-BR', { maximumFractionDigits: n });
export const pct = (v) => num(v * 100, 1) + '%';
export const pp = (v) => num(v * 100, 1) + ' pp';
export const signed = (v) => (v > 0 ? '+' : '') + num(v);
export const stats = (entries) =>
  `<div class="tx-stats">${entries.map(([name, value, caption]) => `<div><small>${name}</small><strong>${value}</strong><span>${caption ?? ''}</span></div>`).join('')}</div>`;
export const range = (key, label, min, max, step, value, display = num(value)) =>
  `<label class="tx-range">${label}<output>${display}</output><input name="${key}" type="range" min="${min}" max="${max}" step="${step}" value="${value}" aria-label="${label}"></label>`;
export const select = (key, label, options, value) =>
  `<label>${label}<select name="${key}">${options.map(([v, title]) => `<option ${v === value ? 'selected' : ''} value="${v}">${title}</option>`).join('')}</select></label>`;
export function probabilityBars(p, target, base) {
  return `<div class="tx-bars">${labels
    .map(
      (label, i) => `<div class="${i === target ? 'true' : ''}">
    <b>${label}</b><div class="tx-track"><i style="width:${100 * p[i]}%"></i>${base ? `<em style="left:${100 * base[i]}%"></em>` : ''}</div>
    <span>${pct(p[i])}</span></div>`,
    )
    .join('')}</div>`;
}

export function heatmap(x, block, row, column) {
  const names = x.map((i) => tokens[i]);
  return `<div class="tx-grid"><small>↓ / →</small>${names.map((token, j) => `<span class="${j === column ? 'chosen' : ''}">${token}</span>`).join('')}
    ${names
      .map(
        (token, i) =>
          `<span class="${i === row ? 'chosen' : ''}">${token}</span>` +
          names
            .map((_, j) => {
              const a = block.a[i * T + j];
              return j > i
                ? '<div class="tx-masked" aria-hidden="true"></div>'
                : `<button data-att="${i},${j}" aria-label="Posição ${i + 1} lê ${j + 1} com peso ${pct(a)}" aria-pressed="${row === i && column === j}" style="--a:${0.04 + Math.sqrt(a) * 0.93};color:${a > 0.32 ? '#0b2630' : '#f0f7ff'}">${a < 0.005 ? '·' : Math.round(a * 100)}</button>`;
            })
            .join(''),
      )
      .join('')}
    </div>`;
}

export function attentionArcs(x, block, row) {
  const pos = (j) => 32 + j * 64;
  return `<svg class="tx-arcs" viewBox="0 0 448 126" role="img" aria-label="Caminhos da posição ${row + 1} para seu prefixo">
    ${Array.from({ length: row + 1 }, (_, j) => {
      const a = block.a[row * T + j],
        h = 48 + Math.abs(j - row) * 4;
      return `<path d="M${pos(row)} 97 C${pos(row)} ${110 - h} ${pos(j)} ${h - 2} ${pos(j)} 27" stroke="#70efda" opacity="${0.15 + 0.85 * Math.sqrt(a)}" stroke-width="${1 + 7 * a}" fill="none"/>`;
    }).join('')}
    ${x
      .map(
        (
          id,
          j,
        ) => `<rect x="${pos(j) - 26}" y="3" width="52" height="24" rx="6" fill="${j <= row ? '#293954' : '#1a243a'}"/>
      <text x="${pos(j)}" y="20" fill="${j <= row ? '#ebf8fc' : '#627088'}">${tokens[id]}</text>`,
      )
      .join('')}
    <rect x="${pos(row) - 28}" y="96" width="56" height="26" rx="6" fill="#84f1d5"/>
    <text x="${pos(row)}" y="114" fill="#142239">${tokens[x[row]]}</text>
    </svg>`;
}

export function dotTrace(block, row, col) {
  const score = block.scores[row * T + col],
    weight = block.a[row * T + col];
  const q = block.q.slice(row * D, (row + 1) * D),
    key = block.key.slice(col * D, (col + 1) * D);
  const terms = q.map((x, i) => x * key[i]);
  const all = block.scores.slice(row * T, row * T + row + 1);
  const m = Math.max(...all),
    z = all.reduce((s, x) => s + Math.exp(x - m), 0);
  return `<div class="tx-dot">
    <div><small>Produto interno</small><b>${num(score * Math.sqrt(D))}</b></div><span>÷ √12</span><div><small>Escore</small><b>${num(score)}</b></div>
    <span>→</span><div><small>Atenção</small><b>${pct(weight)}</b></div></div>
    <details><summary>Conferir os 12 produtos</summary>
    <table><thead><tr><th>Eixo</th><th>Consulta</th><th>Chave</th><th>Produto</th></tr></thead>
    <tbody>${Array.from(terms, (v, i) => `<tr><td>${i + 1}</td><td>${num(q[i])}</td><td>${num(key[i])}</td><td>${num(v)}</td></tr>`).join('')}</tbody></table>
    <p>Some a última coluna e divida por √12. O maior escore da linha é ${num(m)}. Após subtraí-lo de cada escore, a soma das exponenciais é ${num(z)}. A célula selecionada recebe exp(${num(score - m)}) / ${num(z)} ≈ ${num(weight, 5)}. As parcelas visíveis estão arredondadas.</p></details>`;
}
export function curves(history, selected, series) {
  const last = history.at(-1).step || 1;
  const X = (t) => 40 + (410 * t) / last,
    Y = (v) => 180 - v * 152;
  const palette = ['#71efd2', '#cbb4ff', '#ffc078'];
  return `<div class="tx-legend">${series.map(([label], j) => `<span style="--tone:${palette[j]}">${label}</span>`).join('')}</div>
    <svg class="tx-chart" viewBox="0 0 484 214" role="img" aria-label="Métricas durante o treino">
    ${[0, 0.25, 0.5, 0.75, 1].map((v) => `<path d="M40 ${Y(v)}H450" stroke="#354765"/><text x="17" y="${Y(v) + 4}">${v * 100}%</text><text x="${X(last * v)}" y="202">${num(last * v)}</text>`).join('')}
    <path stroke="#bac7df" stroke-dasharray="3 4" d="M${X(selected.step)} 20V180"/>
    ${series
      .map(
        (
          [, fn],
          j,
        ) => `<polyline fill="none" stroke="${palette[j]}" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.6" points="${history.map((f) => X(f.step) + ',' + Y(fn(f))).join(' ')}"/>
      <circle cx="${X(selected.step)}" cy="${Y(fn(selected))}" r="4.8" fill="${palette[j]}" stroke="#131d30" stroke-width="1.6"/>`,
      )
      .join('')}
    </svg>`;
}
export function diverging(values, names, attr = '', selected = -1) {
  const max = Math.max(0.00001, ...values.map(Math.abs));
  return `<div class="tx-diverging">${values
    .map((v, i) => {
      const width = (50 * Math.abs(v)) / max;
      const tag = attr ? 'button' : 'div';
      return `<${tag} ${attr ? `data-${attr}="${i}" aria-pressed="${selected === i}"` : ''}><b>${names[i]}</b>
      <span><i style="background:${v < 0 ? '#ffb57c' : '#78ebd1'};left:${v < 0 ? 50 - width : 50}%;width:${width}%"></i></span><em>${signed(v)}</em></${tag}>`;
    })
    .join('')}</div>`;
}
