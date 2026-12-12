import { pageKeys } from './digits/course.js';
import { routes } from './transformer/course.js';
import './projects.css';

const projects = [
  {
    pages: pageKeys,
    tag: 'Visão computacional',
    title: 'Como a rede lê sua letra?',
    intro: 'Desenhe um dígito, investigue 1.797 imagens reais e teste a rede com imagens deslocadas.',
  },
  {
    pages: routes,
    tag: 'Transformer de bolso',
    title: 'Como a rede usa o contexto?',
    intro: 'Treine duas camadas de atenção, troque uma ativação e meça o efeito na resposta.',
  },
];

function glyph(index) {
  const draw = (n, render) => Array.from({ length: n }, (_, i) => render(i)).join('');
  const eight = [
    '00488400',
    '04924940',
    '06900960',
    '02888820',
    '05933950',
    '08300380',
    '04855840',
    '00499400',
  ].join('');
  const pixels = () =>
    draw(
      64,
      (i) =>
        `<rect x="${6 + 8 * (i % 8)}" y="${6 + 8 * Math.floor(i / 8)}" rx="1.6" width="7" height="7" opacity="${0.07 + 0.1 * Number(eight[i])}"/>`,
    );
  const paths = () =>
    draw(
      6,
      (
        i,
      ) => `<path d="M${8 + i * 12} 19C${8 + i * 12} 38 56 30 56 57" stroke="currentColor" fill="none" stroke-width="${i === 2 ? 4 : 1.5}" opacity="${i === 2 ? 1 : 0.4}"/>
 <rect x="${3 + i * 12}" y="8" rx="3" width="10" height="13" opacity="${i === 2 ? 1 : 0.42}"/>`,
    ) + '<rect x="49" y="55" width="14" height="14" rx="4"/>';
  return `<svg viewBox="0 0 76 76" fill="currentColor" aria-hidden="true">${index ? paths() : pixels()}</svg>`;
}

export function projectsPanel(progress, icon) {
  return `<section class="research-projects" aria-label="Projetos de pesquisa">${projects
    .map(({ pages, tag, title, intro }, i) => {
      const done = pages.filter(([id]) => progress[id]?.passed).length;
      const next = pages.find(([id]) => !progress[id]?.passed);
      return `<a href="#/${(next ?? pages[0])[0]}" class="research-project">
      <small>${tag}</small>${glyph(i)}
      <h2>${title}</h2><p>${intro}</p>
      <div><span>${next ? (done ? 'Continuar' : 'Iniciar projeto') : 'Revisar'} ${icon('arrow', 16)}</span>
      <span>${done}/${pages.length} etapas</span></div>
    </a>`;
    })
    .join('')}</section>`;
}
