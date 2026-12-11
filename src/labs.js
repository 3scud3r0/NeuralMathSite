const format = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 2 });
export const number = (value) => format.format(Math.abs(value) < 1e-9 ? 0 : value);
const pair = (values) => `(${values.map(number).join('; ')})`;
const radians = (degrees) => degrees * Math.PI / 180;
const unit = (degrees) => [Math.cos(radians(degrees)), Math.sin(radians(degrees))];
const dot = (a, b) => a.reduce((sum, value, i) => sum + value * b[i], 0);
const multiply = (matrix, vector) => matrix.map(row => dot(row, vector));
const range = (count, fn) => Array.from({ length: count }, (_, i) => fn(i));
const scale = (vector, factor) => vector.map(value => value * factor);
const control = (key, title, min, max, step, value, color = '') => ({ key, title, min, max, step, value, color });
const square = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
const cross = [[0, 0], [1, 0], [0, 1]];

function plane(limit = 5, spacing = 1) {
  const width = 560;
  const height = 300;
  const factor = 120 / limit;
  const point = ([x, y]) => [width / 2 + x * factor, height / 2 - y * factor];
  const coords = (p) => point(p).join(',');
  const fromSvg = (x, y) => [(x - width / 2) / factor, (height / 2 - y) / factor];
  const xLimit = Math.floor(((width / 2 - 12) / factor) / spacing);
  const yLimit = Math.floor(((height / 2 - 12) / factor) / spacing);
  let grid = '';
  for (let i = -xLimit; i <= xLimit; i++) {
    const [x] = point([i * spacing, 0]);
    grid += `<path d="M${x} 0V${height}" class="${i ? 'grid-line' : 'axis'}"/>`;
    if (i && i % Math.ceil(21 / (factor * spacing)) === 0) grid += `<text x="${x}" y="165" class="tick" text-anchor="middle">${number(i * spacing)}</text>`;
  }
  for (let i = -yLimit; i <= yLimit; i++) {
    const [, y] = point([0, i * spacing]);
    grid += `<path d="M0 ${y}H${width}" class="${i ? 'grid-line' : 'axis'}"/>`;
    if (i && i % Math.ceil(21 / (factor * spacing)) === 0) grid += `<text x="269" y="${y + 3}" class="tick" text-anchor="end">${number(i * spacing)}</text>`;
  }

  return {
    fromSvg,
    handle: (p, key, color = 'violet') => `<circle cx="${point(p)[0]}" cy="${point(p)[1]}" r="9"
      class="plot-handle ${color}" data-grab="${key}"/>`,
    line: (a, b, cls = '') => `<path d="M${coords(a)}L${coords(b)}" class="${cls}"/>`,
    path: (points, cls, close = false) => `<path d="M${points.map(coords).join('L')}${close ? 'Z' : ''}" class="${cls}"/>`,
    circle: (p, cls, size = 4) => `<circle cx="${point(p)[0]}" cy="${point(p)[1]}" r="${size}" class="${cls}"/>`,
    label: (p, label, cls = '') => `<text x="${point(p)[0] + 6}" y="${point(p)[1] - 9}" class="plot-label ${cls}">${label}</text>`,
    arrow(a, b, cls, label = '', labelOffset = 0) {
      const [x, y] = point(b);
      const [x0, y0] = point(a);
      const angle = Math.atan2(y - y0, x - x0);
      const head = [angle + 0.47, angle - 0.47].map(t => [x - 11 * Math.cos(t), y - 11 * Math.sin(t)]);
      const shape = Math.hypot(x - x0, y - y0) < 2
        ? this.circle(b, cls, 4)
        : `<path d="M${x0},${y0}L${x},${y}M${head[0]}L${x},${y}L${head[1]}" class="plot-arrow ${cls}"/>`;
      return shape + (label ? this.label([b[0], b[1] + labelOffset / factor], label, cls) : '');
    },
    svg: (body, description) => `<svg viewBox="0 0 ${width} ${height}" role="img" aria-label="${description}">${grid}<text x="542" y="142" class="axis-label">x</text><text x="291" y="16" class="axis-label">y</text>${body}</svg>`,
  };
}

function vectorPlot({ ux, uy, vx, vy }) {
  const u = [ux, uy];
  const v = [vx, vy];
  const normU = Math.hypot(...u);
  const normV = Math.hypot(...v);
  const inner = dot(u, v);
  const cosine = normU && normV ? Math.max(-1, Math.min(1, inner / (normU * normV))) : null;
  const chart = plane(5);
  const origin = [0, 0];
  const guide = (p, cls) => chart.path([[0, p[1]], p, [p[0], 0]], cls);
  let arc = '';
  if (cosine !== null) {
    const a = Math.atan2(uy, ux);
    const b = Math.atan2(vy, vx);
    const delta = Math.atan2(Math.sin(b - a), Math.cos(b - a));
    const radius = Math.min(1.15, normU * .65, normV * .65);
    const points = range(21, i => {
      const t = a + delta * i / 20;
      return [radius * Math.cos(t), radius * Math.sin(t)];
    });
    if (Math.abs(delta) > .025) arc = chart.path(points, 'angle') + chart.label(points[10], 'θ');
  }
  return {
    graph: chart.svg(guide(u, 'violet dashed') + guide(v, 'mint dashed') + arc
      + chart.arrow(origin, u, 'violet', `u ${pair(u)}`)
      + chart.arrow(origin, v, 'mint', `v ${pair(v)}`, Math.hypot(ux - vx, uy - vy) < 1 ? -26 : 0)
      + chart.circle(origin, 'origin', 3.5) + chart.handle(u, 'u') + chart.handle(v, 'v', 'mint'), `Vetores u ${pair(u)} e v ${pair(v)} no plano cartesiano`),
    stats: [
      ['NORMA L1 DE U', number(Math.abs(ux) + Math.abs(uy)), 'Norma'],
      ['NORMA L2 DE U', number(normU), 'Norma'],
      ['PRODUTO INTERNO', number(inner), 'Produto interno'],
      ['COSSENO', cosine === null ? 'Indefinido' : number(cosine), 'Similaridade por cosseno'],
    ],
    interaction: { instruction: 'Arraste as pontas de u e v no plano.', at(key, x, y) {
      const [a, b] = chart.fromSvg(x, y);
      return { [key + 'x']: a, [key + 'y']: b };
    } },
    note: cosine === null ? 'O cosseno fica indefinido quando um comprimento é zero.' : `Ângulo entre as setas: ${number(Math.acos(cosine) * 180 / Math.PI)}°.`,
  };
}

function matrixPlot(matrix, variant) {
  const chart = plane(4);
  const transformed = (points) => points.map(point => multiply(matrix, point));
  let grid = '';
  for (let i = -2; i <= 2; i++) {
    grid += chart.path(transformed([[i, -2], [i, 2]]), 'transformed-grid');
    grid += chart.path(transformed([[-2, i], [2, i]]), 'transformed-grid');
  }
  const handles = variant === 'shear' ? [2] : variant === 'rotation' ? [1] : [1, 2];
  return {
    interaction: { instruction: 'Arraste a ponta do eixo transformado.', at(key, x, y) {
      const [a, b] = chart.fromSvg(x, y);
      if (variant === 'rotation') return { theta: Math.atan2(b, a) * 180 / Math.PI };
      if (variant === 'shear') return { k: a };
      return key === '1' ? { x: a } : { y: b };
    } },
    graph: chart.svg(chart.path(square, 'original', true) + grid
      + chart.path(transformed(square), 'region violet', true)
      + chart.arrow(cross[0], multiply(matrix, cross[1]), 'violet', 'Ae₁')
      + chart.arrow(cross[0], multiply(matrix, cross[2]), 'mint', 'Ae₂')
      + handles.map(key => chart.handle(multiply(matrix, cross[key]), String(key), key === 1 ? 'violet' : 'mint')).join(''), 'Malha e quadrado transformados'),
    stats: [
      ['1ª LINHA', pair(matrix[0])], ['2ª LINHA', pair(matrix[1])],
      ['IMAGEM DE (2; 1)', pair(multiply(matrix, [2, 1]))],
      ['DETERMINANTE', number(matrix[0][0] * matrix[1][1] - matrix[0][1] * matrix[1][0])],
    ],
  };
}

function eigenPlot({ theta, stretching }) {
  const chart = plane(3);
  const q = unit(theta);
  const aq = multiply([[stretching, 0], [0, 1]], q);
  const collinear = Math.abs(q[0] * aq[1] - q[1] * aq[0]) < 1e-8;
  return {
    graph: chart.svg(chart.line(scale(q, -3), scale(q, 3), 'violet dashed')
      + chart.arrow([0, 0], aq, 'mint', 'Aq', -15)
      + chart.arrow([0, 0], q, 'violet', 'q') + chart.handle(q, 'angle'), 'Direção original e direção transformada'),
    interaction: { instruction: 'Arraste a direção inicial q.', at(_key, x, y) {
      const [a, b] = chart.fromSvg(x, y);
      return { theta: Math.atan2(b, a) * 180 / Math.PI };
    } },
    stats: [['DIREÇÃO', `${theta}°`], ['IMAGEM Aq', pair(aq)], ['MESMA RETA?', collinear ? 'Sim' : 'Não', 'Autovetor'], ['FATOR λ', collinear ? number(dot(q, aq)) : '—', 'Autovalor']],
  };
}

function svdPlot({ theta, inputAngle, major, minor }) {
  const chart = plane(4);
  const [c, s] = unit(theta);
  const rotation = [[c, -s], [s, c]];
  const inputAxes = [unit(inputAngle), unit(inputAngle + 90)];
  const transform = v => multiply(rotation, [major * dot(v, inputAxes[0]), minor * dot(v, inputAxes[1])]);
  const ellipse = range(65, i => transform(unit(i * 360 / 64)));
  return {
    graph: chart.svg(chart.path(range(65, i => unit(i * 360 / 64)), 'original', true)
      + chart.path(ellipse, 'region violet', true)
      + chart.arrow([0, 0], multiply(rotation, [major, 0]), 'violet', 'σ₁u₁')
      + chart.arrow([0, 0], multiply(rotation, [0, minor]), 'mint', 'σ₂u₂')
      + chart.circle(transform([1, 0]), 'origin', 5) + chart.label(transform([1, 0]), 'Ae₁', 'mint'),
    'Círculo unitário transformado por rotações e escalas singulares'),
    stats: [['ESCALA σ₁', number(major), 'SVD'], ['ESCALA σ₂', number(minor), 'SVD'],
      ['IMAGEM DE e₁', pair(transform([1, 0]))], ['POSTO', minor > 0 ? '2' : '1']],
    note: 'Gire a base de entrada V e observe o ponto Ae₁, imagem de (1, 0). A elipse toda se mantém, porque o círculo contém todas as direções. Quando σ₂ zera, a elipse vira um segmento.',
  };
}

function pcaPlot({ theta, noise }) {
  const chart = plane(4);
  const primary = unit(35);
  const secondary = [-primary[1], primary[0]];
  const points = [-2.5, -1.5, -.5, .5, 1.5, 2.5].flatMap(x =>
    [-noise, noise].map(y => primary.map((value, i) => x * value + y * secondary[i])));
  const q = unit(theta);
  const scores = points.map(p => dot(p, q));
  const variance = scores.reduce((sum, z) => sum + z * z, 0) / points.length;
  const total = points.reduce((sum, p) => sum + dot(p, p), 0) / points.length;
  const pointsPlot = points.map((p, i) => {
    const projected = scale(q, scores[i]);
    return chart.line(p, projected, 'violet dashed')
      + chart.circle(p, 'violet') + chart.circle(projected, 'mint', 3);
  }).join('');
  return {
    graph: chart.svg(chart.line(scale(q, -4), scale(q, 4), 'axis-direction') + pointsPlot
      + chart.handle(scale(q, 3.6), 'direction', 'mint'), 'Pontos e suas projeções sobre uma reta variável'),
    stats: [['DIREÇÃO', `${theta}°`], ['VARIÂNCIA CAPTURADA', number(variance), 'PCA'], ['PROPORÇÃO', `${number(100 * variance / total)}%`], ['ERRO QUADRÁTICO MÉDIO', number(total - variance)]],
    interaction: { instruction: 'Gire a reta pela ponta verde.', at(_key, x, y) {
      const [a, b] = chart.fromSvg(x, y);
      const angle = Math.atan2(b, a) * 180 / Math.PI;
      return { theta: angle < 0 ? angle + 180 : angle };
    } },
    note: 'Busque o ângulo de maior variância capturada. As linhas tracejadas mostram o erro de reconstrução.',
  };
}

function derivativePlot({ x, h }) {
  const chart = plane(9);
  const a = [x, x * x];
  const b = [x + h, (x + h) ** 2];
  return {
    graph: chart.svg(chart.path(range(81, i => { const t = -3 + i * .075; return [t, t * t]; }), 'curve violet')
      + chart.line([x - 2, a[1] - 4 * x], [x + 2, a[1] + 4 * x], 'mint curve')
      + chart.path([a, [b[0], a[1]], b, a], 'violet dashed')
      + chart.handle(a, 'x') + chart.handle(b, 'h', 'mint'), 'Parábola com reta tangente e triângulo secante'),
    interaction: { instruction: 'Arraste o ponto roxo para mudar x ou o verde para mudar h.', at(key, px, py) {
      const [nextX] = chart.fromSvg(px, py);
      return key === 'x' ? { x: nextX } : { h: nextX - x };
    } },
    stats: [['VALOR DE x', number(x)], ['DESLOCAMENTO h', number(h)], ['INCLINAÇÃO MÉDIA', number(2 * x + h)], ['DERIVADA', number(2 * x), 'Derivada']],
  };
}

function gradientPlot({ x, y, eta }) {
  const chart = plane(4);
  const gradient = [2 * x, 2 * y];
  const next = [x - eta * gradient[0], y - eta * gradient[1]];
  const contours = range(5, i => chart.path(range(73, j => scale(unit(j * 5), (i + 1) * .8)), 'contour', true)).join('');
  return {
    graph: chart.svg(contours + chart.circle([0, 0], 'origin')
      + chart.arrow([x, y], next, 'mint', 'novo') + chart.handle([x, y], 'start'), 'Curvas de nível e passo de descida na perda'),
    interaction: { instruction: 'Arraste o ponto inicial na paisagem.', at(_key, px, py) {
      const [x, y] = chart.fromSvg(px, py);
      return { x, y };
    } },
    stats: [['GRADIENTE', pair(gradient), 'Gradiente'], ['PRÓXIMO PONTO', pair(next)], ['PERDA ANTES', number(x ** 2 + y ** 2)], ['PERDA DEPOIS', number(dot(next, next))]],
    note: 'Um passo grande pode ultrapassar o mínimo. Experimente η maior que 1.',
  };
}

function jacobianPlot({ x, y, h }) {
  const chart = plane(10);
  const f = (a, b) => [a * a + b, a * b];
  const a = f(x, y);
  const bx = f(x + h, y);
  const by = f(x, y + h);
  return {
    graph: chart.svg(chart.circle(a, 'origin', 5) + chart.arrow(a, bx, 'violet', 'Δx')
      + chart.arrow(a, by, 'mint', 'Δy'), 'Deslocamentos no plano das saídas ao variar cada entrada'),
    stats: [['SAÍDA F', pair(a)], ['COLUNA DE x', pair([2 * x, y]), 'Jacobiana'], ['COLUNA DE y', pair([1, x]), 'Jacobiana'],
      ['ΔF / h EM x', pair([2 * x + h, y])]],
    note: 'Os eixos mostram as duas saídas de F. Reduza h e compare a razão ΔF / h à coluna da Jacobiana.',
  };
}

function chainPlot({ x, w, t }) {
  const z = x * w;
  const loss = (z - t) ** 2;
  const dLdz = 2 * (z - t);
  return {
    graph: `<svg viewBox="0 0 560 300" role="img" aria-label="Grafo da passagem direta e da propagação de derivadas">
      <text x="28" y="64" class="graph-caption">Passagem direta →</text>
      <path d="M156 139H224l-7 -5m7 5l-7 5M336 139H404l-7 -5m7 5l-7 5" class="plot-arrow violet"/>
      ${[[42, 'Entrada x', x], [224, 'Produto z', z], [406, 'Perda L', loss]].map(([left, label, value]) =>
        `<rect x="${left}" y="102" width="112" height="74" rx="10" class="graph-node"/>
        <text x="${left + 56}" y="128" text-anchor="middle" class="graph-caption">${label}</text>
        <text x="${left + 56}" y="155" text-anchor="middle" class="graph-value">${number(value)}</text>`).join('')}
      <path d="M454 215H285l7 -5m-7 5l7 5M272 215H103l7 -5m-7 5l7 5" class="plot-arrow mint"/>
      <text x="369" y="238" text-anchor="middle" class="graph-caption">× ${number(dLdz)} (perda → z)</text>
      <text x="187" y="238" text-anchor="middle" class="graph-caption">× ${number(w)} (z → x)</text>
    </svg>`,
    stats: [['PERDA', number(loss)], ['∂L/∂z', number(dLdz), 'Regra da cadeia'],
      ['∂L/∂x', number(dLdz * w), 'Regra da cadeia'], ['∂L/∂w', number(dLdz * x), 'Regra da cadeia']],
    note: 'A passagem direta calcula valores. No sentido inverso, multiplique as taxas de mudança ao longo do caminho.',
  };
}

export const labs = {
  vetores: [{ title: 'Vetores', groups: [
    ['Vetor u', 'violet', [control('ux', 'uₓ', -5, 5, .1, 3, 'violet'), control('uy', 'uᵧ', -5, 5, .1, 4, 'violet')]],
    ['Vetor v', 'mint', [control('vx', 'vₓ', -5, 5, .1, 4, 'mint'), control('vy', 'vᵧ', -5, 5, .1, 1, 'mint')]],
  ], draw: vectorPlot }],
  matrizes: [
    { title: 'Rotação', groups: [['Rotação', 'violet', [control('theta', 'Ângulo (°)', -180, 180, 1, 25)]]],
      draw: ({ theta }) => { const [c, s] = unit(theta); return matrixPlot([[c, -s], [s, c]], 'rotation'); } },
    { title: 'Escala', groups: [['Escala', 'violet', [control('x', 'Fator horizontal', -2, 2, .1, 1.5), control('y', 'Fator vertical', -2, 2, .1, .8)]]],
      draw: ({ x, y }) => matrixPlot([[x, 0], [0, y]], 'scale') },
    { title: 'Cisalhamento', groups: [['Cisalhamento', 'violet', [control('k', 'Fator horizontal', -2, 2, .1, .8)]]],
      draw: ({ k }) => matrixPlot([[1, k], [0, 1]], 'shear') },
  ],
  decomposicoes: [
    { title: 'Autovetores', groups: [['Direção e escala', 'violet', [control('theta', 'Ângulo (°)', -180, 180, 1, 30), control('stretching', 'Escala horizontal', -3, 3, .1, 2)]]], draw: eigenPlot },
    { title: 'SVD', groups: [['Direções e escalas', 'violet', [control('theta', 'Saída U (°)', -180, 180, 1, 30), control('inputAngle', 'Entrada V (°)', -180, 180, 1, 15), control('major', 'Escala σ₁', 1, 3, .1, 2), control('minor', 'Escala σ₂', 0, 1, .1, .7)]]], draw: svdPlot },
    { title: 'PCA', groups: [['Projeção', 'violet', [control('theta', 'Ângulo (°)', 0, 180, 1, 0), control('noise', 'Dispersão lateral', 0, 1.4, .1, .5)]]], draw: pcaPlot },
  ],
  calculo: [
    { title: 'Derivada', groups: [['Tangente e secante', 'violet', [control('x', 'Entrada x', -2, 2, .1, 1.5), control('h', 'Deslocamento h', .01, 1, .01, .5)]]], draw: derivativePlot },
    { title: 'Gradiente', groups: [['Ponto e passo', 'violet', [control('x', 'Entrada x', -2.5, 2.5, .1, 1), control('y', 'Entrada y', -2.5, 2.5, .1, 2), control('eta', 'Taxa η', .01, 1.2, .01, .2)]]], draw: gradientPlot },
    { title: 'Jacobiana', groups: [['Ponto e deslocamento', 'violet', [control('x', 'Entrada x', -2, 2, .1, 1), control('y', 'Entrada y', -2, 2, .1, 2), control('h', 'Deslocamento h', .05, .8, .05, .4)]]], draw: jacobianPlot },
    { title: 'Regra da cadeia', groups: [['Entradas do grafo', 'violet', [control('x', 'Entrada x', -3, 3, .1, 2), control('w', 'Peso w', -3, 3, .1, 3), control('t', 'Alvo t', -4, 4, .1, 2)]]], draw: chainPlot },
  ],
};
