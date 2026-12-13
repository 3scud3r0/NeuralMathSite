import { basics } from './basics.js';
import { acts } from './curriculum.js';
import { mathematics } from './mathematics.js';
import { training, trainMarkup, bindTraining } from './training.js';

const pairs = (chapters) => chapters.map((ch) => [ch.id, ch.title]);
const slice = (a, b) => pairs(mathematics.slice(a, b));
const chapters = [
  ['Comece pelas quantidades', basics.map((v, i) => ['base-' + i, v.title])],
  ['Geometria e cálculo', acts[0].lessons],
  ['Projeções, derivadas e curvatura', slice(0, 4)],
  ['Incerteza e estatística', [...acts[1].lessons, ...slice(4, 8)]],
  ['Matemática das redes e das decisões', [...acts[2].lessons, ...slice(8)]],
  ['Construção, treino e refinamento', pairs(training.slice(0, 4))],
  ['Arquiteturas, reforço e raciocínio', [...acts[3].lessons, ...pairs(training.slice(4))]],
  ['Pesquisa e experimentação', acts[4].lessons],
];
const path = chapters.flatMap((c) => c[1]);
export const journeyLinks = [['jornada', 'Jornada guiada'], ...pairs(mathematics), ...pairs(training)];
export const journeyTitle = (id) => journeyLinks.find(([key]) => key === id)?.[1];
const done = (state, key) =>
  state.completed.includes(key) ||
  state.journey.includes(key) ||
  (key.startsWith('base-') && state.basics.includes(+key.slice(5)));
const locked = (state, key) =>
  training.some((t) => t.id === key) &&
  path
    .slice(
      0,
      path.findIndex((p) => p[0] === key),
    )
    .some(([id]) => !done(state, id));
const missing = (state) => path.find(([key]) => !done(state, key));
const fmt = (n) => Number(n.toFixed(3)).toLocaleString('pt-BR');

export function journeyNext(state) {
  const next = missing(state);
  return `<div class="journey-next"><a href="#/jornada">Jornada guiada</a><a href="#/${next?.[0] ?? 'projeto'}">${next ? 'Continuar em ' + next[1] : 'Abrir o projeto final'} →</a></div>`;
}

export function journeyMarkup(id, state, icon) {
  if (id === 'jornada') {
    const next = missing(state);
    const total = path.filter(([key]) => done(state, key)).length;
    return `<div class="hero"><div class="eyebrow">JORNADA GUIADA · ${total} DE ${path.length} ETAPAS</div>
      <h1>Construa uma rede do zero</h1>
      <p>Comece com uma proporção. Aprenda a medir o erro, derive como cada peso o modifica e implemente a mesma rede à mão e em PyTorch. Depois investigue o que acontece quando os dados mudam.</p></div>
      <section class="learning-card journey-start"><progress value="${total}" max="${path.length}" aria-label="Jornada concluída"></progress>
        <p>A construção guiada abre após os 24 portões de matemática. Cada etapa prática depende das anteriores. Você pode rever a teoria e usar os laboratórios livres a qualquer momento.</p>
        <div class="flex-buttons"><a class="primary-button" href="#/${next?.[0] ?? 'projeto'}">${next ? next[1] : 'Projeto final'} ${icon('arrow', 16)}</a>
        <a href="#/contar" class="secondary-button">Antes das frações · comece do zero</a>
        <a href="#/preparacao" class="secondary-button">Primeiros passos em Python</a></div>
      </section>
      <div class="journey-list">${chapters
        .map(
          ([name, items], i) => `<section class="learning-card">
        <div class="section-heading"><span class="step-number">0${i + 1}</span><h2>${name}</h2></div>
        ${items.map(([key, title]) => `<a href="#/${key}" class="${done(state, key) ? 'passed' : key === next?.[0] ? 'next' : ''}">${icon(done(state, key) ? 'check' : locked(state, key) ? 'lock' : training.some((t) => t.id === key) ? 'code' : 'book', 16)} ${title} ${icon('chevron', 14)}</a>`).join('')}
      </section>`,
        )
        .join('')}</div>
      <div class="lab-extras"><a class="secondary-button" href="#/memoria">Treinar uma cabeça de atenção</a>
      <a class="secondary-button" href="#/projeto">Planejar uma ablação</a><a class="secondary-button" href="#/digitos-1">Investigar dígitos manuscritos</a><a class="secondary-button" href="#/transformer-1">Treinar um Transformer</a></div>`;
  }
  const ch = [...mathematics, ...training].find((c) => c.id === id);
  if (locked(state, id))
    return `<div class="hero"><div class="eyebrow">${icon('lock')} JORNADA GUIADA</div><h1>${ch.title}</h1>
    <p>Conclua as etapas anteriores para liberar este laboratório. Os acertos nas lições da trilha já contam aqui.</p></div>${journeyNext(state)}`;
  const index = path.findIndex((p) => p[0] === id);
  const [question] = ch.gate;
  return `<div class="hero"><a class="eyebrow" href="#/jornada">← JORNADA GUIADA · ETAPA ${index + 1} DE ${path.length}</a>
    <h1>${ch.title}</h1><p>${ch.intro}</p></div>
    ${
      ch.axes
        ? `<section class="learning-card field-guide">
      <h2>Experimente</h2><p>${ch.task}</p>
      <div class="lab-content"><div class="plot-frame"><div class="plot"></div><strong class="base-read"></strong></div>
        <div class="spatial-fields basic-fields">${ch.axes.map(([name, min, max, step, v]) => `<label>${name}<output></output><input aria-label="${name}" type="range" min="${min}" max="${max}" step="${step}" value="${v}"></label>`).join('')}</div></div>
      <h2>Faça a conta</h2><p>${ch.example}</p><h2>Derive a regra</h2>${ch.body}</section>`
        : trainMarkup(ch)
    }
    <section class="learning-card field-guide path-check"><h2>Portão de domínio</h2><form class="prep-question">
      <label class="gym-field">${question}<input required name="result" autocomplete="off" inputmode="decimal"></label>
      <button class="primary-button">Verificar resposta</button><p role="status">${done(state, id) ? 'Etapa concluída.' : ''}</p>
      <details><summary>Gabarito comentado</summary><p>${ch.gate[3]}</p></details>
    </form></section><div class="path-end">${journeyNext(state)}</div>`;
}

function graph(root, ch) {
  const inputs = [...root.querySelectorAll('.basic-fields input')];
  function draw() {
    const [x, b] = inputs.map((i) => i.valueAsNumber);
    inputs.forEach((i) => (i.previousElementSibling.value = fmt(i.valueAsNumber)));
    const [, lo, hi] = ch.axes[0];
    const xx = (i) => lo + (i * (hi - lo)) / 150;
    const values = Array.from({ length: 151 }, (_, i) => ch.f(xx(i), b));
    const min = Math.min(0, ...values),
      max = Math.max(1, ...values);
    const X = (x) => 55 + (355 * (x - lo)) / (hi - lo),
      Y = (y) => 203 - (175 * (y - min)) / (max - min);
    const val = ch.f(x, b);
    const label = (a, y, v) =>
      `<text x="${a}" y="${y}" fill="#cbd8fa" text-anchor="middle" font-size="12">${fmt(v)}</text>`;
    root.querySelector('.plot').innerHTML = `<svg viewBox="0 0 440 242" aria-label="${ch.value} ${fmt(val)}">
      ${Array.from({ length: 5 }, (_, i) => {
        const v = min + (i * (max - min)) / 4,
          u = lo + (i * (hi - lo)) / 4;
        return `<path d="M55 ${Y(v)}H410 M${X(u)} 28V203" stroke="#36425a"/>${label(26, Y(v) + 4, v)}${label(X(u), 225, u)}`;
      }).join('')}
      <path stroke="#8a9abf" d="M55 ${Y(0)}H410"/>
      <polyline stroke="#70e8d9" stroke-width="3" fill="none" points="${values.map((v, i) => X(xx(i)) + ',' + Y(v)).join(' ')}"/>
      <path d="M${X(x)} 203V${Y(val)}H55" stroke="#ffcc74" fill="none" stroke-dasharray="4 4"/>
      <circle cx="${X(x)}" cy="${Y(val)}" r="6" fill="#ffcc74"/></svg>`;
    root.querySelector('.base-read').textContent = ch.value + ' = ' + fmt(val);
  }
  inputs.forEach((input) => (input.oninput = draw));
  draw();
}

export function bindJourney(root, id, state, save, parse) {
  if (id === 'jornada' || locked(state, id)) return;
  const ch = [...mathematics, ...training].find((c) => c.id === id);
  const practice = ch.axes ? graph(root, ch) : bindTraining(root, ch);
  const form = root.querySelector('.path-check form');
  form.onsubmit = (e) => {
    e.preventDefault();
    const correct = Math.abs(parse(form.elements.result.value) - ch.gate[1]) < 0.00001;
    const feedback = form.querySelector('[role=status]');
    if (practice && !practice.ready()) {
      feedback.textContent = practice.requirement;
      return;
    }
    feedback.textContent = correct ? 'Correto! ' + ch.gate[3] : ch.gate[2];
    if (correct && !done(state, id)) {
      state.journey.push(id);
      save();
      root.querySelector('.path-end').innerHTML = journeyNext(state);
    }
  };
  return practice?.dispose;
}

export function journeyProgress(state) {
  return ['Jornada guiada', path.filter(([key]) => done(state, key)).length, path.length, 'etapas concluídas'];
}
