import { attentionWeights, crossValidation, dot, fitPolynomial, mean, mse, optimizationTrace, randomSource,
  range, regressionAblation, regressionData, sigmoid, softmax, sum } from './math-models.js';

const fmt = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 3 });
const n = value => fmt.format(Math.abs(value) < 1e-10 ? 0 : value);
const pct = value => n(value * 100) + '%';
const tuple = values => '(' + values.map(n).join('; ') + ')';
const stat = (label, value, term) => [label, typeof value === 'number' ? n(value) : value, term];
const slider = (key, title, min, max, step, value, color) => ({ key, title, min, max, step, value, color });
const mode = (title, controls, draw, label = 'Ajustes') => ({ title, groups: [[label, 'violet', controls]], draw });
const svg = (body, label) => `<svg viewBox="0 0 560 300" role="img" aria-label="${label}">${body}</svg>`;
const text = (x, y, value, cls = 'graph-caption', anchor = 'start') =>
  `<text x="${x}" y="${y}" text-anchor="${anchor}" class="${cls}">${value}</text>`;
const rect = (x, y, w, h, cls, opacity = 1) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" class="${cls}" opacity="${opacity}"/>`;

function chart({ lines = [], points = [], x = [-1, 1], y = [-1, 1], label, yLabel = '', xLabel = '' }) {
  const px = value => 50 + (value - x[0]) / (x[1] - x[0]) * 478;
  const py = value => 255 - (value - y[0]) / (y[1] - y[0]) * 212;
  const grid = range(5, i => {
    const vx = x[0] + (x[1] - x[0]) * i / 4;
    const vy = y[0] + (y[1] - y[0]) * i / 4;
    return `<path d="M${px(vx)} 43V255 M50 ${py(vy)}H528" class="grid-line"/>`
      + text(px(vx), 272, n(vx), 'tick', 'middle') + text(44, py(vy) + 3, n(vy), 'tick', 'end');
  }).join('');
  const plots = lines.map(([coords, color, dashed = false]) =>
    `<path d="${coords.map(([a, b], i) => `${i ? 'L' : 'M'}${px(a)} ${py(b)}`).join(' ')}" class="curve ${color} ${dashed ? 'dashed' : ''}"/>`).join('');
  const dots = points.map(([a, b, color, handle]) => `<circle cx="${px(a)}" cy="${py(b)}" r="${handle ? 9 : 3.8}"
    class="${color}${handle ? ' plot-handle' : ''}" ${handle ? `data-grab="${handle}"` : ''}/>`).join('');
  return svg(grid + '<path d="M50 43V255H528" class="axis"/>'
    + '<defs><clipPath id="plot-window"><rect x="48" y="41" width="482" height="216"/></clipPath></defs>'
    + `<g clip-path="url(#plot-window)">${plots}${dots}</g>`
    + text(50, 28, yLabel) + text(526, 291, xLabel, 'graph-caption', 'end'), label);
}

function bars(items, label, maximum = Math.max(...items.map(([, value]) => Math.abs(value)), .01), selectable = false) {
  const left = 54;
  const bottom = 245;
  const negative = items.some(([, value]) => value < 0);
  const height = negative ? 88 : 170;
  const zero = negative ? 147 : bottom;
  const width = 470 / items.length;
  return svg(text(left, 32, label) + `<path d="M${left} ${zero}H524" class="axis"/>` + items.map(([name, value, color], i) => {
    const size = Math.abs(value) / maximum * height;
    const x = left + width * (i + .15);
    const y = value < 0 ? zero : zero - size;
    const center = x + width * .35;
    return rect(x, y, width * .7, Math.max(1, size), `series-fill ${color}`)
      + text(center, value < 0 ? y + size + 17 : y - 7, n(value), 'bar-value', 'middle')
      + text(center, 274, name, 'graph-caption', 'middle')
      + (selectable ? `<rect class="plot-pick" data-pick="${i}" x="${left + width * i}" y="55"
        width="${width}" height="232"/>` : '');
  }).join(''), label);
}

function bayes({ prior, sensitivity, falseRate }) {
  const infected = prior * 100;
  const truePositive = infected * sensitivity / 100;
  const falsePositive = (10000 - infected) * falseRate / 100;
  const cells = [
    ['Doentes e +', truePositive, 'violet'], ['Doentes e −', infected - truePositive, 'muted-series'],
    ['Saudáveis e +', falsePositive, 'mint'], ['Saudáveis e −', 10000 - infected - falsePositive, 'muted-series'],
  ];
  const total = truePositive + falsePositive;
  const height = v => v ? 18 + 142 * Math.sqrt(v / 10000) : 0;
  const graph = svg(text(56, 37, 'Resultados esperados entre 10.000 pessoas')
    + cells.map(([label, value, color], i) => {
      const x = 56 + 122 * i;
      return rect(x, 227 - height(value), 84, height(value), `series-fill ${color}`)
        + text(x + 42, 216 - height(value), n(value), 'bar-value', 'middle')
        + text(x + 42, 253, label, 'graph-caption', 'middle');
    }).join(''), 'Contagem dos quatro resultados possíveis; altura das barras em escala de raiz quadrada');
  return { graph, stats: [stat('POSITIVOS VERDADEIROS', truePositive), stat('FALSOS POSITIVOS', falsePositive),
    stat('TOTAL DE POSITIVOS', total), stat('P(DOENÇA | +)', total ? pct(truePositive / total) : 'Indefinido', 'Posteriori')],
  note: 'As alturas usam uma escala de raiz quadrada para evidenciar grupos pequenos. Compare as contagens acima das barras.' };
}

function gaussian({ mu, sigma }) {
  const obs = [1, 2, 3];
  const error = mean(obs.map(v => (v - mu) ** 2));
  const loss = candidate => Math.log(sigma * Math.sqrt(2 * Math.PI)) + mean(obs.map(v => (v - candidate) ** 2)) / (2 * sigma ** 2);
  return {
    graph: chart({ x: [-1, 5], y: [Math.min(0, loss(2)), Math.ceil(loss(5))], label: 'Perda gaussiana por média candidata',
      lines: [[range(81, i => { const m = -1 + 6 * i / 80; return [m, loss(m)]; }), 'violet']],
      points: [[mu, loss(mu), 'mint', 'mu']], xLabel: 'Média candidata', yLabel: 'Perda média' }),
    interaction: { instruction: 'Arraste o marcador para escolher outra média.', at: (_key, x) => ({ mu: -1 + (x - 50) / 478 * 6 }) },
    stats: [stat('MSE', error), stat('−LOG L / n', loss(mu), 'Verossimilhança'), stat('MÉDIA DOS DADOS', 2), stat('DESVIO FIXADO', sigma)],
    note: 'Para cada desvio fixado, procure a média que minimiza as duas perdas.',
  };
}

const binaryCE = (p, q) => -p * Math.log(q) - (1 - p) * Math.log1p(-q);
function bernoulli({ heads, prob }) {
  const p = heads / 10;
  const q = prob / 100;
  const base = p === 0 || p === 1 ? 0 : binaryCE(p, p);
  const value = binaryCE(p, q);
  return {
    graph: chart({ x: [0, 1], y: [0, 5], label: 'Entropia cruzada por probabilidade proposta',
      lines: [[range(99, i => { const v = (i + 1) / 100; return [v, binaryCE(p, v)]; }), 'violet']],
      points: [[q, value, 'mint', 'prob']], xLabel: 'Probabilidade proposta', yLabel: 'Entropia cruzada (nats)' }),
    interaction: { instruction: 'Arraste o marcador para testar outra probabilidade.', at: (_key, x) => ({ prob: (x - 50) / 478 * 100 }) },
    stats: [stat('FREQUÊNCIA OBSERVADA', pct(p)), stat('ENTROPIA CRUZADA', value, 'Entropia cruzada'),
      stat('ENTROPIA DOS DADOS', base), stat('DIVERGÊNCIA KL', value - base, 'Divergência KL')],
    note: 'As previsões vão de 1% a 99% para manter os logaritmos definidos. Nos casos extremos, o mínimo ocorre na borda.',
  };
}

function generalization({ seed, degree, noise, lambda }, penalty) {
  const { training, test } = regressionData(seed, 12, noise);
  const { weight, predict } = fitPolynomial(training, degree, lambda, penalty);
  const reference = test.map(([x, y]) => [x, y]);
  const otherRuns = range(8, i => fitPolynomial(regressionData(seed + i, 12, noise).training, degree, lambda, penalty).predict);
  const expected = reference.map(([x, y]) => {
    const predictions = otherRuns.map(fn => fn(x));
    const avg = mean(predictions);
    return [(avg - y) ** 2, mean(predictions.map(p => (p - avg) ** 2))];
  });
  return {
    graph: chart({ x: [-1, 1], y: [-1.6, 1.6], label: 'Ajuste roxo, referência verde e amostras de treino',
      lines: [[reference, 'mint', true], [range(81, i => { const x = i / 40 - 1; return [x, predict(x)]; }), 'violet']],
      points: training.map(([x, y]) => [x, y, 'violet']), yLabel: 'Saída', xLabel: 'Entrada' }),
    stats: [stat('MSE TREINO', mse(training, predict)), stat('MSE REFERÊNCIA', mse(test, predict)),
      stat('MSE VALIDAÇÃO 3 DOBRAS', crossValidation(training, degree, lambda, penalty), 'Validação cruzada'),
      stat('COEFICIENTES ATIVOS', weight.filter(w => Math.abs(w) > 1e-5).length, 'Regularização')],
    note: `Roxo: ajuste polinomial. Verde: função de referência sem ruído. Sobre 8 amostras simuladas, viés² ≈ ${n(mean(expected.map(e => e[0])))} e variância ≈ ${n(mean(expected.map(e => e[1])))}.`,
  };
}

function activation({ x, w, b }, fn, name) {
  const z = w * x + b;
  const graph = chart({ x: [-3, 3], y: name === 'Sigmoide' ? [-.15, 1.15] : name === 'ReLU' ? [-.4, 8] : [-8, 8], label: `Resposta da camada com ${name}`,
    lines: [[range(61, i => { const a = i / 10 - 3; return [a, fn(w * a + b)]; }), 'violet']],
    points: [[x, fn(z), 'mint', 'x']], xLabel: 'Entrada', yLabel: 'Saída' });
  return { graph, interaction: { instruction: 'Arraste o ponto sobre a curva.', at: (_key, x) => ({ x: -3 + (x - 50) / 478 * 6 }) },
    stats: [stat('PRODUTO wx', w * x), stat('PRÉ-ATIVAÇÃO z', z), stat('SAÍDA φ(z)', fn(z), name),
    stat('PESO', w)], note: 'Experimente inverter o peso e deslocar a transição com o viés.' };
}

function softmaxLab({ a, b, c }) {
  const values = [a, b, c];
  const p = softmax(values);
  return { graph: bars(p.map((value, i) => [`Classe ${i + 1}`, value, i === 0 ? 'violet' : 'mint']), 'Distribuição das classes', 1),
    stats: [stat('LOGITS', tuple(values)), stat('PROB. CLASSE 1', pct(p[0])), stat('SOMA', sum(p), 'Softmax'), stat('−LOG P(CLASSE 1)', -Math.log(p[0]))] };
}

function backpropLab({ x, w, v, target }) {
  const a = x * w;
  const y = v * a;
  const loss = (y - target) ** 2 / 2;
  const dy = y - target;
  const da = dy * v;
  const dw = da * x;
  const dv = dy * a;
  return {
    graph: svg(text(25, 51, 'Forward →') + '<path d="M24 150H536" class="axis"/>'
      + [[24, 'Entrada', x], [153, 'Oculta', a], [282, 'Previsão', y], [411, 'Perda', loss]].map(([left, label, value]) =>
        rect(left, 94, 118, 98, 'graph-node') + text(left + 59, 127, label, 'graph-caption', 'middle')
        + text(left + 59, 159, n(value), 'graph-value', 'middle')).join('')
      + text(25, 235, `← Backward: ∂L/∂a = ${n(da)} · ∂L/∂ŷ = ${n(dy)}`), 'Grafo de duas camadas com valores e gradientes'),
    stats: [stat('PERDA', loss), stat('∂L/∂a', da), stat('∂L/∂w', dw, 'Backpropagation'), stat('∂L/∂v', dv)],
    note: 'A camada oculta usa identidade para deixar os fatores da regra da cadeia visíveis.',
  };
}

function optimizerLab(config, method, saddle) {
  const result = optimizationTrace({ ...config, method, saddle });
  const last = result.path.at(-1);
  const losses = result.path.map(result.loss);
  const maxLoss = Math.max(.05, ...losses);
  const minLoss = Math.min(0, ...losses);
  const bound = Math.max(2.2, ...result.path.flat().map(Math.abs)) * 1.08;
  const xf = a => 35 + 225 * (a / bound + 1) / 2;
  const yf = b => 260 - 215 * (b / bound + 1) / 2;
  const heat = range(26, i => range(25, j => {
    const loss = result.loss([-bound + 2 * bound * (i + .5) / 26, bound - 2 * bound * (j + .5) / 25]);
    const shade = Math.max(0, loss - minLoss);
    return `<rect x="${35 + i * 225 / 26}" y="${45 + j * 215 / 25}" width="9.1" height="8.9"
      class="series-fill violet" opacity="${.07 + .62 * shade / (shade + 1.3)}"/>`;
  }).join('')).join('');
  const path = result.path.map(([a, b], i) => `${i ? 'L' : 'M'}${xf(a)},${yf(b)}`).join('');
  const curve = losses.map((loss, i) => {
    const x = 322 + i * 210 / config.steps;
    const y = 257 - (loss - minLoss) / (maxLoss - minLoss) * 210;
    return `${i ? 'L' : 'M'}${x},${y}`;
  }).join('');
  const graph = svg(text(36, 28, 'Paisagem e trajetória') + text(320, 28, 'Perda por atualização')
    + heat + `<path d="M35 ${yf(0)}H260 M${xf(0)} 45V260 M321 45V258H532" class="axis"/>`
    + `<path d="${path}" class="curve mint"/><path d="${curve}" class="curve violet"/>`
    + `<circle cx="${xf(config.x)}" cy="${yf(config.y)}" class="violet" r="4"/><circle cx="${xf(last[0])}" cy="${yf(last[1])}" class="mint" r="5"/>`
    + text(35, 280, 'Início roxo · final verde') + text(490, 280, 'Passo') + text(315, 52, n(maxLoss), 'tick', 'end')
    + text(315, 258, n(minLoss), 'tick', 'end'), 'Mapa da perda com trajetória e curva de perda por atualização');
  return { graph, stats: [stat('PERDA INICIAL', losses[0]), stat('PERDA FINAL', losses.at(-1)),
    stat('PARÂMETROS FINAIS', tuple(last)), stat('PASSOS EFETIVOS', result.path.length - 1)],
    note: result.stopped ? 'Trajetória interrompida porque os parâmetros saíram da faixa de simulação.'
      : saddle ? 'A paisagem tem um poço fundo, um poço raso e uma sela. Distintas inicializações podem terminar em poços diferentes.'
      : 'A direção vertical tem curvatura maior que a horizontal. Compare a taxa de avanço e as oscilações com a mesma configuração.' };
}

function batchNormLab({ shift, scale, gain, offset }) {
  const xs = [-1, 0, 1].map(v => shift + scale * v);
  const center = mean(xs);
  const variance = mean(xs.map(x => (x - center) ** 2));
  const ys = xs.map(x => gain * (x - center) / Math.sqrt(variance + 1e-5) + offset);
  return { graph: bars([...xs.map((v, i) => [`x${i + 1}`, v, 'violet']), ...ys.map((v, i) => [`BN${i + 1}`, v, 'mint'])], 'Antes e depois da normalização'),
    stats: [stat('MÉDIA DO LOTE', center), stat('VARIÂNCIA DO LOTE', variance), stat('MÉDIA DA SAÍDA', mean(ys)), stat('VARIÂNCIA DA SAÍDA', mean(ys.map(y => (y - mean(ys)) ** 2)), 'Batch Norm')] };
}

function residualLab({ depth, a, x }) {
  const plain = a ** depth;
  const residual = (1 + a) ** depth;
  return { graph: bars([['Sem atalho', plain, 'violet'], ['Com atalho', residual, 'mint']], 'Ganho e derivada total'),
    stats: [stat('SAÍDA SIMPLES', plain * x), stat('SAÍDA RESIDUAL', residual * x), stat('DERIVADA SIMPLES', plain), stat('DERIVADA RESIDUAL', residual, 'Conexão residual')],
    note: 'O bloco linear usa F(x) = ax. Aqui o atalho soma uma cópia da entrada. Em redes profundas, a estabilidade depende das derivadas dos blocos.' };
}

const pixels = [[0, 0, 0, 1, 1], [0, 1, 0, 1, 1], [0, 0, 1, 1, 0], [0, 1, 1, 1, 0], [0, 0, 1, 0, 0]];
const kernels = {
  'Bordas': [[-1, 0, 1], [-1, 0, 1], [-1, 0, 1]],
  'Média': range(3, () => range(3, () => 1 / 9)),
};
function convLab({ col, row, shift }, kernelName, pool) {
  const input = pixels.map(line => line.map((_, i) => line[(i - shift + 5) % 5]));
  const weights = kernels[kernelName];
  const products = weights.flatMap((line, j) => line.map((w, i) => w * input[row + j][col + i]));
  const convolved = range(3, r => range(3, c => sum(weights.flatMap((line, j) => line.map((w, i) => w * input[r + j][c + i])))));
  const pooling = Math.max(...convolved.slice(0, 2).flatMap(line => line.slice(0, 2)));
  const grid = (data, x, y, size, cls, selected = () => false) => data.flatMap((line, r) => line.map((v, c) =>
    rect(x + size * c, y + size * r, size - 3, size - 3, selected(r, c) ? 'lab-cell selected-cell' : `lab-cell ${cls}`)
    + text(x + size * c + (size - 3) / 2, y + size * r + size / 2 + 3, n(v), 'bar-value', 'middle'))).join('');
  return {
    graph: svg(text(34, 47, 'Pixels') + text(249, 47, 'Kernel') + text(406, 47, 'Saída')
      + grid(input, 34, 66, 34, 'muted-series', (r, c) => r >= row && r < row + 3 && c >= col && c < col + 3)
      + grid(weights, 249, 66, 34, 'mint') + grid(convolved, 404, 66, 42, 'violet', (r, c) => pool ? r < 2 && c < 2 : r === row && c === col)
      + text(405, 230, pool ? `Máximo: ${n(pooling)}` : `Soma: ${n(sum(products))}`)
      + (pool ? '' : '<rect class="plot-pick" data-pick="window" x="34" y="66" width="170" height="170"/>'), 'Imagem, pesos do kernel e mapa de saída'),
    interaction: pool ? undefined : { instruction: 'Clique na imagem para mover o canto da janela.',
      at: (_key, x, y) => ({ col: Math.floor((x - 34) / 34), row: Math.floor((y - 66) / 34) }) },
    stats: [stat('LINHA (BASE 0)', row), stat('COLUNA (BASE 0)', col), stat('RESPOSTA LOCAL', sum(products), 'Convolução'), stat('MAX POOL 2×2', pooling, 'Pooling')],
    note: pool ? 'O quadro na saída marca os quatro valores do primeiro bloco. O pooling usa o maior deles.'
      : `Produtos na janela: ${products.map(n).join(' · ')}. A translação dos pixels é circular. As bordas recortadas da saída podem quebrar a correspondência.`,
  };
}

function recurrentLab({ length, weight, pulse, write = 0, output = 1 }, memory) {
  const states = [pulse];
  for (let step = 1; step < length; step++) {
    const candidate = memory && step === 1 ? 1 : 0;
    states.push(states.at(-1) * weight + write * candidate);
  }
  const grad = weight ** (length - 1);
  const hidden = states.map(value => output * Math.tanh(value));
  const limit = Math.max(1, ...states);
  const coordinates = values => values.map((v, i) => [i, v]);
  return { graph: chart({ x: [0, length - 1], y: [0, limit * 1.05],
    lines: memory ? [[coordinates(states), 'violet'], [coordinates(hidden), 'mint']] : [[coordinates(states), 'violet']],
    points: states.map((v, i) => [i, v, 'violet']),
    label: memory ? 'Estado da célula em roxo e estado exposto em verde' : 'Propagação do estado na RNN',
    xLabel: 'Tempo', yLabel: 'Valor do estado' }),
    stats: [stat(memory ? 'CÉLULA FINAL' : 'PULSO INICIAL', memory ? states.at(-1) : pulse),
      stat(memory ? 'SAÍDA FINAL' : 'ESTADO FINAL', memory ? hidden.at(-1) : states.at(-1)),
      stat(memory ? 'ESQUECIMENTO' : 'PESO RECORRENTE', weight), stat('DERIVADA DIRETA', grad, memory ? 'LSTM' : 'BPTT')],
    note: memory ? 'Roxo: célula. Verde: saída modulada. No passo 1 o candidato vale 1, e o portão de entrada decide quanto dele escrever. A derivada direta mede a retenção do pulso.'
      : 'Após o pulso, a entrada é zero. Na RNN linear, o mesmo multiplicador afeta o estado na ida e o gradiente na volta.' };
}

function attentionLab(config) {
  const { length } = config;
  const { target, weights, context } = attentionWeights(length, config.focus, config.strength, config.distractor);
  const bottleneck = .62 ** (length - 1 - target);
  return { graph: bars(weights.map((v, i) => [`${i + 1}`, v, i === target ? 'violet' : 'mint']), 'Pesos sobre os tokens (roxo = informação buscada)', 1, true),
    interaction: { instruction: 'Selecione uma barra para reposicionar o token relevante.',
      at: key => ({ focus: Number(key) / (length - 1) }) },
    stats: [stat('TOKEN RELEVANTE', target + 1), stat('MASSA NO ALVO', pct(context), 'Atenção'),
      stat('CONTEXTO PONDERADO', context), stat('SINAL NO GARGALO', bottleneck)],
    note: 'Só o valor do token relevante vale 1. O gargalo usa um estado que retém 62% a cada passagem, enquanto a atenção consulta todas as posições.' };
}

function autoencoder({ theta, noise, retention }) {
  const angle = theta * Math.PI / 180;
  const q = [Math.cos(angle), Math.sin(angle)];
  const pts = [-2, -1, 1, 2].flatMap(x => [-noise, noise].map(y => [x, .6 * x + y]));
  const recon = pts.map(p => q.map(v => v * retention * dot(q, p)));
  return {
    graph: chart({ x: [-3, 3], y: [-2.5, 2.5], label: 'Observações roxas e reconstruções verdes no plano',
      lines: [[q.map(v => -2.6 * v), q.map(v => 2.6 * v)]].map(coords => [coords, 'mint', true])
        .concat(pts.map((p, i) => [[p, recon[i]], 'violet', true])),
      points: pts.map(p => [...p, 'violet']).concat(recon.map(p => [...p, 'mint'])), xLabel: 'Componente 1', yLabel: 'Componente 2' }),
    stats: [stat('DIMENSÃO DE ENTRADA', 2), stat('DIMENSÃO LATENTE', 1, 'Variável latente'), stat('1º ESCORE', dot(pts[0], q)),
      stat('ERRO MÉDIO', mean(pts.map((p, i) => sum(p.map((v, j) => (v - recon[i][j]) ** 2)))), 'Reconstrução')],
    note: 'Roxo: dados. Verde: saída do decodificador. A perda mede o quadrado da distância entre cada par.',
  };
}

function latentSample({ seed, center, spread, bend }) {
  const random = randomSource(seed);
  const latent = range(26, () => center + spread * Math.sqrt(-2 * Math.log(Math.max(random(), 1e-12))) * Math.cos(2 * Math.PI * random()));
  const points = latent.map(z => [z, bend * Math.sin(2 * z), 'mint']);
  return { graph: chart({ x: [-6, 6], y: [-2, 2], label: 'Amostras latentes decodificadas ao longo de uma curva',
    lines: [[range(121, i => { const a = i / 10 - 6; return [a, bend * Math.sin(2 * a)]; }), 'violet', true]],
    points, xLabel: 'Primeira saída', yLabel: 'Segunda saída' }),
    stats: [stat('AMOSTRAS', latent.length), stat('MÉDIA PARAMETRIZADA', center), stat('DESVIO', spread), stat('PRIMEIRA SAÍDA', tuple(points[0].slice(0, 2)))],
    note: 'O decodificador fixa a forma. Mude média e desvio para redistribuir as amostras. Mude a semente para obter outra realização.' };
}

export function researchLab(config) {
  const result = regressionAblation(config);
  const { testA, testB, trainA, trainB, baseline, treatment, training, test } = result;
  return { graph: chart({ x: [-1, 1], y: [-1.6, 1.6], label: 'Ajustes com e sem regularização sobre a mesma amostra',
    lines: [[test.map(([x]) => [x, baseline.predict(x)]), 'violet'], [test.map(([x]) => [x, treatment.predict(x)]), 'mint']],
    points: training.map(([x, y]) => [x, y, 'violet']), xLabel: 'Entrada', yLabel: 'Previsão' }),
    stats: [stat('CONTROLE · TREINO', trainA), stat('INTERVENÇÃO · TREINO', trainB), stat('CONTROLE · TESTE', testA), stat('INTERVENÇÃO · TESTE', testB)],
    note: `Controle roxo (λ = 0), intervenção verde. Diferença de MSE de teste (intervenção − controle): ${n(testB - testA)}. Os dois ajustes usam os mesmos dados.` };
}

const seedControl = slider('seed', 'Semente', 1, 30, 1, 7);
const degreeControl = slider('degree', 'Grau', 0, 11, 1, 9);
const noiseControl = slider('noise', 'Ruído', 0, .8, .05, .5);
const lambdaControl = slider('lambda', 'Força λ', 0, .5, .01, .05);
const regressionControls = [seedControl, degreeControl, noiseControl, lambdaControl];
const activationControls = [slider('x', 'Entrada x', -3, 3, .1, 1), slider('w', 'Peso w', -2, 2, .1, 1), slider('b', 'Viés b', -2, 2, .1, -.5)];
const optimizerControls = [
  slider('x', 'Início x', -2, 2, .05, 1.5), slider('y', 'Início y', -2, 2, .05, 1),
  slider('eta', 'Passo η', .01, .4, .01, .08), slider('batch', 'Minilote (0 = exato)', 0, 16, 1, 4), slider('steps', 'Passos', 1, 60, 1, 24),
];
const spatialControls = [slider('col', 'Coluna', 0, 2, 1, 0), slider('row', 'Linha', 0, 2, 1, 0), slider('shift', 'Translação', 0, 4, 1, 0)];
const sequence = [slider('length', 'Passos', 2, 16, 1, 7), slider('pulse', 'Pulso', 0, 2, .1, 1)];

export const advancedLabs = {
  bayes: [mode('Resultados do teste', [slider('prior', 'Prevalência (%)', 0, 50, 1, 1),
    slider('sensitivity', 'Sensibilidade (%)', 0, 100, 1, 90), slider('falseRate', 'Falso positivo (%)', 0, 50, 1, 5)], bayes)],
  verossimilhanca: [
    mode('Gaussiana · MSE', [slider('mu', 'Média μ', -1, 5, .1, 1), slider('sigma', 'Desvio σ', .5, 2, .1, 1)], gaussian),
    mode('Bernoulli · Entropia cruzada', [slider('heads', 'Caras em 10', 0, 10, 1, 7), slider('prob', 'Previsão (%)', 1, 99, 1, 50)], bernoulli),
  ],
  generalizacao: ['L2', 'L1'].map(penalty => mode(penalty, regressionControls, config => generalization(config, penalty))),
  camadas: [
    mode('Linear', activationControls, config => activation(config, x => x, 'Linear')),
    mode('ReLU', activationControls, config => activation(config, x => Math.max(0, x), 'ReLU')),
    mode('Sigmoide', activationControls, config => activation(config, sigmoid, 'Sigmoide')),
    mode('Softmax', [slider('a', 'Logit 1', -5, 5, .1, 2), slider('b', 'Logit 2', -5, 5, .1, 1), slider('c', 'Logit 3', -5, 5, .1, 0)], softmaxLab),
  ],
  backprop: [mode('Passagem direta e inversa', [slider('x', 'Entrada x', -3, 3, .1, 2), slider('w', 'Peso w', -3, 3, .1, 1),
    slider('v', 'Peso v', -3, 3, .1, 3), slider('target', 'Alvo', -5, 8, .1, 4)], backpropLab)],
  otimizadores: [
    ...['SGD', 'Momentum', 'RMSProp', 'Adam'].map(name => mode(name, optimizerControls, config => optimizerLab(config, name, false))),
    mode('Dois poços e sela', optimizerControls.slice(), config => optimizerLab(config, 'SGD', true)),
    mode('Batch Norm', [slider('shift', 'Deslocamento', -3, 3, .1, 1), slider('scale', 'Escala', 0, 3, .1, 2),
      slider('gain', 'Ganho γ', -2, 2, .1, 1), slider('offset', 'Viés β', -2, 2, .1, 0)], batchNormLab),
    mode('Atalhos residuais', [slider('depth', 'Blocos', 1, 12, 1, 5), slider('a', 'Fator a', -.5, .5, .05, .1),
      slider('x', 'Entrada', -2, 2, .1, 1)], residualLab),
  ],
  cnns: [
    ...Object.keys(kernels).map(kernel => mode(kernel, spatialControls, config => convLab(config, kernel, false))),
    mode('Max pooling', spatialControls.slice(2), config => convLab({ ...config, row: 0, col: 0 }, 'Bordas', true)),
  ],
  sequencias: [
    mode('RNN linear', [...sequence, slider('weight', 'Peso recorrente', 0, 1.5, .01, .75)], config => recurrentLab(config, false)),
    mode('Célula LSTM', [...sequence, slider('weight', 'Esquecimento', 0, 1, .01, .95),
      slider('write', 'Entrada no passo 1', 0, 1, .05, 0), slider('output', 'Saída', 0, 1, .05, .8)], config => recurrentLab(config, true)),
  ],
  atencao: [mode('Consulta e memória', [slider('length', 'Tokens', 3, 16, 1, 8), slider('focus', 'Posição relativa', 0, 1, .01, 0),
    slider('strength', 'Contraste', 0, 8, .1, 3), slider('distractor', 'Similaridade do distrator', 0, 1, .05, .3)], attentionLab)],
  latentes: [
    mode('Reconstrução', [slider('theta', 'Ângulo latente (°)', -90, 90, 1, 20), slider('noise', 'Dispersão', 0, 1, .05, .2),
      slider('retention', 'Ganho da reconstrução', 0, 1.5, .05, 1)], autoencoder),
    mode('Amostragem', [seedControl, slider('center', 'Média latente', -2, 2, .1, 0), slider('spread', 'Desvio', 0, 1.5, .05, .8),
      slider('bend', 'Curvatura', 0, 2, .1, 1)], latentSample),
  ],
  pesquisa: [mode('Ablação de regularização', regressionControls, researchLab)],
};
