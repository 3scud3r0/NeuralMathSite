import { problems } from './problems.js';
import { acts } from './curriculum.js';
import { gradePython } from './python-grading.js';

const topics = acts.flatMap((a) => a.lessons);
const all = topics.flatMap(([topic, label]) =>
  problems[topic].map((problem, i) => ({
    ...problem,
    topic,
    label,
    key: topic + '-' + i,
    index: i,
  })),
);
export const count = all.length;
export const isPractice = (id) => id === 'pratica' || all.some((p) => 'pratica-' + p.key === id);
export const practiceFor = (topic, record) =>
  'pratica-' +
  topic +
  '-' +
  Math.max(
    0,
    problems[topic].findIndex((_, i) => !record[topic + '-' + i]?.correct),
  );
export function practiceMarkup() {
  return `<div class="hero"><div class="eyebrow">TREINO GUIADO</div><h1>Exercícios</h1>
    <p>Resolva uma etapa por vez. Use as dicas quando precisar e confira o raciocínio no gabarito. Os portões das lições são avaliados separadamente.</p></div>
    <div id="practice"></div>`;
}

export function bindPractice(root, id, record, save, icon, parse) {
  const solved = (p) => record[p.key]?.correct;
  const review = (p) => !solved(p) && (record[p.key]?.miss || record[p.key]?.seen);
  let current =
    all.find((p) => 'pratica-' + p.key === id) ?? all.find(review) ?? all.find((p) => !solved(p)) ?? all[0];
  let mode = 'topic';
  function display() {
    const list = mode === 'topic' ? all.filter((p) => p.topic === current.topic) : all.filter(review);
    const i = list.indexOf(current);
    const { key, topic, label, title, prompt, steps, cases, answer } = current;
    const item = (record[key] ??= {});
    const total = all.filter(solved).length;
    const independent = all.filter((p) => solved(p) && !record[p.key].assisted).length;
    root.innerHTML = `<div class="practice-head">
        <label>Assunto<select data-topic>${topics.map(([k, name]) => `<option value="${k}" ${topic === k ? 'selected' : ''}>${name}</option>`).join('')}</select></label>
        <button class="secondary-button" data-review aria-pressed="${mode === 'review'}" ${!all.some(review) ? 'disabled' : ''}>Revisar pendências (${all.filter(review).length})</button>
        <div class="practice-score"><strong>${total} de ${count} resolvidos</strong><span>${independent} sem consultar o gabarito</span></div></div>
      <div class="practice-body"><nav aria-label="Lista de exercícios">${list
        .map(
          (p, j) => `<button type="button" data-item="${j}" ${i === j ? 'aria-current="step"' : ''}>
        <b>${solved(p) ? icon('check', 15) : j + 1}</b><span>${p.title}</span></button>`,
        )
        .join('')}</nav>
        <article class="learning-card problem">
          <a href="#/${topic}">${label} ${icon('arrow', 14)}</a>
          <h2>${title}</h2><p>${prompt}</p>
          ${
            cases
              ? `<pre>def calcular(${Object.keys(cases[0]).join(', ')}):\n    return …</pre><p class="sample">O Python vai testar sua expressão em três casos. No primeiro, ${Object.entries(
                  cases[0],
                )
                  .map(([k, v]) => k + ' = ' + JSON.stringify(v))
                  .join(' e ')}.</p>`
              : ''
          }
          <form><label>${cases ? 'Expressão Python após return' : 'Sua resposta numérica'}
            <input name="value" ${cases ? 'spellcheck="false" autocapitalize="off"' : 'inputmode="decimal"'} autocomplete="off" required></label>
            <button class="primary-button">Conferir ${icon('check', 16)}</button></form>
          <p role="status">${item.correct ? 'Você já resolveu este exercício.' : ''}</p>
          <div class="tools"><button class="secondary-button" data-hint>${icon('spark', 15)} Dica 1 de 2</button>
          <button class="secondary-button" data-solution aria-expanded="false">Ver gabarito</button></div>
          <ol class="hints" hidden></ol>
          <div class="solution" hidden><h3>Gabarito passo a passo</h3><ol>${steps.map((s) => `<li>${s}</li>`).join('')}</ol><strong>Resposta</strong> <code>${cases ? answer : String(answer).replace('.', ',')}</code></div>
          <div class="problem-nav"><button data-prev class="secondary-button" ${i === 0 ? 'disabled' : ''}>Anterior</button>
          <button data-next class="primary-button">${i < list.length - 1 ? 'Próximo exercício' : mode === 'review' ? 'Voltar ao assunto' : 'Voltar à lição'} ${icon('arrow', 16)}</button></div>
        </article></div>`;
    const el = (sel) => root.querySelector(sel);
    function choose(p) {
      current = p;
      history.replaceState(null, '', '#/pratica-' + p.key);
      display();
      if (root.getBoundingClientRect().top < 0) root.scrollIntoView({ block: 'start' });
    }
    el('[data-topic]').onchange = (e) => {
      mode = 'topic';
      const filtered = all.filter((p) => p.topic === e.target.value);
      choose(filtered.find((p) => !solved(p)) ?? filtered[0]);
    };
    el('[data-review]').onclick = () => {
      mode = mode === 'topic' ? 'review' : 'topic';
      choose(mode === 'review' ? all.find(review) : current);
    };
    root.querySelectorAll('[data-item]').forEach((b) => (b.onclick = () => choose(list[Number(b.dataset.item)])));
    el('[data-prev]').onclick = () => choose(list[i - 1]);
    el('[data-next]').onclick = () => {
      if (i < list.length - 1) return choose(list[i + 1]);
      if (mode === 'review') {
        mode = 'topic';
        choose(current);
      } else location.hash = '/' + topic;
    };
    const status = el('[role=status]'),
      form = el('form'),
      solution = el('.solution'),
      reveal = el('[data-solution]');
    const hint = el('[data-hint]'),
      hints = el('.hints');
    function toggle(show) {
      solution.hidden = !show;
      hints.hidden = show || !hints.children.length;
      hint.hidden = show;
      reveal.setAttribute('aria-expanded', show);
      reveal.textContent = show ? 'Ocultar gabarito' : 'Ver gabarito';
    }
    function update() {
      save();
      const reviewButton = el('[data-review]');
      const size = all.filter(review).length;
      reviewButton.disabled = !size && mode === 'topic';
      reviewButton.textContent = mode === 'review' ? 'Voltar ao assunto' : 'Revisar pendências (' + size + ')';
      el('.practice-score strong').textContent = all.filter(solved).length + ' de ' + count + ' resolvidos';
      el('.practice-score span').textContent =
        all.filter((p) => solved(p) && !record[p.key].assisted).length + ' sem consultar o gabarito';
    }
    reveal.onclick = () => {
      if (!item.correct) item.seen = true;
      toggle(solution.hidden);
      update();
    };
    hint.onclick = () => {
      hints.hidden = false;
      const li = document.createElement('li');
      li.textContent = steps[hints.children.length];
      hints.append(li);
      hint.textContent = 'Dica 2 de 2';
      hint.disabled = hints.children.length === 2;
    };
    form.onsubmit = async (e) => {
      e.preventDefault();
      const input = form.elements.value,
        button = form.querySelector('button');
      if (!input.value.trim() || button.disabled) return;
      let correct, why;
      if (cases) {
        status.textContent = 'Verificando em Python…';
        button.disabled = true;
        input.readOnly = true;
        try {
          const [result] = await gradePython({ cases, fields: [{ reference: answer }] }, [input.value]);
          if (!form.isConnected) return;
          ({ correct, why } = result);
        } catch (err) {
          status.textContent = err.message;
          return;
        } finally {
          button.disabled = false;
          input.readOnly = false;
        }
      } else correct = Math.abs(parse(input.value) - answer) < 1e-6;
      if (correct) {
        if (!item.correct) item.assisted = !!item.seen;
        item.correct = true;
        status.textContent = cases ? 'Correto nos três testes.' : 'Correto! Confira os passos abaixo.';
        el('[aria-current] b').innerHTML = icon('check', 15);
        toggle(true);
      } else {
        item.miss = true;
        status.textContent =
          (why ?? (cases ? 'A expressão falhou em pelo menos um dos casos.' : 'Revise o cálculo.')) +
          ' ' +
          steps[0];
        input.focus();
      }
      update();
    };
    update();
  }
  display();
}
