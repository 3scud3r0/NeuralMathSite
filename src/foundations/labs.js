export const fmt = (x) =>
  Number.isFinite(x) ? x.toLocaleString('pt-BR', { maximumFractionDigits: 6 }) : 'fora da faixa';
const repeat = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('');
const mint = '#6cf0d1',
  violet = '#b5a7ff',
  gold = '#ffcb86';
const text = (x, y, s, color = '#f1f4ff', size = 14) =>
  `<text x="${x}" y="${y}" text-anchor="middle" font-size="${size}" fill="${color}">${s}</text>`;
const dot = (x, y, color, r = 11) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${color}"/>`;
const rect = (x, y, w, h, color) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="${color}"/>`;
const line = (x, y, X, Y, c = '#546489') =>
  `<path d="M${x} ${y} L${X} ${Y}" stroke="${c}" stroke-width="1.5"/>`;
const bar = (y, label, p, c) =>
  text(25, y + 13, label) +
  rect(50, y, 210, 16, '#344158') +
  rect(50, y, 210 * p, 16, c) +
  text(307, y + 13, fmt(+(p * 100).toFixed(2)) + '%', c, 12);
export function scene(unit, values) {
  const [a, b, c, u] = values,
    y = unit.calc(...values);
  let drawing = '',
    note = '';
  switch (unit.id) {
    case 'contar':
    case 'somar': {
      const row = (n, cy, color, offset = 0) =>
        repeat(n, (i) => {
          const x = 175 + (i - (n - 1) / 2) * 32;
          return dot(x, cy, color, 13) + text(x, cy + 4, i + offset + 1, '#13253e', 12);
        });
      drawing = row(a, b === undefined ? 84 : 60, mint) + row(b ?? 0, 110, violet, a);
      if (y === 0) drawing = text(175, 83, 'Sem fichas', mint, 19);
      note = b === undefined ? y + ' fichas numeradas' : a + ' na primeira e ' + b + ' na segunda';
      break;
    }
    case 'subtrair': {
      const X = (x) => 175 + x * 17;
      drawing =
        line(18, 95, 332, 95) +
        repeat(19, (i) => line(X(i - 9), 89, X(i - 9), 101) + text(X(i - 9), 119, i - 9, undefined, 11));
      drawing +=
        line(X(a), 60, X(y), 60, violet) +
        dot(X(a), 60, violet, 5) +
        line(X(y), 60, X(y), 95, mint) +
        dot(X(y), 95, mint, 6) +
        text(175, 32, 'Partida ' + a + '   ·   recuo ' + b);
      note = y < 0 ? 'Faltam ' + -y + ' fotos' : y === 0 ? 'Meta atingida' : 'Excesso de ' + y + ' fotos';
      break;
    }
    case 'grupos':
    case 'dividir': {
      const divide = unit.id === 'dividir',
        n = divide ? a : y,
        w = divide ? b : a,
        h = Math.ceil(n / (w || 1)),
        size = Math.min(21, 112 / (h || 1));
      const across = divide ? Math.ceil(h / 6) : 1;
      drawing = repeat(n, (i) => {
        const j = Math.floor(i / w),
          col = i % w;
        const pitch = across > 1 ? 18 : size;
        return rect(
          175 + (col - (w - 1) / 2) * 30 - 10 + (Math.floor(j / 6) - (across - 1) / 2) * 78,
          18 + (j % 6) * pitch,
          20,
          pitch - 2,
          divide && j === y ? gold : j % 2 ? mint : violet,
        );
      });
      if (!n) drawing = text(175, 85, 'Grade vazia');
      note = divide
        ? y + ' lotes completos · ' + (a % b) + ' imagens soltas'
        : b + ' linhas de ' + a + ' pontos';
      break;
    }
    case 'programa':
      drawing = [a, b]
        .map(
          (v, j) =>
            dot(110 + j * 130, 60, v ? gold : '#384568', 26) +
            text(110 + j * 130, 67, v, v ? '#122239' : 'white', 20) +
            text(110 + j * 130, 114, 'Peso ' + (2 - j)),
        )
        .join('');
      note = 'Padrão ' + a + b + ' em binário';
      break;
    case 'fracao':
      drawing =
        repeat(a, (i) => rect(23 + (i * 304) / a, 34, 304 / a - 3, 50, i < b ? mint : '#414d72')) +
        text(175, 118, b + ' de ' + a + ' partes');
      note = 'Parcela colorida · ' + fmt(y * 100) + '%';
      break;
    case 'potencia':
    case 'exponencial': {
      const power = unit.id === 'potencia',
        values = Array.from({ length: 8 }, (_, i) => (power ? a ** (i - 3) : Math.exp(a + i - 3)));
      const max = Math.max(...values);
      drawing =
        values
          .map((v, i) => {
            const height = (90 * v) / max;
            return (
              rect(23 + 39 * i, 116 - height, 28, height, i === b + 3 ? mint : '#837ed6') +
              text(37 + 39 * i, 133, i - 3, i === b + 3 ? mint : undefined, 12)
            );
          })
          .join('') +
        text(
          175,
          16,
          power ? 'Base ' + a + ' · varie o expoente' : 'Nota inicial ' + a + ' · varie o incremento',
        );
      note = power ? 'Expoente ' + b : 'Razão entre pesos ≈ ' + fmt(Math.exp(b));
      break;
    }
    case 'softmax':
    case 'mistura': {
      const m = Math.max(a, b),
        x = Math.exp(a - m),
        p = x / (x + Math.exp(b - m));
      drawing = bar(27, 'A', p, mint) + bar(66, 'B', 1 - p, violet);
      if (unit.id === 'softmax') {
        const ordinary = Math.exp(a + c) / (Math.exp(a + c) + Math.exp(b + c));
        drawing += text(175, 122, 'Notas ajustadas   ' + (a - m) + '   e   ' + (b - m));
        note = 'Notas ' + (a + c) + ' e ' + (b + c) + ' · cálculo direto ' + fmt(ordinary);
      } else {
        drawing += text(175, 122, 'Parcelas   ' + fmt(p * c) + '   +   ' + fmt((1 - p) * u));
        note = 'Pesos de A e B · saída em graus';
      }
      break;
    }
  }
  const result = fmt(y);
  return {
    note,
    result,
    svg: `<svg viewBox="0 0 350 155" role="img" aria-label="${note}. Resultado ${result}">${drawing}</svg>`,
  };
}
export function bindLab(root, u, onChange) {
  const sliders = [...root.querySelectorAll('[data-nm-input]')];
  const el = (s) => root.querySelector(s);
  let saved;
  function values() {
    return sliders.map((s) => s.valueAsNumber);
  }
  function update() {
    if (u.id === 'fracao') sliders[1].max = sliders[0].value;
    sliders.forEach((s) => (s.previousElementSibling.value = s.value));
    const { note, result, svg } = scene(u, values());
    el('.nm-figure').innerHTML = svg;
    el('.nm-result').textContent = result;
    el('.nm-caption').textContent = note;
    el('.nm-compare').textContent = saved
      ? 'Antes · ' + saved.note + ' → ' + saved.result + '   /   Agora → ' + result
      : '';
    onChange(values());
  }
  sliders.forEach((s) => (s.oninput = update));
  el('[data-pin-lab]').onclick = () => {
    saved = scene(u, values());
    update();
  };
  el('[data-reset-lab]').onclick = () => {
    if (u.id === 'fracao') sliders[1].max = 10;
    sliders.forEach((s, i) => (s.value = u.controls[i][3]));
    saved = null;
    update();
  };
  update();
  return values;
}
