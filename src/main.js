import '@fontsource-variable/inter';
import '@fontsource-variable/space-grotesk';
import 'katex/dist/katex.min.css';
import renderMath from 'katex/contrib/auto-render';
import './style.css';
import { acts } from './curriculum.js';
import { glossary as foundationsGlossary, lessons as foundations } from './lessons.js';
import { labs as foundationLabs, number } from './labs.js';
import { advancedGlossary, advancedLessons } from './advanced-lessons.js';
import { advancedLabs } from './advanced-labs.js';
import { challengeIds, gymIndex, mountGym } from './gym.js';
import { symbols } from './symbols.js';

const glossary = { ...foundationsGlossary, ...advancedGlossary };
const lessons = { ...foundations, ...advancedLessons };
const labs = { ...foundationLabs, ...advancedLabs };

const glyphs = {
  logo: '<path d="m3 9 7-4 10 5-6 9-11-4zM3 9l11 4 6-3M10 5l4 8v6"/><circle cx="3" cy="9" r="1.5"/><circle cx="10" cy="5" r="1.5"/><circle cx="20" cy="10" r="1.5"/><circle cx="14" cy="19" r="1.5"/>',
  book: '<path d="M12 6a7 7 0 0 0-9-2v14a8 8 0 0 1 9 2 8 8 0 0 1 9-2V4a7 7 0 0 0-9 2zm0 0v14"/>',
  chevron: '<path d="m9 18 6-6-6-6"/>',
  down: '<path d="m6 9 6 6 6-6"/>',
  arrow: '<path d="M4 12h15m-6-6 6 6-6 6"/>',
  moon: '<path d="M20.7 14.2A8.9 8.9 0 0 1 9.8 3.3a9 9 0 1 0 10.9 10.9Z"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19m0-14-1.5 1.5m-11 11L5 19"/>',
  spark: '<path d="M12 2c1 6 4 9 10 10-6 1-9 4-10 10C11 16 8 13 2 12c6-1 9-4 10-10Z"/>',
  flask: '<path d="M9 3h6m-5 0v7l-6 9a1 1 0 0 0 1 2h14a1 1 0 0 0 1-2l-6-9V3M8 15h8"/>',
  reset: '<path d="M3 12a9 9 0 1 1 3.2 7M3 5v7h7"/>',
  lock: '<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 1 1 8 0v3"/>',
  check: '<path d="m5 12 4 4L19 6"/>',
  menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
  sliders: '<path d="M4 6h5m4 0h7M4 12h10m4 0h2M4 18h3m4 0h9"/><circle cx="11" cy="6" r="2"/><circle cx="16" cy="12" r="2"/><circle cx="9" cy="18" r="2"/>',
  chart: '<path d="M3 3v18h18M7 16l4-6 4 2 5-7"/>',
  code: '<path d="m8 6-6 6 6 6m8-12 6 6-6 6m-3-15-2 18"/>',
};
const icon = (name, size = 18) => `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${glyphs[name]}</svg>`;

const storageKey = 'neuralmath:v1';
const app = document.querySelector('#app');
const allLessonIds = acts.flatMap(act => act.lessons.map(([id]) => id));
const publishedLessons = act => act.lessons.filter(([id]) => Object.hasOwn(lessons, id));
const sandboxId = act => act.id === 1 ? 'sandbox' : `sandbox-${act.id}`;
const findSandbox = id => acts.find(act => act.sandbox && publishedLessons(act).length && sandboxId(act) === id);
const findLessonAct = id => acts.find(act => act.lessons.some(([key]) => key === id));
const firstLesson = publishedLessons(acts[0])[0][0];
const route = (id) => '#/' + id;
const routeId = () => {
  const id = location.hash.slice(2);
  return Object.hasOwn(lessons, id) || findSandbox(id) || id === 'ginasio' || acts.some(act => id === `ato-${act.id}`) ? id : firstLesson;
};

function loadState() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey)) || {};
    return {
      completed: Array.isArray(saved.completed) ? saved.completed.filter(id => allLessonIds.includes(id)) : [],
      theme: saved.theme === 'dark' ? 'dark' : 'light',
      gym: Array.isArray(saved.gym) ? saved.gym.filter(id => challengeIds.includes(id)) : [],
      reports: saved.reports && typeof saved.reports === 'object' && !Array.isArray(saved.reports) ? saved.reports : {},
    };
  } catch {
    return { completed: [], theme: 'light', gym: [], reports: {} };
  }
}

const state = loadState();
const completed = new Set(state.completed);
const gymCompleted = new Set(state.gym);
const save = () => {
  try {
    localStorage.setItem(storageKey, JSON.stringify({ theme: state.theme, completed: [...completed], gym: [...gymCompleted], reports: state.reports }));
  } catch {
    // Keep the active session usable when browser storage is unavailable.
  }
};
const gymUnlocked = () => allLessonIds.every(id => completed.has(id));

function progress(act) {
  const available = publishedLessons(act);
  const count = available.filter(([id]) => completed.has(id)).length;
  const percent = Math.round(count / available.length * 100);
  const title = `Progresso do Ato ${act.id}`;
  return `<div class="progress-title"><span>${title}</span><strong>${percent}%</strong></div>
    <progress value="${count}" max="${available.length}" aria-label="${title}"></progress>
    <div class="progress-caption">${count} de ${available.length} lições no ato · ${completed.size}/${allLessonIds.length} na trilha</div>`;
}

function sidebar(id, studyAct) {
  return `<aside id="sidebar" class="sidebar">
    <a href="${route(firstLesson)}" class="brand" aria-label="NeuralMath, início">
      <span class="brand-icon">${icon('logo', 23)}</span>
      <span><strong>Neural<span>Math</span></strong><small>MATEMÁTICA PARA IA</small></span>
    </a>
    <div class="sidebar-body">
      <div class="progress-card">${progress(studyAct ?? acts[0])}</div>
      <nav aria-label="Trilha de estudos">
        <div class="nav-label">TRILHA DE ESTUDOS</div>
        ${acts.map(act => {
          const available = publishedLessons(act);
          const expanded = (studyAct ?? acts[0]) === act && available.length > 0;
          const link = available[0]?.[0] ?? `ato-${act.id}`;
          const sandbox = sandboxId(act);
          return `<div class="act-group ${expanded ? 'expanded' : ''}">
            <a class="act-link ${id === link && !expanded ? 'is-current' : ''}" href="${route(link)}">
              <span class="act-number">${String(act.id).padStart(2, '0')}</span>
              <span class="act-title">${act.title}</span>${icon(expanded ? 'down' : 'chevron', 14)}
            </a>
            ${expanded ? `<div class="lesson-nav">
              ${available.map(([key, label]) => `<a href="${route(key)}" class="lesson-link ${key === id ? 'is-current' : ''}" ${key === id ? 'aria-current="page"' : ''} ${completed.has(key) ? `aria-label="${label}, concluída"` : ''}>
                <span class="lesson-dot ${completed.has(key) ? 'is-done' : ''}">${completed.has(key) ? icon('check', 11) : ''}</span>
                <span>${label}</span></a>`).join('')}
              ${act.sandbox ? `<a class="lesson-link sandbox-link ${id === sandbox ? 'is-current' : ''}" href="${route(sandbox)}" ${id === sandbox ? 'aria-current="page"' : ''}>${icon('flask', 15)}<span>Laboratório Livre</span></a>` : ''}
            </div>` : ''}
          </div>`;
        }).join('')}
        <a class="gym-link ${id === 'ginasio' ? 'is-current' : ''}" href="${route('ginasio')}">${icon(gymUnlocked() ? 'spark' : 'lock', 17)}<span>Ginásio de Pós-Desafios</span></a>
      </nav>
    </div>
  </aside>`;
}

function header(crumb, branch) {
  return `<header class="topbar">
    <div class="breadcrumbs"><button class="icon-button mobile-menu" type="button" aria-expanded="false" aria-controls="sidebar" aria-label="Abrir navegação">${icon('menu')}</button>
    <span class="crumb-parent">${branch}</span><span class="crumb-arrow">${icon('chevron', 13)}</span><strong>${crumb}</strong></div>
    <div class="top-actions">
      <button type="button" class="top-button" aria-label="Glossário" data-glossary>${icon('book', 17)} <span>Glossário</span></button>
      <button type="button" class="icon-button theme-button" aria-label="Alternar tema"></button>
    </div>
  </header>`;
}

function sectionHeading(index, title, extra = '') {
  return `<div class="section-heading"><span class="step-number">${String(index).padStart(2, '0')}</span><h2>${title}</h2>${extra}</div>`;
}

function labMarkup(title, intro) {
  return `<div class="lab-card">
    <div class="lab-heading"><div><h3>${title}</h3><p>${intro}</p></div>
      <button type="button" class="secondary-button reset-button">${icon('reset', 14)} <span>Redefinir</span></button></div>
    <div class="mode-tabs" hidden></div>
    <div class="lab-content">
      <div class="plot-frame">
        <div class="plot-caption"><span>${icon('chart', 14)} Visualização</span><span class="live-label"><i></i> AO VIVO</span></div>
        <div class="plot"></div>
      </div>
      <div class="parameters"><h4>${icon('sliders', 15)} Parâmetros</h4><div class="controls"></div></div>
    </div>
    <dl class="stats"></dl>
    <p class="lab-note"></p>
  </div>`;
}

function markupLesson(id) {
  const lesson = lessons[id];
  const act = findLessonAct(id);
  const index = act.lessons.findIndex(([key]) => key === id);
  const nextLesson = act.lessons[index + 1];
  const next = nextLesson ?? (act.sandbox ? [sandboxId(act), 'Laboratório Livre'] : null);
  return `
    <div class="hero">
      <div class="eyebrow"><span class="eyebrow-dot"></span> ATO ${act.id} <span class="eyebrow-rule"></span> LIÇÃO ${act.id}.${index + 1}</div>
      <h1>${lesson.title}</h1>
      <p>${lesson.description}</p>
    </div>
    <section class="intuition section-block">
      ${sectionHeading(1, 'Intuição concreta', `<span class="intuition-icon">${icon('spark', 20)}</span>`)}
      <p>${lesson.intuition}</p>
    </section>
    <section class="section-block">
      ${sectionHeading(2, 'Laboratório visual')}
      ${labMarkup(lesson.labTitle, lesson.labIntro)}
    </section>
    <section class="section-block worked">
      ${sectionHeading(3, 'Números na mão → fórmula')}
      <div class="learning-card">
        ${lesson.worked.map(block => `<article><h3>${block.title}</h3>${block.html}</article>`).join('')}
        <article class="code-example"><h3>${icon('code')} Da matemática ao código</h3><p>${lesson.code.text}</p>
          <pre><code>${lesson.code.sample.replaceAll('&', '&amp;').replaceAll('<', '&lt;')}</code></pre></article>
      </div>
    </section>
    <section class="section-block">
      ${sectionHeading(4, 'Portão de domínio')}
      <form class="gate-card" novalidate>
        <p>${lesson.gate.prompt}</p>
        <div class="answer-grid">${lesson.gate.fields.map(([label], i) => `<label for="answer-${i}">
          <span>${label}</span><input id="answer-${i}" name="answer-${i}" type="text" inputmode="decimal" autocomplete="off" aria-describedby="hint-${i}">
          <small id="hint-${i}"></small>
        </label>`).join('')}</div>
        <div class="gate-actions"><button type="submit" class="primary-button">Verificar respostas ${icon('arrow', 17)}</button><p class="gate-feedback" role="status">${completed.has(id) ? 'Lição concluída.' : ''}</p></div>
      </form>
    </section>
    ${next ? `<footer class="lesson-footer">
      <a class="secondary-button" href="${route(next[0])}">${next[1]} ${icon('arrow', 16)}</a>
    </footer>` : ''}`;
}

function markupSandbox(act) {
  const nextAct = acts[acts.indexOf(act) + 1];
  const [nextId, nextTitle] = nextAct?.lessons[0] ?? ['ginasio', 'Ginásio de Pós-Desafios'];
  return `<div class="hero"><div class="eyebrow"><span class="eyebrow-dot"></span> ATO ${act.id}</div><h1>Laboratório Livre</h1>
    <p>Compare os modelos deste ato e explore os parâmetros no seu ritmo.</p></div>
    <div class="sandbox-controls"><label for="sandbox-model">Modelo</label><select id="sandbox-model">
    ${publishedLessons(act).map(([key]) => `<option value="${key}">${lessons[key].title}</option>`).join('')}
    </select></div><div class="sandbox-lab"></div>
    <footer class="lesson-footer sandbox-footer">
      <a class="secondary-button" href="${route(nextId)}">${nextAct ? `Ato ${nextAct.id} · ` : ''}${nextTitle} ${icon('arrow', 16)}</a>
    </footer>`;
}

function markupOverview(id) {
  if (id === 'ginasio') {
    return `<div class="hero"><div class="eyebrow">${icon(gymUnlocked() ? 'spark' : 'lock', 16)} TREINO DE PESQUISA</div>
      <h1>Ginásio de Pós-Desafios</h1>
      <p>${gymUnlocked() ? 'Quatro trilhas de implementação e pesquisa.' : `Conclua as ${allLessonIds.length} lições para desbloquear as quatro trilhas. Você concluiu ${completed.size}.`}</p></div>
      ${gymUnlocked() ? '<div id="gym"></div>' : gymIndex()}`;
  }
  const act = acts.find(entry => id === `ato-${entry.id}`);
  return `<div class="hero"><div class="eyebrow"><span class="eyebrow-dot"></span> ATO ${act.id}</div><h1>${act.title}</h1>
    <p>Lições e experimentos deste ato.</p></div>
    <ol class="learning-card roadmap">${act.lessons.map(([key, label], i) => `<li><strong>${act.id}.${i + 1}</strong> <a href="${route(key)}">${label}</a></li>`).join('')}</ol>
    <a class="secondary-button" href="${route(sandboxId(act))}">Laboratório Livre ${icon('arrow', 16)}</a>`;
}

function updateTheme() {
  document.documentElement.dataset.theme = state.theme;
  document.querySelector('meta[name="theme-color"]').content = state.theme === 'dark' ? '#171522' : '#faf9fd';
  const button = document.querySelector('.theme-button');
  const label = state.theme === 'dark' ? 'Ativar modo claro' : 'Ativar modo escuro';
  button.innerHTML = icon(state.theme === 'dark' ? 'sun' : 'moon', 18);
  button.setAttribute('aria-label', label);
  button.title = label;
}

function bindLab(card, variants) {
  const tabs = card.querySelector('.mode-tabs');
  const controls = card.querySelector('.controls');
  const note = card.querySelector('.lab-note');
  const stats = card.querySelector('.stats');
  const plot = card.querySelector('.plot');
  let mode = 0;
  const initialValues = (variant) => Object.fromEntries(variant.groups.flatMap(([, , items]) => items.map(item => [item.key, item.value])));
  const values = variants.map(initialValues);

  function draw() {
    const rendered = variants[mode].draw(values[mode]);
    plot.innerHTML = rendered.graph;
    stats.innerHTML = rendered.stats.map(([title, result, definition]) => `<div class="stat">
      <dt ${glossary[definition] ? `tabindex="0" data-tip="${glossary[definition]}"` : ''}>${title}</dt><dd>${result}</dd></div>`).join('');
    note.textContent = rendered.note || '';
    note.hidden = !rendered.note;
  }

  function updateControls() {
    const groups = variants[mode].groups;
    controls.innerHTML = groups.map(([label, color, items]) => `<fieldset><legend><i class="dot ${color}"></i>${label}</legend>
      ${items.map(item => `<label class="range-control ${item.color || color}">
        <span>${item.title}</span><input type="range" aria-label="${item.title}" name="${item.key}" min="${item.min}" max="${item.max}" step="${item.step}" value="${values[mode][item.key]}">
        <output>${number(values[mode][item.key])}</output>
      </label>`).join('')}</fieldset>`).join('');
    for (const input of controls.querySelectorAll('input')) setSliderFill(input);
  }

  function setSliderFill(input) {
    const percent = (input.valueAsNumber - Number(input.min)) / (Number(input.max) - Number(input.min)) * 100;
    input.style.setProperty('--fill', `${percent}%`);
  }

  if (variants.length > 1) {
    tabs.hidden = false;
    tabs.innerHTML = variants.map((variant, i) => `<button type="button" data-mode="${i}" aria-pressed="${i === mode}">${variant.title}</button>`).join('');
    tabs.addEventListener('click', event => {
      const button = event.target.closest('button');
      if (!button) return;
      mode = Number(button.dataset.mode);
      for (const tab of tabs.children) tab.setAttribute('aria-pressed', tab === button);
      updateControls();
      draw();
    });
  }

  controls.addEventListener('input', event => {
    const input = event.target;
    values[mode][input.name] = input.valueAsNumber;
    input.nextElementSibling.value = number(input.valueAsNumber);
    setSliderFill(input);
    draw();
  });
  card.querySelector('.reset-button').addEventListener('click', () => {
    values[mode] = initialValues(variants[mode]);
    updateControls();
    draw();
  });
  updateControls();
  draw();
}

function parseAnswer(raw) {
  const text = raw.trim().replaceAll('−', '-').replaceAll(',', '.');
  if (!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(text)) return NaN;
  return Number(text);
}

function bindGate(id) {
  const form = app.querySelector('.gate-card');
  const gate = lessons[id].gate;
  form.addEventListener('submit', event => {
    event.preventDefault();
    let firstError;
    gate.fields.forEach(([, expected, hint], i) => {
      const input = form.elements.namedItem(`answer-${i}`);
      const number = parseAnswer(input.value);
      const correct = Math.abs(number - expected) < 1e-6;
      input.setAttribute('aria-invalid', String(!correct));
      input.closest('label').classList.toggle('answer-ok', correct);
      input.nextElementSibling.textContent = correct ? 'Correto.' : Number.isNaN(number) ? `Digite um número. ${hint}` : hint;
      if (!correct && !firstError) firstError = input;
    });
    const feedback = form.querySelector('.gate-feedback');
    if (firstError) {
      feedback.textContent = 'Revise as respostas com as dicas.';
      firstError.focus();
      return;
    }
    completed.add(id);
    save();
    feedback.textContent = gate.success;
    if (gymUnlocked()) {
      const gymLink = app.querySelector('.gym-link');
      gymLink.querySelector('svg').outerHTML = icon('spark', 17);
    }
    app.querySelector('.progress-card').innerHTML = progress(findLessonAct(id));
    const links = app.querySelectorAll('.lesson-nav a');
    for (const link of links) {
      if (link.hash !== route(id)) continue;
      const dot = link.querySelector('.lesson-dot');
      dot.classList.add('is-done');
      dot.innerHTML = icon('check', 11);
      link.setAttribute('aria-label', `${lessons[id].title}, concluída`);
    }
  });
}

function glossaryDialog() {
  return `<dialog class="glossary" aria-labelledby="glossary-title">
    <div class="dialog-heading"><h2 id="glossary-title">Glossário Vivo</h2>
    <form method="dialog"><button class="icon-button" aria-label="Fechar glossário">${icon('close')}</button></form></div>
    <dl>${Object.entries(glossary).map(([name, definition]) => `<div data-entry="${name}"><dt>${name}</dt><dd>${definition}</dd></div>`).join('')}</dl>
  </dialog>`;
}

function render({ focus = false } = {}) {
  const id = routeId();
  const act = acts.find(entry => id === `ato-${entry.id}`);
  const sandbox = findSandbox(id);
  const studyAct = sandbox ?? findLessonAct(id) ?? act;
  const title = lessons[id]?.title ?? act?.title ?? (sandbox ? 'Laboratório Livre' : 'Ginásio de Pós-Desafios');
  document.title = `${title} · NeuralMath`;
  app.innerHTML = `${sidebar(id, studyAct)}<div class="mobile-overlay" hidden></div><div class="workspace">
    ${header(title, studyAct ? `Ato ${studyAct.id} · ${studyAct.title}` : 'Trilha de estudos')}
    <main id="main" tabindex="-1">${lessons[id] ? markupLesson(id) : sandbox ? markupSandbox(sandbox) : markupOverview(id)}</main>
  </div>${glossaryDialog()}`;
  updateTheme();

  if (lessons[id]) {
    const html = app.querySelector('main');
    renderMath(html, { delimiters: [
      { left: '$$', right: '$$', display: true },
      { left: '\\(', right: '\\)', display: false },
    ], throwOnError: false, output: 'htmlAndMathml' });
    for (const term of html.querySelectorAll('[data-term]')) term.dataset.tip = glossary[term.dataset.term];
    for (const math of html.querySelectorAll('.katex')) {
      if (math.closest('.katex-display, [data-tip]')) continue;
      const source = math.querySelector('annotation')?.textContent;
      const definition = symbols[id]?.[source];
      if (!definition) continue;
      math.classList.add('symbol');
      math.tabIndex = 0;
      math.dataset.tip = definition;
    }
    bindLab(html.querySelector('.lab-card'), labs[id]);
    bindGate(id);
  }

  if (sandbox) {
    const select = app.querySelector('#sandbox-model');
    const load = () => {
      const { labTitle, labIntro } = lessons[select.value];
      const target = app.querySelector('.sandbox-lab');
      target.innerHTML = labMarkup(labTitle, labIntro);
      bindLab(target.querySelector('.lab-card'), labs[select.value]);
    };
    select.addEventListener('change', load);
    load();
  }
  if (id === 'ginasio' && gymUnlocked()) mountGym(app.querySelector('#gym'), gymCompleted, state.reports, save);
  if (focus) {
    window.scrollTo(0, 0);
    app.querySelector('main').focus({ preventScroll: true });
  }
}

function toggleMenu(force) {
  const open = force ?? !app.classList.contains('menu-open');
  app.classList.toggle('menu-open', open);
  app.querySelector('.mobile-menu').setAttribute('aria-expanded', open);
  app.querySelector('.mobile-overlay').hidden = !open;
}

app.addEventListener('click', (event) => {
  if (event.target.closest('.theme-button')) {
    state.theme = state.theme === 'dark' ? 'light' : 'dark';
    save();
    updateTheme();
  }
  if (event.target.closest('.mobile-menu')) toggleMenu();
  if (event.target.closest('.mobile-overlay') || event.target.closest('.sidebar a')) toggleMenu(false);
  const trigger = event.target.closest('[data-glossary], [data-term]');
  if (trigger) {
    const dialog = app.querySelector('.glossary');
    dialog.showModal();
    dialog.scrollTop = 0;
    for (const entry of dialog.querySelectorAll('[data-entry]')) {
      const selected = entry.dataset.entry === trigger.dataset.term;
      entry.classList.toggle('highlight', selected);
      if (selected) entry.scrollIntoView({ block: 'nearest' });
    }
  }
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && app.classList.contains('menu-open')) {
    toggleMenu(false);
    app.querySelector('.mobile-menu').focus();
  }
});
document.querySelector('.skip-link').addEventListener('click', event => {
  event.preventDefault();
  app.querySelector('main').focus();
});
window.addEventListener('hashchange', () => render({ focus: true }));
render();
