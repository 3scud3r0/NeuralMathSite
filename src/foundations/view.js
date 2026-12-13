import { bindSymbols } from './symbols.js';
import { bindProof, chains } from './proofs.js';
import { diagnostic } from './diagnostic.js';
import { bindRefutation } from './refutations.js';
import { graph } from './catalog.js';
import { itinerary } from './graph.js';
import { courses } from './lessons.js';
import { empty, storageKey, restore, evidence, legacyDone } from './record.js';
import { escapeHtml as esc } from '../python-editor.js';
import { scene, bindLab } from './labs.js';
import { codePanel, bindCode } from './inspector.js';
import katex from 'katex';
import './style.css';

const tex = (source, displayMode = false) => katex.renderToString(source, { displayMode });
const day = (date) => new Date(date).toLocaleDateString('pt-BR');
const route = (key, title, cls = '') => `<a href="#/${key}" class="${cls}">${esc(title)}</a>`;
const mapLink = (key) => route('mapa/' + key, graph.get(key).title);
const nav = `<nav class="nm-nav" aria-label="Ferramentas de estudo">${route('mapa', 'Mapa do conhecimento')}${route('diagnostico', 'Por onde começar?')} ${route('primeiro-modelo', 'Meu primeiro classificador')} ${route('caderno', 'Caderno de estudos')}</nav>`;
const names = {
  refutacao: 'Contraexemplo',
  projeto: 'Treino independente',
  prova: 'Prova guiada',
  sondagem: 'Diagnóstico',
  pular: 'Diagnóstico pulado',
  calculo: 'Cálculo',
  transferencia: 'Transferência',
  python: 'Python',
  pista: 'Pista',
  solucao: 'Gabarito',
};
const seen = (id) => [
  'calculo',
  'transferencia',
  'python',
  'refutacao',
  ...(chains[id] ? ['prova'] : []),
  ...(id === 'correcao' ? ['projeto'] : []),
];
const normalize = (s) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
const focusPath = (u) => 'mapa/' + u.id;
const guided = (id) => courses.some((c) => c.id === id);
const dateLine = (ev) =>
  ev.due ? 'Revisão sugerida em ' + day(ev.due) : 'Uma nova revisão será sugerida após a prática.';
function recordEvents(data, u, kind, pass, variant) {
  data.events.push({ id: u.id, version: u.version, kind, pass, date: Date.now(), variant });
}
function badge(done) {
  return done ? '✓ ' : '';
}
function showMap(root, key, data, state) {
  const id = graph.has(key) ? key : 'contar',
    n = graph.get(id);
  const done = (k) => (guided(k) ? evidence(data, k).completed : legacyDone(state, k));
  const path = itinerary(graph, id),
    pending = itinerary(graph, id, done);
  const next = pending[0] ?? id;
  const card = (k) => route(focusPath(graph.get(k)), badge(done(k)) + graph.get(k).title);
  const branch = (title, ids, empty) =>
    `<section class="nm-branch"><h3>${title}</h3>${ids.length ? ids.map(card).join('') : `<p>${empty}</p>`}</section>`;
  root.innerHTML =
    nav +
    `<div class="nm-head"><div class="eyebrow">CONEXÕES · ${graph.size} UNIDADES</div><h1>De onde vem essa ideia?</h1>
 <p>Escolha um assunto. Siga as setas para avançar ou volte pelas bases para reconstruir cada passo.</p></div>
 <div class="nm-map-layout"><div class="nm-directory">
 <label>Buscar conceito ou fórmula<input type="search" placeholder="Ex. softmax, KL, seno" class="nm-find"></label>
 <label>Filtrar por percurso<select class="nm-filter"><option value="">Todos os percursos</option>${[...new Set([...graph.values()].map((n) => n.group))].map((v) => `<option>${v}</option>`).join('')}</select></label>
 <div class="nm-count" role="status"></div>
 <div class="nm-list"></div></div>
 <div class="nm-right">
 <section class="nm-network"><div class="nm-net-top"><span>${n.group}</span><span>Grau ${n.level} · v${n.version}</span></div>
 <div class="nm-network-body">${branch('Bases diretas', n.requires, 'Ponto de partida')}
 <span aria-hidden="true">→</span>
 <div class="nm-selected"><small>EM FOCO</small><h2>${esc(n.title)}</h2>${route(id, 'Estudar agora →')}</div>
 <span aria-hidden="true">→</span>
 ${branch('Onde se aplica', n.dependents, 'Fim deste ramo')}</div>
 <p>${esc(n.description)}</p>
 ${n.recommended.length ? '<div class="nm-tags">Recomendados · opcionais ' + n.recommended.map(mapLink).join('') + '</div>' : ''}
 ${n.related.length ? '<div class="nm-tags">Leituras relacionadas ' + n.related.map(mapLink).join('') + '</div>' : ''}
 </section>
 <section class="learning-card nm-plan"><div class="eyebrow">ROTEIRO DE ESTUDO</div><h2>${path.length} ${path.length === 1 ? 'etapa' : 'etapas'} até o objetivo</h2>
 <p>O caminho considera as bases cadastradas. O sinal ✓ registra atividades concluídas. Conteúdos anteriores podem exigir preparação adicional.</p>
 <div class="nm-tags">${path.map(card).join('')}</div>
 <div class="nm-actions">${route(next, (pending.length ? 'Próxima etapa · ' : 'Revisar · ') + graph.get(next).title, 'primary-button')}${route('mapa/transformer-1', 'Caminho até o Transformer', 'secondary-button')}</div>
 <details><summary>Objetivo, fórmulas e avaliação</summary><p>${esc(n.aim)}</p>
 ${n.formulas.map((f) => tex(f, true)).join('')}
 <p>${esc(n.criteria)}</p>${n.exercises
   .filter((k) => k.startsWith('pratica-'))
   .map((k, i) => route(k, 'Exercício ' + (i + 1), 'secondary-button'))
   .join('')}</details>
 </section></div></div>`;
  const select = root.querySelector('.nm-filter'),
    search = root.querySelector('.nm-find'),
    list = root.querySelector('.nm-list');
  function filter() {
    const q = normalize(search.value.trim());
    const matches = [...graph.values()].filter(
      (n) =>
        (!select.value || n.group === select.value) &&
        normalize([n.id, n.title, n.description, n.implementation, ...n.formulas].join(' ')).includes(q),
    );
    list.innerHTML = matches
      .map(
        (k) =>
          `<a href="#/mapa/${k.id}" ${k.id === id ? 'aria-current="page"' : ''}><small>${k.group}</small>${badge(done(k.id))}${esc(k.title)}</a>`,
      )
      .join('');
    root.querySelector('.nm-count').textContent = matches.length + ' resultados';
  }
  search.oninput = select.onchange = filter;
  filter();
  search.onkeydown = (e) => {
    if (e.key === 'Enter') list.querySelector('a')?.click();
  };
  const current = list.querySelector('[aria-current]');
  if (current) list.scrollTop = current.offsetTop;
}
function journal(root, data, state, save) {
  const rows = courses.map((c) => ({ ...c, ev: evidence(data, c.id) }));
  const due = rows.filter((r) => r.ev.review);
  const next = due[0] ?? rows.find((r) => !r.ev.completed) ?? rows[0];
  const complete = rows.filter((r) => r.ev.completed);
  root.innerHTML =
    nav +
    `<div class="nm-head"><div class="eyebrow">PRIMEIROS PASSOS · DADOS DESTE NAVEGADOR</div>
 <h1>Caderno de estudos</h1><p>${complete.length} de ${rows.length} percursos com cálculo, transferência e código registrados. Visitar uma página não concede crédito. O contraexemplo é uma atividade adicional. Os testes locais não atestam autoria independente.</p></div>
 <section class="nm-network"><div class="nm-net-top"><span>${due.length ? 'REVISÕES PENDENTES · ' + due.length : 'PRÓXIMO ESTUDO'}</span><span>v1</span></div>
 <h2>${next.title}</h2><p>${next.ev.review ? 'Refaça o problema de transferência sem consultar o exemplo.' : 'Preveja o resultado antes de mudar os controles.'}</p>
 ${route(next.id, 'Abrir atividade →', 'primary-button')}
 ${due.length ? '<div class="nm-tags">' + due.map((r) => route(r.id, r.title)).join('') + '</div>' : ''}</section>
 <section class="learning-card nm-plan"><h2>Evidências por atividade</h2><p>Abra uma linha para consultar erros, pistas, revisões e anotações. Os intervalos são uma heurística de estudo. Uma tentativa com ajuda permanece identificada no histórico.</p>
 ${rows
   .map(
     (
       { id, title, ev },
       i,
     ) => `<details><summary>${data.bookmarks.includes(id) ? '★ ' : ''}${i + 1}. ${title} · ${['calculo', 'transferencia', 'python'].filter(ev.passed).length}/3</summary>
 <p>${ev.errors} erros · ${ev.retained} recuperações após o prazo. ${dateLine(ev)}</p>
 <div class="nm-tags">${seen(id)
   .map((k) => `<span>${ev.passed(k) ? '✓' : '○'} ${names[k]}</span>`)
   .join('')}</div>
 <blockquote>${esc(data.notes[id] || 'Nenhuma anotação.')}</blockquote>
 ${route(id, 'Retomar atividade →', 'secondary-button')}
 <ol>${ev.events
   .slice()
   .reverse()
   .map(
     (e) =>
       `<li>${new Date(e.date).toLocaleString('pt-BR')} · ${names[e.kind]} ${['pista', 'solucao'].includes(e.kind) ? 'consultado' : e.pass ? '✓' : '· revisar'} · v${e.version}</li>`,
   )
   .join('')}</ol></details>`,
   )
   .join('')}</section>
 <section class="learning-card nm-plan"><h2>Levar o caderno para outro navegador</h2>
 <p>O arquivo inclui as ${rows.length} atividades de Primeiros passos, com anotações, histórico, marcadores e código. Revise o conteúdo antes de compartilhá-lo. A jornada antiga mantém seu próprio armazenamento.</p>
 <div class="nm-actions"><button class="primary-button" data-export>Exportar JSON</button><label class="secondary-button">Ler arquivo<input type="file" accept=".json" data-import></label></div>
 <button class="secondary-button" data-backup hidden>Ler a cópia anterior</button><p role="status" data-import-info></p><button class="secondary-button" data-apply hidden>Substituir este caderno e guardar cópia anterior</button></section>`;
  root.querySelector('[data-export]').onclick = () => {
    const a = document.createElement('a');
    a.download = 'neuralmath-fundamentos-v1.json';
    a.href = URL.createObjectURL(new Blob([JSON.stringify(data)], { type: 'application/json' }));
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1500);
  };
  const info = root.querySelector('[data-import-info]'),
    apply = root.querySelector('[data-apply]');
  let incoming;
  const backup = root.querySelector('[data-backup]');
  try {
    backup.hidden = !localStorage.getItem(storageKey + ':backup');
  } catch {}
  backup.onclick = () => {
    try {
      incoming = restore(localStorage.getItem(storageKey + ':backup'));
      info.textContent = 'Cópia anterior com ' + incoming.events.length + ' registros. Restaurar?';
      apply.hidden = false;
    } catch {
      info.textContent = 'Não foi possível ler a cópia.';
    }
  };
  root.querySelector('[data-import]').onchange = async (e) => {
    apply.hidden = true;
    const file = e.target.files[0];
    if (!file) return;
    try {
      if (file.size > 2000000) throw Error('Arquivo maior que 2 MB.');
      incoming = restore(await file.text());
      info.textContent =
        incoming.events.length + ' registros encontrados. Substituir os dados locais deste caderno?';
      apply.hidden = false;
    } catch {
      info.textContent = 'Arquivo incompatível. Nenhuma alteração foi feita.';
    }
  };
  apply.onclick = () => {
    try {
      localStorage.setItem(storageKey + ':backup', JSON.stringify(data));
      localStorage.setItem(storageKey, JSON.stringify(incoming));
      progress(root, incoming);
      journal(root, incoming, state, save);
    } catch {
      info.textContent = 'Não foi possível guardar a cópia. Caderno atual preservado.';
    }
  };
}
function renderUnit(root, u, data, save) {
  const i = courses.indexOf(u),
    node = graph.get(u.id);
  const record = (kind, pass, variant = 0) => {
    recordEvents(data, u, kind, pass, variant);
    save();
    summary();
  };
  const el = (s) => root.querySelector(s);
  const sections = ['Explorar', 'Deduzir', 'Programar', 'Praticar'];
  root.innerHTML =
    nav +
    `<div class="nm-head"><div class="eyebrow">PRIMEIROS PASSOS · ${i + 1} / ${courses.length} · ${u.title}</div>
 <h1>${u.question}</h1><p>${u.intro}</p>
 <div class="nm-tags">${u.requires.length ? 'Antes desta aula ' + u.requires.map(mapLink).join('') : 'Comece aqui · sem pré-requisitos'} ${route(focusPath(u), 'Ver conexões →')}</div></div>
 <nav class="nm-stages" aria-label="Partes da aula">${sections.map((label, j) => `<button data-section="${j}"><b>0${j + 1}</b>${label}</button>`).join('')}</nav>
 <section data-part="0">
 <div class="nm-lab"><div class="nm-net-top"><span>LABORATÓRIO · ${u.title}</span><span>Dados didáticos</span></div>
 <div class="nm-grid"><div><div class="nm-figure"></div>
 <div class="nm-readout" role="status"><strong class="nm-result"></strong><span class="nm-caption"></span></div></div>
 <div class="nm-sliders">${u.controls.map(([name, min, max, v, step = 1]) => `<label>${name}<output></output><input type="range" min="${min}" max="${max}" step="${step}" value="${v}" data-nm-input aria-label="${name}"></label>`).join('')}
 <div class="nm-actions"><button data-pin-lab>Guardar leitura</button><button data-reset-lab>Reiniciar</button></div>
 </div></div><p class="nm-compare" role="status"></p></div>
 <div class="nm-tip"><b>Faça uma previsão</b><p>${u.try}</p></div><p><b>Objetivo</b> · ${u.aim}</p></section>
 <section data-part="1" class="learning-card nm-plan" hidden><h2>Números na mão</h2><p>${u.hand}</p>
 ${u.proof.map(([title, body, f], j) => `<details ${j ? '' : 'open'}><summary>${j + 1}. ${title}</summary><p>${body}</p>${tex(f, true)}<div class="nm-tags">${route(focusPath(u), 'Fundamentos da fórmula →')}${u.requires.map(mapLink).join('')}</div></details>`).join('')}
 <div data-symbols></div><h3>Onde a regra pode falhar?</h3><p>${u.limit}</p><h3>Ligação com IA</h3><p>${u.application}</p>
 <a class="nm-reference" href="${u.reference[1]}" target="_blank" rel="noreferrer">${u.reference[0]} ↗</a></section>
 <section data-part="2" class="learning-card nm-plan" hidden><h2>Da conta ao código</h2>${codePanel(u)}</section>
 <section data-part="3" class="learning-card nm-plan" hidden><h2>Reconstrua sem consultar</h2>
 <p>Responda uma conta e depois transfira a ideia para outra situação. A implementação tem seus próprios testes na etapa 3.</p>
 <div class="nm-exercise"></div><div class="nm-transfer"></div><div class="nm-refutation"></div><div class="nm-proof"></div>
 <h3>Para explicar a outra pessoa</h3><p>Escreva por que a regra funciona, cite uma hipótese e dê um exemplo em que ela falha. Confira os três pontos com a dedução. Esta reflexão é autoavaliada.</p>
 <div class="nm-tags">Continue explorando ${node.dependents.map(mapLink).join('')}</div></section>
 <div class="nm-actions nm-turn"><button class="secondary-button" data-back>← Voltar</button><button class="primary-button" data-forward></button></div>
 <div class="nm-evidence" role="status"></div>
 <details class="nm-personal"><summary>Minhas anotações e previsão</summary><label>O que espero observar? O que aconteceu?<textarea rows="4" maxlength="4500"></textarea></label>
 <button class="secondary-button" data-star></button></details>
 ${u.id === 'correcao' ? '<div class="nm-actions"><a class="primary-button" href="#/primeiro-modelo">Treinar meu primeiro classificador →</a><a class="secondary-button" href="#/preparacao">Continuar em Python →</a></div>' : ''}
 <nav class="nm-bottom">${i ? route(courses[i - 1].id, '← ' + courses[i - 1].title) : route('jornada', 'Jornada guiada')}${route(courses[i + 1]?.id ?? 'atencao', (courses[i + 1]?.title ?? 'Atenção nas redes') + ' →')}</nav>`;
  const area = el('.nm-personal textarea');
  area.value = data.notes[u.id] ?? '';
  area.oninput = () => {
    data.notes[u.id] = area.value;
    save();
  };
  const star = el('[data-star]');
  const label = () =>
    (star.textContent = data.bookmarks.includes(u.id) ? '★ Remover marcador' : '☆ Marcar esta aula');
  star.onclick = () => {
    data.bookmarks = data.bookmarks.includes(u.id)
      ? data.bookmarks.filter((id) => id !== u.id)
      : [...data.bookmarks, u.id];
    label();
    save();
  };
  label();
  function summary() {
    progress(root, data);
    const ev = evidence(data, u.id);
    el('.nm-evidence').innerHTML =
      seen(u.id)
        .map((k) => `<span>${ev.passed(k) ? '✓' : '○'} ${names[k]}</span>`)
        .join('') +
      '<small>' +
      dateLine(ev) +
      '</small>';
  }
  summary();
  let inspector;
  const values = bindLab(root, u, () => inspector?.changed());
  inspector = bindCode(
    root,
    u,
    values,
    (s) => {
      data.drafts[u.id] = s;
      save();
    },
    record,
    data.drafts[u.id],
  );
  inspector.changed();
  function exercise(kind, selector, fn) {
    let attempt =
      evidence(data, u.id)
        .events.filter((e) => e.kind === kind)
        .at(-1)?.variant ?? -1;
    const host = el(selector);
    function draw() {
      attempt = (attempt + 1) % 6;
      const [q, expected, reason] = fn(attempt + 3);
      host.innerHTML = `<form class="nm-question"><h3>${names[kind]}</h3><label>${q}<input required autocomplete="off" inputmode="text" maxlength="28"></label>
    <div class="nm-actions"><button class="primary-button">Conferir</button><button type="button" data-new class="secondary-button">Outro caso</button><button type="button" data-hint class="secondary-button">Pista</button></div><p role="status"></p>
    <details><summary>Gabarito explicado</summary><p>${reason} Resultado · ${expected}.</p></details></form>`;
      const status = host.querySelector('[role=status]'),
        form = host.querySelector('form'),
        input = form.querySelector('input');
      let hints = 0;
      form.querySelector('[data-new]').onclick = () => {
        draw();
        host.querySelector('input').focus();
      };
      form.querySelector('[data-hint]').onclick = () => {
        status.textContent = hints++ === 0 ? u.try : reason;
        record('pista', false, attempt);
      };
      form.querySelector('details').ontoggle = (e) => {
        if (e.target.open) record('solucao', false, attempt);
      };
      form.onsubmit = (e) => {
        e.preventDefault();
        const raw = input.value.trim().replace('−', '-').replace(',', '.');
        const valid = /^[+-]?(?:\d+\.?\d*|\.\d+)$/.test(raw);
        const ok = valid && Math.abs(Number(raw) - expected) < 1e-8;
        input.setAttribute('aria-invalid', String(!ok));
        status.textContent = ok
          ? 'Correto. ' + reason
          : valid
            ? 'Revise a conta. ' + reason
            : 'Digite um número em base dez. Use vírgula ou ponto para decimais.';
        record(kind, ok, attempt);
      };
    }
    draw();
  }
  exercise('calculo', '.nm-exercise', u.exercise);
  exercise('transferencia', '.nm-transfer', u.transfer);
  bindRefutation(el('.nm-refutation'), u.id, record);
  bindSymbols(el('[data-symbols]'), u, graph);
  bindProof(el('.nm-proof'), u.id, record);
  let stage = 0;
  const buttons = [...root.querySelectorAll('[data-section]')];
  function display(j, focus = true) {
    stage = j;
    buttons.forEach((b, k) => {
      el('[data-part="' + k + '"]').hidden = k !== j;
      b.setAttribute('aria-pressed', String(k === j));
    });
    el('[data-back]').disabled = j === 0;
    el('[data-forward]').textContent = j === 3 ? 'Ver meu caderno →' : sections[j + 1] + ' →';
    if (focus) {
      buttons[j].focus({ preventScroll: true });
      el('.nm-stages').scrollIntoView({ block: 'start' });
    }
  }
  buttons.forEach((b, j) => (b.onclick = () => display(j)));
  el('[data-forward]').onclick = () => (stage === 3 ? (location.hash = '/caderno') : display(stage + 1));
  el('[data-back]').onclick = () => display(stage - 1);
  display(evidence(data, u.id).review ? 3 : 0, false);
  return inspector.dispose;
}

function progress(root, data) {
  const card = root.closest('#app')?.querySelector('.progress-card');
  if (!card) return;
  const n = courses.filter((c) => evidence(data, c.id).completed).length;
  card.innerHTML = `<div class="progress-title"><span>Primeiros passos</span><strong>${Math.round((n * 100) / courses.length)}%</strong></div><progress aria-label="Primeiros passos" value="${n}" max="${courses.length}"></progress><div class="progress-caption">${n} de ${courses.length} atividades completas</div>`;
}
export function mount(host, id, state) {
  host.innerHTML = '<div class="nm"></div><p role="status" class="nm-storage"></p>';
  const root = host.firstElementChild;
  let data = empty(),
    write = true;
  const warning = () =>
    (host.lastElementChild.textContent =
      'Não foi possível gravar o caderno. Seus dados anteriores foram mantidos.');
  try {
    const saved = localStorage.getItem(storageKey);
    if (saved) data = restore(saved);
  } catch {
    write = false;
    warning();
  }
  const save = () => {
    if (write)
      try {
        localStorage.setItem(storageKey, JSON.stringify(data));
      } catch {
        warning();
      }
  };
  if (id === 'primeiro-modelo') {
    let cleanup;
    import('./workshop.js')
      .then(({ workshop }) => {
        if (root.isConnected) cleanup = workshop(root, nav, data, save);
      })
      .catch((error) => {
        root.textContent = 'Não foi possível carregar o projeto. Recarregue a página.';
        console.error(error);
      });
    return () => cleanup?.();
  }
  progress(root, data);
  if (id === 'mapa' || id.startsWith('mapa/')) showMap(root, id.split('/')[1], data, state);
  else if (id === 'diagnostico') diagnostic(root, nav, data, save);
  else if (id === 'caderno') journal(root, data, state, save);
  else
    return renderUnit(
      root,
      courses.find((c) => c.id === id),
      data,
      save,
    );
}
