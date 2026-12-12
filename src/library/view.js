import { projectsPanel } from '../projects.js';
import { routes as transformerRoutes,unitIndex } from '../transformer/course.js';
import { transformerPage,bindTransformer } from '../transformer/view.js';
import { pageKeys, indexFor } from '../digits/course.js';
import { digitsPage, bindDigits } from '../digits/view.js';
import { studioLinks, studioIndex, studioPage, bindStudio, invitation } from './studio.js';
import { problems } from './problems.js';
import { practice, checkList, bindPractice } from './practice.js';
import { sessions, sessionIndex, workshopPage, bindWorkshop } from './workshop-view.js';
import { books, chapters, chapterById, readingPaths, pythonSource } from './catalog.js';
import { bindEditor, codeEditor, escapeHtml } from '../python-editor.js';
import './library.css';

const fmt = (n) =>
  n !== 0 && Math.abs(n) < 0.0001
    ? n.toExponential(2).replace('.', ',')
    : Number(n.toFixed(4)).toLocaleString('pt-BR', { maximumFractionDigits: 4 });
export const libraryLinks = [
  ...transformerRoutes,
  ...pageKeys,
  ...sessions,
  ...studioLinks,
  ['biblioteca', 'Biblioteca'],
  ...books.map((b) => [b.id, b.name]),
  ...chapters.map((ch) => [ch.id, ch.book.id.toUpperCase() + ' · ' + ch.title]),
];
export const libraryTitle = (id) => libraryLinks.find(([key]) => key === id)?.[1];
const allFor = (b) => chapters.filter((ch) => ch.book === b);
const normalized = (s) =>
  s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
const status = (ch, progress) => progress[ch.id]?.passed;
const next = (book, progress) => allFor(book).find((ch) => !status(ch, progress)) ?? allFor(book)[0];
function chapterLink(ch, progress, icon) {
  const completed = status(ch, progress);
  const record = progress[ch.id];
  return `<a class="chapter-link" href="#/${ch.id}"><span class="book-short">${ch.book.id.toUpperCase()} · ${ch.index + 1}</span><span>${ch.title}${!completed && (record?.implemented || record?.calculated) ? '<small> · 1/2</small>' : ''}</span>${icon(completed ? 'check' : 'arrow', 15)}</a>`;
}
function shelf(progress, icon) {
  const completed = chapters.filter((ch) => status(ch, progress)).length;
  return `<div class="hero"><div class="eyebrow">ESTUDO DIRIGIDO · ${completed} DE 69 UNIDADES</div>
    <h1>Biblioteca</h1><p>Escolha um capítulo, experimente com os dados e deduza a solução. Para concluir cada unidade, resolva o cálculo e implemente uma regra em Python que funcione em cenários diferentes.</p></div>
    ${projectsPanel(progress,icon)}
    ${invitation()}
    <label class="book-search">${icon('search')}<input type="search" placeholder="Buscar um tema nos quatro livros" aria-label="Buscar na biblioteca"></label>
    <div class="book-results" hidden></div>
    <div class="shelf">${books
      .map((book) => {
        const n = allFor(book).filter((ch) => status(ch, progress)).length;
        return `<article class="learning-card book-card ${book.id}">
        <div class="cover"><span>${book.id.toUpperCase()}</span><div>${Array.from({ length: 16 }, (_, i) => `<i style="--i:${i}"></i>`).join('')}</div></div>
        <div class="book-info"><span>${book.edition} · ${book.id === 'prml' ? '14 capítulos + 5 apêndices' : book.chapters.length + ' capítulos'}</span>
          <h2><a href="#/${book.id}">${book.name}</a></h2><p>${book.author}</p>
          <progress max="${book.chapters.length}" value="${n}" aria-label="Unidades concluídas em ${book.name}"></progress>
          <div class="flex-buttons"><a href="#/${book.id}" class="secondary-button">Ementa</a><a href="#/${next(book, progress).id}" class="primary-button">${n === book.chapters.length ? 'Revisar' : n ? 'Continuar' : 'Estudar'} ${icon('arrow', 14)}</a></div></div>
      </article>`;
      })
      .join('')}</div>
    <section class="cross-study"><h2>Seis oficinas para cruzar os livros</h2>
    ${readingPaths.map(([title, subtitle, keys], i) => `<details class="learning-card"><summary>${title}</summary><p>${subtitle}</p><a class="primary-button" href="#/${sessions[i][0]}">${progress[sessions[i][0]]?.passed ? '✓ ' : ''}Oficina · ${sessions[i][1]} →</a>${keys.map((key) => chapterLink(chapterById(key), progress, icon)).join('')}</details>`).join('')}</section>`;
}
function contents(book, progress, icon) {
  return `<div class="hero"><a class="eyebrow" href="#/biblioteca">← BIBLIOTECA</a><h1>${book.name}</h1><p>${book.author} · ${book.edition}</p>
    <div class="flex-buttons"><a class="primary-button" href="#/${next(book, progress).id}">Continuar o estudo ${icon('arrow', 16)}</a>
    <a class="secondary-button" href="${book.url}" target="_blank" rel="noopener noreferrer">Página da obra ↗</a></div></div>
    ${invitation(books.indexOf(book))}
    <section class="learning-card contents">${allFor(book)
      .map(
        (ch) =>
          `${book.parts[ch.index + 1] ? `<h2>${book.parts[ch.index + 1]}</h2>` : ''}${chapterLink(ch, progress, icon)}`,
      )
      .join('')}</section>`;
}

export function libraryMarkup(id, progress, icon) {
  if(unitIndex(id)>=0)return transformerPage(unitIndex(id),progress);
  if (indexFor(id) >= 0) return digitsPage(indexFor(id), progress);
  if (studioIndex(id) >= 0) return studioPage(studioIndex(id), progress);
  if (sessionIndex(id) >= 0) return workshopPage(sessionIndex(id), progress);
  if (id === 'biblioteca') return shelf(progress, icon);
  const book = books.find((b) => b.id === id);
  if (book) return contents(book, progress, icon);
  const ch = chapterById(id),
    list = allFor(ch.book),
    following = list[ch.index + 1];
  const linked = readingPaths
    .filter(([, , ids]) => ids.includes(id))
    .flatMap(([, , ids]) => ids)
    .map(chapterById)
    .filter((x) => x.book !== ch.book);
  const nearby = chapters.filter((x) => x.bridge === ch.bridge && x.book !== ch.book);
  const related = [...new Set([...linked, ...nearby])].slice(0, 4);
  const record = progress[id] ?? {};
  if (record.passed && !record.implemented) record.calculated = true;
  return `<div class="hero"><a href="#/${ch.book.id}" class="eyebrow">← ${ch.book.id.toUpperCase()} · ${ch.number.toUpperCase()}</a>
    <h1>${ch.title}</h1><p>${ch.intuition}</p></div>
    <section class="learning-card field-guide reading">
      <h2>Preveja antes de calcular</h2>
      <div class="predict"><p class="predict-question"></p>
      <div class="flex-buttons"><button data-guess="1">Aumenta</button><button data-guess="-1">Diminui</button><button data-guess="0">Fica igual</button></div>
      <p role="status" class="predict-verdict"></p></div>
      <div class="lab-content"><div class="plot-frame"><div class="plot"></div><strong class="base-read"></strong></div>
        <div class="spatial-fields basic-fields"><label>${ch.input}<output></output>
          <input name="experiment" type="range" min="${ch.min}" max="${ch.max}" step="${ch.step}" value="${ch.start}"></label>
          <button class="secondary-button" data-pin>Marcar posição</button><p class="difference" role="status"></p>
        </div>
      </div>
      <h2>Da conta à notação</h2><p>${ch.numeric}</p>$$${ch.formula}$$
      <p>${ch.reasoning}</p>
      <details class="reproduce"><summary>Explorar a curva no editor Python</summary>
      <p>Confira os extremos e a posição inicial. Para comparar outra posição, copie o valor do controle para o programa e execute.</p>
      <button class="secondary-button" data-copy>Atualizar x no editor</button>
      ${codeEditor(pythonSource(ch))}
      </details>
    </section>
    <section class="learning-card field-guide reading">
      <h2>Portão de domínio</h2>
      <div class="chapter-checks" role="status">${checkList(record)}</div>
      <span class="eyebrow">01 · CÁLCULO À MÃO</span>
      <form class="prep-question"><label class="gym-field">${ch.gate[0]}<input name="answer" required inputmode="decimal" autocomplete="off"></label>
        <div class="flex-buttons"><button class="primary-button">Conferir resposta</button><button type="button" class="secondary-button" data-tip-step>Uma dica</button></div>
        <p role="status">${record.calculated ? 'Cálculo concluído.' : ''}</p>
        <details><summary>Gabarito comentado</summary><p>${ch.gate[3]}</p></details>
      </form>
      ${practice(id, record)}
      <h2>Leve a ideia a outro problema</h2><p>${ch.transfer[0]}</p>
      <label class="reflection">Sua explicação em palavras próprias<textarea rows="4" maxlength="3000" placeholder="Que hipótese você usou? Em que situação ela deixaria de valer?">${escapeHtml(progress[id]?.note ?? '')}</textarea></label>
      <small class="note-state" role="status"></small>
      <details><summary>Comparar com a explicação</summary><p>${ch.transfer[1]}</p></details>
      <div class="journey-next"><a href="#/${ch.bridge}">Revisar o fundamento →</a><a href="#/${following?.id ?? ch.book.id}">${following?.title ?? 'Voltar à ementa'} →</a></div>
    </section>
    <section class="learning-card contents"><h2>Continue o estudo</h2>
      ${readingPaths.map(([, , ids], i) => (ids.includes(id) ? `<a class="chapter-link" href="#/${sessions[i][0]}">Oficina · ${sessions[i][1]} →</a>` : '')).join('')}
      <a class="chapter-link" href="#/digitos-${books.indexOf(ch.book) + 1}">Projeto Dígitos · ${pageKeys[books.indexOf(ch.book)][1]}</a>
      <a class="chapter-link" href="#/estufa-${books.indexOf(ch.book) + 1}">Investigação · Da reta à rede neural →</a>
      ${related.map((other) => chapterLink(other, progress, icon)).join('')}
      <a class="chapter-link" href="#/biblioteca">Consultar os quatro livros ${icon('arrow', 16)}</a>
    </section>`;
}

function chart(ch, x, pin) {
  const steps = Math.round((ch.max - ch.min) / ch.step),
    n = Math.min(180, steps);
  const points = Array.from({ length: n + 1 }, (_, i) => ch.min + Math.round((i * steps) / n) * ch.step);
  const values = points.map(ch.f);
  const min = Math.min(0, ...values),
    max = Math.max(1e-8, ...values);
  const X = (v) => 68 + (356 * (v - ch.min)) / (ch.max - ch.min),
    Y = (v) => 207 - (174 * (v - min)) / (max - min);
  const label = (x, y, v) =>
    `<text x="${x}" y="${y}" font-size="12" fill="#cddaff" text-anchor="middle">${fmt(v)}</text>`;
  const marker = (
    x,
    color,
  ) => `<path d="M${X(x)} 207V${Y(ch.f(x))}H68" fill="none" stroke="${color}" stroke-dasharray="4 4"/>
      <circle cx="${X(x)}" cy="${Y(ch.f(x))}" r="6" fill="${color}"/>`;
  const graphic =
    ch.step === 1 && steps < 45
      ? points
          .map(
            (v, i) =>
              `<path d="M${X(v)} ${Y(0)}V${Y(values[i])}" stroke="#82dcd7" stroke-width="${Math.min(12, 215 / n)}"/>`,
          )
          .join('')
      : `<polyline fill="none" stroke="#69e8d5" stroke-width="3" points="${points.map((v, i) => X(v) + ',' + Y(values[i])).join(' ')}"/>`;
  return `<svg viewBox="0 0 450 242" aria-label="${ch.metric} ${fmt(ch.f(x))}">
    ${Array.from({ length: 5 }, (_, i) => {
      const v = min + (i * (max - min)) / 4,
        u = ch.min + (i * (ch.max - ch.min)) / 4;
      return `<path d="M68 ${Y(v)}H424 M${X(u)} 33V207" stroke="#3b465d"/>${label(32, Y(v) + 4, v)}${label(X(u), 227, u)}`;
    }).join(
      '',
    )}<path d="M68 ${Y(0)}H424" stroke="#ccd2ed"/>${graphic}${pin === null ? '' : marker(pin, '#bcb1ff')}${marker(x, '#ffd28a')}</svg>`;
}

export function bindLibrary(root, id, progress, save, icon, parse) {
  if(unitIndex(id)>=0)return bindTransformer(root,unitIndex(id),progress,save,parse);
  const el = (s) => root.querySelector(s);
  if (indexFor(id) >= 0) return bindDigits(root, indexFor(id), progress, save, parse);
  if (studioIndex(id) >= 0) return bindStudio(root, studioIndex(id), progress, save, parse);
  if (sessionIndex(id) >= 0) return bindWorkshop(root, sessionIndex(id), progress, save, parse);
  if (id === 'biblioteca') {
    const results = el('.book-results');
    el('input').oninput = (e) => {
      const term = normalized(e.target.value.trim());
      results.hidden = !term;
      el('.shelf').hidden = el('.cross-study').hidden = !!term;
      const matches = chapters.filter((ch) =>
        normalized(
          [
            ch.title,
            ch.book.name,
            ch.book.id,
            ch.reasoning,
            ch.transfer.join(' '),
            ch.numeric,
            problems[ch.id].title,
            problems[ch.id].prompt,
            problems[ch.id].trap,
          ].join(' '),
        ).includes(term),
      );
      results.innerHTML = matches.length
        ? matches.map((ch) => chapterLink(ch, progress, icon)).join('')
        : 'Nenhum capítulo encontrado. Tente uma expressão mais curta.';
    };
    return;
  }
  const ch = chapterById(id);
  if (!ch) return;
  const range = el('[name=experiment]'),
    form = el('.prep-question'),
    feedback = form.querySelector('[role=status]');
  const record = (progress[id] ??= {});
  function complete(key) {
    record[key] = true;
    if (record.calculated && record.implemented) record.passed = true;
    el('.chapter-checks').innerHTML = checkList(record);
    if (!save()) el('.chapter-checks').append('Sem armazenamento local.');
  }
  bindPractice(root, id, record, save, complete);
  let pin = null;
  function draw() {
    const x = range.valueAsNumber;
    range.previousElementSibling.value = fmt(x);
    el('.plot').innerHTML = chart(ch, x, pin);
    el('.base-read').textContent = ch.metric + ' = ' + fmt(ch.f(x));
    if (pin !== null)
      el('.difference').textContent =
        'Em ' +
        fmt(pin) +
        ', a medida era ' +
        fmt(ch.f(pin)) +
        '. Variação de ' +
        fmt(ch.f(x) - ch.f(pin)) +
        '.';
  }
  function question() {
    const x = range.valueAsNumber;
    const target = x === ch.max ? ch.min : ch.max;
    el('.predict-question').textContent =
      'Se “' +
      ch.input +
      '” passar de ' +
      fmt(x) +
      ' para ' +
      fmt(target) +
      ', o que acontece com “' +
      ch.metric +
      '”?';
    el('.predict-verdict').textContent = '';
    for (const button of root.querySelectorAll('[data-guess]')) {
      button.onclick = () => {
        const before = ch.f(x),
          after = ch.f(target);
        const diff = after - before;
        const direction =
          Math.abs(diff) < Number.EPSILON * 8 * Math.max(1, Math.abs(before), Math.abs(after))
            ? 0
            : Math.sign(diff);
        const ok = direction === Number(button.dataset.guess);
        pin = x;
        range.value = target;
        draw();
        question();
        el('.predict-verdict').textContent =
          (ok ? 'Previsão confirmada. ' : 'Confira os marcadores. ') +
          'De ' +
          fmt(x) +
          ' a ' +
          fmt(target) +
          ', a medida ' +
          (direction === 0
            ? 'permaneceu em ' + fmt(before)
            : (direction > 0 ? 'subiu' : 'caiu') + ' de ' + fmt(before) + ' para ' + fmt(after)) +
          '. Mova o controle para testar outro trecho.';
      };
    }
  }
  range.oninput = () => {
    draw();
    question();
  };
  el('[data-pin]').onclick = () => {
    pin = range.valueAsNumber;
    draw();
  };
  el('[data-copy]').onclick = () => {
    const textarea = el('.python-code');
    if (!/^x = .*$/m.test(textarea.value)) {
      el('[data-copy]').textContent = 'Restaure a linha x = no editor';
      return;
    }
    textarea.value = textarea.value.replace(/^x = .*$/m, 'x = ' + range.value);
    el('[data-copy]').textContent = 'x atualizado para ' + fmt(range.valueAsNumber);
  };
  el('[data-tip-step]').onclick = () => (feedback.textContent = ch.gate[2]);
  form.onsubmit = (e) => {
    e.preventDefault();
    const correct = Math.abs(parse(form.elements.answer.value) - ch.gate[1]) < 1e-6;
    feedback.textContent = correct ? 'Correto! ' + ch.gate[3] : ch.gate[2];
    if (correct) complete('calculated');
  };
  el('.reflection textarea').oninput = (e) => {
    record.note = e.target.value;
    el('.note-state').textContent = save()
      ? 'Anotação salva neste navegador.'
      : 'O armazenamento local está indisponível. Copie sua anotação antes de sair.';
  };
  draw();
  question();
  return bindEditor(root, { source: pythonSource(ch), filename: id + '.py' });
}

export function libraryProgress(id, progress) {
  if(unitIndex(id)>=0)return ['Transformer',transformerRoutes.filter(([key])=>progress[key]?.passed).length,5,'etapas concluídas'];
  if (indexFor(id) >= 0)
    return ['Dígitos', pageKeys.filter(([key]) => progress[key]?.passed).length, 5, 'etapas concluídas'];
  if (studioIndex(id) >= 0)
    return [
      'Estufa',
      studioLinks.filter(([key]) => progress[key]?.passed).length,
      studioLinks.length,
      'etapas concluídas',
    ];
  if (sessionIndex(id) >= 0)
    return [
      'Oficinas',
      sessions.filter(([key]) => progress[key]?.passed).length,
      sessions.length,
      'oficinas concluídas',
    ];
  const book = chapterById(id)?.book ?? books.find((b) => b.id === id);
  const subset = book ? allFor(book) : chapters;
  return [
    book ? book.id.toUpperCase() : 'Biblioteca',
    subset.filter((ch) => status(ch, progress)).length,
    subset.length,
    'unidades concluídas',
  ];
}
