import { projectsPanel } from './projects.js';
import { viewport } from './spatial.js';
import { acts } from './curriculum.js';

const details = [
  'Vetores, matrizes, decomposições e cálculo',
  'Probabilidade, funções de perda e generalização',
  'Camadas, backpropagation e otimização',
  'Convoluções, memória e atenção',
  'Modelos generativos e experimentos científicos',
];
const range = (n) => Array.from({ length: n }, (_, i) => i);
function artwork(id) {
  const many = (n, fn) => range(n).map(fn).join('');
  const drawings = [
    `<g transform="translate(59 53)" stroke-width="1.15">
      ${many(9, (i) => `<path opacity=".25" d="M${-44 + i * 7} ${-6 - i * 3}l36 19 M${-44 + i * 4.5} ${-6 + i * 2.375}l56 -24"/>`)}
      <path d="M0 0l-39 -14m0 0 7 -1m-7 1 5 5M0 0l0 -44m0 0 -4 6m4 -6 4 6M0 0l35 -20m0 0 -7 0m7 0 -4 6" stroke-width="2.4"/>
      <path d="M0 -44l35 24v24L0 -20z" fill="currentColor" fill-opacity=".13" stroke-dasharray="3 3"/>
      <circle r="3" fill="currentColor"/></g>`,
    many(
      12,
      (i) =>
        `<path d="M6 ${62 - i * 0.6} C${53 - i * 2} 61 ${47 - i * 2} ${36 - i * 2} ${73 - i * 2} ${36 - i * 2} S${88 - i * 2} 56 108 57" fill="currentColor" fill-opacity=".05"/>`,
    ),
    [3, 5, 4, 2]
      .map((n, l, ns) =>
        many(n, (i) => {
          const node = (layer, j) => [13 + layer * 29, 40 + (j - (ns[layer] - 1) / 2) * 15];
          return (
            (ns[l + 1]
              ? many(ns[l + 1], (j) => `<path opacity=".46" d="M${node(l, i)}L${node(l + 1, j)}"/>`)
              : '') + `<circle cx="${node(l, i)[0]}" cy="${node(l, i)[1]}" r="4" fill="currentColor"/>`
          );
        }),
      )
      .join(''),
    many(
      4,
      (
        i,
      ) => `<g transform="translate(${11 + i * 19},${22 - i * 4}) skewY(23)"><rect width="31" height="38" rx="2" fill="var(--panel)"/><rect width="31" height="38" rx="2" fill="currentColor" fill-opacity=".14"/>
      ${many(4, (j) => `<path opacity=".6" d="M${j * 7.75} 0v38 M0 ${j * 9.5}h31"/>`)}<rect x="${i * 7.75}" y="${i * 9.5}" width="7.75" height="9.5" fill="currentColor"/></g>`,
    ),
    many(
      20,
      (i) =>
        `<ellipse cx="${36 + 2.2 * i}" cy="40" rx="14" ry="29" transform="rotate(${i * 10} ${36 + 2.2 * i} 40)" opacity=".7"/>`,
    ),
  ];
  return `<svg class="act-art" aria-hidden="true" viewBox="0 0 114 80" stroke="currentColor" fill="none" stroke-linecap="round" stroke-linejoin="round">${drawings[id - 1]}</svg>`;
}
export function home(icon, completed, steps, count, progress) {
  const start = steps ? 'jornada' : 'contar';
  return `<div class="home-hero">
    <div class="home-hero-content">
      <span class="home-kicker"><i></i> CURSO INTERATIVO</span>
      <h1>Da matemática<br>à <em>inteligência <br>artificial.</em></h1>
      <p>Explore a matemática em 3D, construa redes em Python e PyTorch e descubra como os dados mudam o que elas aprendem.</p>
      <div class="home-actions"><a class="primary-button" href="#/${start}">${steps ? 'Continuar jornada' : 'Começar do zero'} ${icon('arrow', 18)}</a>
        <a class="home-secondary" href="#/espaco">${icon('cube', 17)} Explorar 3D</a></div>
    </div>
    ${viewport(icon, true)}
  </div>
  ${projectsPanel(progress,icon)}
  <section class="course-path">
    <div class="course-path-heading"><h2>Trilha de aprendizado</h2>
      <span>5 atos <b>·</b> 15 lições <b>·</b> ${count} exercícios</span>
    </div>
    <div class="course-acts">${acts
      .map((act) => {
        const total = act.lessons.filter(([id]) => completed.has(id)).length;
        return `<a class="course-act art-${act.id}" href="#/ato-${act.id}">
        <div class="act-cover"><span class="course-act-index">ATO 0${act.id}</span>${artwork(act.id)}</div>
        <h3>${act.title}</h3>
        <p>${details[act.id - 1]}</p>
        <span class="course-act-end"><progress aria-label="Lições no ato ${act.id}" value="${total}" max="${act.lessons.length}"></progress>${total}/${act.lessons.length} lições ${icon('arrow', 17)}</span>
      </a>`;
      })
      .join('')}
    <a class="course-act art-6" href="#/construtor"><div class="act-cover"><span class="course-act-index">OFICINA</span>${icon('code', 55)}</div>
      <h3>Construtor de redes</h3><p>Desenhe dados, escolha camadas e veja o treino em Python.</p>
      <span class="course-act-end">Construir uma IA ${icon('arrow', 17)}</span></a></div>
  </section>
  <a class="home-library learning-card" href="#/estufa-1">
    ${icon('code',32)}<div><h2>Da reta à rede neural</h2><p>Um experimento em quatro etapas com os mesmos dados de treino.</p></div>
    ${icon('arrow',22)}</a>
  <a class="home-library learning-card" href="#/biblioteca">
    ${icon('library',32)}<div><h2>Biblioteca de matemática e IA</h2><p>Quatro livros · 69 desafios em Python · 6 oficinas</p></div>
    ${icon('arrow',22)}</a>`;
}
