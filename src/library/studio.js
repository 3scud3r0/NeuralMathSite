import { parameters, source, notebook } from './studio-python.js';
import { defaults, experiment, predict, positions } from './model.js';
import { study } from './study.js';
import { codeEditor, bindEditor } from '../python-editor.js';
import './studio.css';

const fmt = (n) => Number(n.toFixed(4)).toLocaleString('pt-BR', { maximumFractionDigits: 4 });
const path = (points, x, y) => points.map(([a, b], i) => (i ? 'L' : 'M') + x(a) + ',' + y(b)).join('');
export const studioLinks = study.map((s, i) => ['estufa-' + (i + 1), s.title]);
export const studioIndex = (id) => studioLinks.findIndex(([key]) => key === id);
const url = (i) => '#/' + studioLinks[i][0];

export function invitation(index = 0) {
  return `<a class="studio-invite" href="${url(index)}">
    <svg viewBox="0 0 142 85" aria-hidden="true">
    <path d="M10 63L128 32" stroke="#c4adff" stroke-width="2" stroke-dasharray="4 4"/>
    <path d="M10 40L69 73L128 12" fill="none" stroke="#67efd3" stroke-linejoin="round" stroke-width="3"/>
    <g stroke="#15263c" fill="#ffd087" stroke-width="3"><circle cx="10" cy="40" r="6"/><circle cx="69" cy="73" r="6"/><circle cx="128" cy="12" r="6"/></g></svg>
    <div><small>INVESTIGAÇÃO · QUATRO LIVROS</small><h2>Da reta à rede neural</h2>
    <p>Arraste três medições de uma estufa e descubra quando um neurônio ajuda.</p></div><span>Explorar →</span></a>`;
}

const slider = (name, label, min, max, step) => `<label>${label}<output></output>
  <input aria-label="${label}" type="range" name="${name}" min="${min}" max="${max}" step="${step}"></label>`;
const stages = [
  '',
  slider('noise', 'Perturbação', 0, 2, 0.1) + slider('penalty', 'Penalidade', 0, 8, 0.1),
  slider('penalty', 'Precisão prévia', 0, 8, 0.1) + slider('query', 'Temperatura consultada', -2, 2, 0.1),
  slider('epochs', 'Passos de treino', 0, 300, 1) +
    slider('rate', 'Taxa de aprendizado', 0.05, 1, 0.05) +
    '<label class="ablation"><input type="checkbox" name="hidden"> Neurônio ReLU</label><div class="flex-buttons"><button data-next-step>+1 passo</button><button data-play>Treinar</button></div>',
];

export function studioPage(i, progress) {
  const s = study[i];
  return `<div class="greenhouse">
  <div class="hero"><a class="eyebrow" href="#/biblioteca">← BIBLIOTECA · DA RETA À REDE NEURAL</a>
  <nav class="studio-tabs">${study.map(({ book, tab }, j) => `<a href="${url(j)}" ${i === j ? 'aria-current="step"' : ''}><small>${progress[studioLinks[j][0]]?.passed ? '✓' : '0' + (j + 1)} · ${book.toUpperCase()}</small>${tab}</a>`).join('')}</nav>
  <h1>${s.title}</h1><p>${s.lead}</p></div>
  <section class="studio-stage">
    <div class="studio-graph">
      <div class="studio-legend"></div>
      <svg viewBox="0 0 520 310" role="img" aria-label="Consumo por temperatura, em quilowatts-hora"></svg>
      <div class="studio-stats"></div>
    </div>
    <div class="studio-controls">
      <div class="studio-header">Dados de treino <button data-restore>Restaurar</button></div>
      ${['Frio', 'Ameno', 'Calor'].map((label, j) => slider('y' + j, label + ' · kWh', 0, 6, 0.1)).join('')}
      ${stages[i] ? '<hr>' + stages[i] : ''}
    </div>
  </section>
  <div class="studio-message"><strong>Experimente</strong><p>${s.action}</p></div>
  <section class="learning-card field-guide">
    <h2>O que os seus dados dizem</h2><p class="live-study" aria-live="polite"></p>
    <h2>Refaça o exemplo inicial à mão</h2><p>${s.example}</p>
    ${s.steps.map(([title, body, math], j) => `<div class="proof-step"><span>${j + 1}</span><div><h3>${title}</h3><p>${body}</p>$$${math}$$</div></div>`).join('')}
    <details class="reproduce"><summary>Reproduzir em Python com os meus dados</summary>
    <p>O editor começa com as medições salvas ao abrir esta etapa. Use o botão para substituir apenas os parâmetros pelas leituras atuais.</p>
    <button class="secondary-button" data-sync>Trazer dados do gráfico</button>
    ${codeEditor(source(i, load(progress)))}</details>
    ${
      i === 3
        ? `<div class="torch-export">
      <h3>Verifique os gradientes com PyTorch</h3>
      <p>Baixe um caderno com seus dados e controles atuais. Abra no Colab ou Jupyter com PyTorch para comparar cada derivada com o autograd, inverter a chave da ReLU e medir a diferença de validação.</p>
      <button class="secondary-button" data-notebook>Baixar caderno .ipynb</button></div>`
        : ''
    }
  </section>
  <section class="learning-card field-guide">
    <h2>Portão de domínio</h2>
    <form class="prep-question"><label class="gym-field">${s.gate[0]}<input required name="answer" inputmode="decimal" autocomplete="off"></label>
    <div class="flex-buttons"><button class="primary-button">Conferir resposta</button><button type="button" class="secondary-button" data-help>Dica</button></div>
    <p role="status">${progress[studioLinks[i][0]]?.passed ? 'Etapa concluída.' : ''}</p>
    <details><summary>Gabarito comentado</summary><p>${s.gate[3]}</p></details></form>
    <div class="journey-next"><a href="${i ? url(i - 1) : '#/biblioteca'}">← ${i ? 'Etapa anterior' : 'Biblioteca'}</a><a href="${i < 3 ? url(i + 1) : '#/construtor'}">${study[i + 1]?.tab ?? 'Construir uma rede'} →</a></div>
    <div class="studio-related">Aprofunde em ${s.links.map((link) => `<a href="#/${link}">${link.toUpperCase()}</a>`).join(' · ')}</div>
  </section></div>`;
}

const colors = ['#ffd386', '#66f1d1', '#c4aeff', '#75baff'];
const labels = [
  ['Treino', 'Reta ajustada', 'Resíduos'],
  ['Treino', 'Média dos ajustes', 'Sem ruído nem penalidade', 'Ajustes perturbados'],
  ['Treino', 'Média posterior', '95% · média', '95% · nova leitura'],
  ['Treino', 'Modelo', 'Reta inicial', 'Validação'],
];

function graphic(i, p, r) {
  const { model, base, residuals, spread } = r;
  const limit = i === 2 ? 2 : 1.25;
  const grid = Array.from({ length: 81 }, (_, j) => limit * (j / 40 - 1));
  const extent = (x) => 1.96 * Math.sqrt(1 + 1 / 3 + (x * x) / (2 + p.penalty));
  const f = (x) => predict(model, x);
  const values = grid.flatMap((x) => {
    const d = i === 2 ? extent(x) : i === 1 ? spread * Math.abs(x) : 0;
    return [f(x) + d, f(x) - d, predict(base, x)];
  });
  const bottom = Math.floor(Math.min(-0.5, ...values)),
    top = Math.ceil(Math.max(6.5, ...values));
  const X = (x) => 274 + (218 * x) / limit,
    Y = (y) => 263 - (234 * (y - bottom)) / (top - bottom);
  const stroke = (fn, c, dash = '') =>
    `<path d="${path(
      grid.map((x) => [x, fn(x)]),
      X,
      Y,
    )}" fill="none" stroke="${colors[c]}" stroke-width="2.8" stroke-dasharray="${dash}"/>`;
  const dot = (x, y, c) =>
    `<circle cx="${X(x)}" cy="${Y(y)}" r="6.5" stroke="#14223b" stroke-width="2" fill="${colors[c]}"/>`;
  const text = (x, y, t) =>
    `<text x="${x}" y="${y}" text-anchor="middle" fill="#bfcfe6" font-size="13">${t}</text>`;
  let svg = text(29, 14, 'kWh');
  const tick = Math.ceil((top - bottom) / 7);
  for (let y = Math.ceil(bottom / tick) * tick; y <= top; y += tick)
    svg += `<path d="M47 ${Y(y)}H501" stroke="#314464"/>` + text(28, Y(y) + 4, y);
  for (let j = -Math.floor(limit); j <= limit; j++)
    svg +=
      `<path d="M${X(j)} 29V263" stroke="#314464"/>` +
      text(X(j), 285, ['−2', '−1 · frio', '0 · ameno', '1 · calor', '2'][j + 2]);
  svg += text(274, 306, 'Temperatura relativa');
  if (i === 0)
    residuals.forEach((d, j) => {
      const x = positions[j];
      svg += `<path d="M${X(x)} ${Y(p.y[j])}V${Y(f(x))}" stroke="${colors[2]}" stroke-width="3" stroke-dasharray="4 3"/>`;
    });
  if (i === 1 || i === 3) svg += stroke((x) => predict(base, x), 2, '5 5');
  if (i === 1) for (const s of [-1, 1]) svg += stroke((x) => f(x) + s * spread * x, 3, '3 4');
  if (i === 2) {
    for (const v of [1, 0]) {
      const side = (s) =>
        grid.map((x) => [x, f(x) + s * 1.96 * Math.sqrt(v + 1 / 3 + (x * x) / (2 + p.penalty))]);
      svg += `<path d="${path([...side(1), ...side(-1).reverse()], X, Y)}Z" fill="${colors[2 + v]}" fill-opacity=".24" stroke="${colors[2 + v]}"/>`;
    }
    svg +=
      `<path d="M${X(p.query)} 29V263" stroke="#fff" stroke-dasharray="5 4"/>` + dot(p.query, f(p.query), 1);
  }
  if (i === 3) svg += dot(-0.5, 2, 3) + dot(0.5, 3, 3);
  svg += stroke(f, 1);
  positions.forEach((x, j) => {
    svg +=
      dot(x, p.y[j], 0) +
      `<circle data-point="${j}" cx="${X(x)}" cy="${Y(p.y[j])}" r="17" fill="#ffd386" fill-opacity=".13"/>`;
  });
  return { svg, fromY: (coordinate) => bottom + ((263 - coordinate) * (top - bottom)) / 234 };
}

function load(progress) {
  const saved = progress.estufa;
  return { ...defaults, ...saved, y: [...(saved?.y ?? defaults.y)] };
}

export function bindStudio(root, i, progress, save, parse) {
  const el = (s) => root.querySelector(s);
  const p = load(progress);
  const svg = el('.studio-graph svg');
  const controls = [...root.querySelectorAll('.studio-controls input')];
  const names = labels[i];
  el('.studio-legend').innerHTML = names
    .map((label, j) => `<span style="--swatch:${colors[j]}">${label}</span>`)
    .join('');
  let timer, fromY;
  function draw() {
    const r = experiment(i, p);
    const { base, model, residuals, spread, bias, risk, variance, mean, mse, test, gradient } = r;
    const scene = graphic(i, p, r);
    fromY = scene.fromY;
    svg.innerHTML = scene.svg;
    const stats = [
      [
        ['Centro', model.b],
        ['Inclinação', model.w],
        ['EQM', mse],
      ],
      [
        ['Viés²', bias * bias],
        ['Variância', spread * spread],
        ['Risco', risk],
      ],
      [
        ['Previsão', mean],
        ['Var. da média', variance],
        ['Var. da leitura', variance + 1],
      ],
      [
        ['Passos', p.epochs],
        ['EQM treino', mse],
        ['EQM validação', test],
      ],
    ][i];
    el('.studio-stats').innerHTML = stats
      .map(([name, value]) => `<span>${name}<b>${fmt(value)}</b></span>`)
      .join('');
    const delta = 1.96 * Math.sqrt(variance + 1);
    el('.live-study').textContent = [
      `Resíduos de ${residuals.map(fmt).join(' / ')} kWh. A soma vale ${fmt(residuals.reduce((s, x) => s + x, 0))} e a diferença entre os extremos vale ${fmt(residuals[2] - residuals[0])}. ${mse < 1e-9 ? 'Os três pontos estão na mesma reta.' : 'A reta já equilibra os erros. Movê-la para acertar um ponto aumenta o erro total.'}`,
      `As inclinações perturbadas são ${fmt(model.w - spread)} e ${fmt(model.w + spread)}. A média fica em ${fmt(model.w)} frente ao alvo ${fmt(base.w)}. Sem penalizar, o risco seria ${fmt(p.noise ** 2)}. ${risk < p.noise ** 2 - 1e-8 ? 'A redução na variância compensou o viés.' : risk > p.noise ** 2 + 1e-8 ? 'Aqui o viés custa mais que a redução de variância.' : 'Os riscos coincidem.'}`,
      `Em ${fmt(p.query)}, uma nova leitura tem faixa preditiva de 95% de ${fmt(mean - delta)} a ${fmt(mean + delta)} kWh. A largura depende das temperaturas medidas e das variâncias assumidas. Mudar só os consumos desloca a faixa. Valores negativos expõem um limite físico deste modelo gaussiano.`,
      `Pesos (b, w, v) = (${[model.b, model.w, model.v].map(fmt).join(' / ')}). Gradiente do próximo passo = (${[gradient.b, gradient.w, p.hidden ? gradient.v : 0].map(fmt).join(' / ')}). A reta inicial dá erro de validação ${fmt(((predict(base, -0.5) - 2) ** 2 + (predict(base, 0.5) - 3) ** 2) / 2)}. ${p.hidden ? 'Compare com o erro de validação atual mantendo os mesmos dados.' : 'O peso da dobra está congelado em zero. A reta já está no mínimo.'}`,
    ][i];
    for (const input of controls) {
      if (input.type === 'checkbox') input.checked = p.hidden;
      else {
        const key = input.name;
        const value = key.startsWith('y') ? p.y[Number(key[1])] : p[key];
        input.value = value;
        input.previousElementSibling.value = fmt(value);
      }
    }
    progress.estufa = p;
    save();
  }
  function stop() {
    clearInterval(timer);
    timer = undefined;
    if (i === 3) el('[data-play]').textContent = 'Treinar';
  }
  for (const input of controls)
    input.oninput = () => {
      stop();
      const key = input.name;
      if (key.startsWith('y')) p.y[Number(key[1])] = input.valueAsNumber;
      else p[key] = input.type === 'checkbox' ? input.checked : input.valueAsNumber;
      draw();
    };
  let dragging;
  svg.onpointerdown = (e) => {
    if (!e.target.hasAttribute('data-point')) return;
    stop();
    dragging = { index: Number(e.target.dataset.point), fromY, id: e.pointerId };
    svg.setPointerCapture(e.pointerId);
  };
  svg.onpointermove = (e) => {
    if (dragging?.id !== e.pointerId) return;
    const { y } = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse());
    p.y[dragging.index] = Math.max(0, Math.min(6, Math.round(10 * dragging.fromY(y)) / 10));
    draw();
  };
  svg.onlostpointercapture = () => {
    dragging = undefined;
  };
  el('[data-restore]').onclick = () => {
    stop();
    Object.assign(p, defaults, { y: [...defaults.y] });
    draw();
  };
  if (i === 3) {
    el('[data-notebook]').onclick = () => {
      const link = document.createElement('a');
      const file = new Blob([JSON.stringify(notebook(p), null, 2)], { type: 'application/x-ipynb+json' });
      link.href = URL.createObjectURL(file);
      link.download = 'estufa-pytorch.ipynb';
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 1000);
    };
    const step = () => {
      p.epochs = Math.min(300, p.epochs + 1);
      draw();
      if (p.epochs === 300) stop();
    };
    el('[data-next-step]').onclick = () => {
      stop();
      step();
    };
    el('[data-play]').onclick = () => {
      if (timer) return stop();
      if (p.epochs === 300) p.epochs = 0;
      el('[data-play]').textContent = 'Pausar';
      timer = setInterval(step, 70);
    };
  }
  const form = el('.prep-question'),
    result = form.querySelector('[role=status]');
  const [, answer, hint, worked] = study[i].gate;
  el('[data-help]').onclick = () => (result.textContent = hint);
  form.onsubmit = (e) => {
    e.preventDefault();
    const correct = Math.abs(parse(form.elements.answer.value) - answer) < 1e-6;
    result.textContent = correct ? 'Correto! ' + worked : hint;
    if (correct) {
      progress[studioLinks[i][0]] = { passed: true };
      el('[aria-current=step] small').textContent = '✓ · ' + study[i].book.toUpperCase();
      save();
    }
  };
  el('[data-sync]').onclick = () => {
    const code = el('.python-code');
    const chunk = /# Parâmetros\n[\s\S]*?\n# Modelo/;
    if (!chunk.test(code.value)) {
      el('.python-status').textContent = 'Restaure os marcadores de parâmetros e modelo para sincronizar.';
      return;
    }
    code.value = code.value.replace(chunk, '# Parâmetros\n' + parameters(p) + '\n# Modelo');
    el('.python-status').textContent = 'Parâmetros atualizados. Execute o programa para comparar.';
  };
  draw();
  const dispose = bindEditor(root, { source: source(i, p), filename: 'estufa-' + (i + 1) + '.py' });
  return () => {
    stop();
    dispose();
  };
}
