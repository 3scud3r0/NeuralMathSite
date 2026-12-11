import { gymTracks, challengeIds } from './gym-content.js';
import { mean, randomSource, range, regressionAblation } from './math-models.js';
import { gradePython } from './python-grading.js';

const decimal = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 4 });
const escape = value => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const directions = [['down', 'A intervenção reduz a métrica'], ['same', 'A diferença média é próxima de zero'], ['up', 'A intervenção aumenta a métrica']];
const resultDirection = value => Math.abs(Number(value.toFixed(4))) < .001 ? 'same' : value < 0 ? 'down' : 'up';
const directionLabel = value => directions.find(([key]) => key === value)?.[1] ?? '';

export { challengeIds };

export function gymIndex() {
  return `<div class="learning-card roadmap">${gymTracks.map(track =>
    `<article><h3>${track.title}</h3><p>${track.topics}</p></article>`).join('')}</div>`;
}

function optionList(items) {
  return items.map(([value, label]) => `<option value="${value}">${label}</option>`).join('');
}

function experimentMarkup(challenge) {
  const input = (key, label, min, max, step, value) =>
    `<label class="gym-range"><span>${label} <output>${decimal.format(value)}</output></span>
      <input name="${key}" type="range" min="${min}" max="${max}" step="${step}" value="${value}"></label>`;
  const parameters = challenge.model === 'regression'
    ? [input('degree', 'Grau', 1, 11, 1, 9), input('noise', 'Ruído', 0, .8, .05, .5), input('lambda', 'Força L2', .01, .5, .01, .05)]
    : [input('depth', 'Profundidade', 1, 32, 1, 8), input('gain', 'Centro dos fatores', -.3, .3, .01, .05)];
  return `<p class="metric-label">Métrica · ${challenge.metric}. Considere diferenças médias exibidas de magnitude menor que 0,001 como próximas de zero.</p>
    <div class="experiment-grid">${parameters.join('')}${input('seed', 'Primeira semente', 1, 28, 1, 7)}</div>
    <label class="gym-field">Hipótese sobre a diferença média
      <select name="hypothesis" required><option value="">Faça uma previsão</option>${optionList(directions)}</select></label>
    <label class="gym-field">Qual mecanismo sustenta sua hipótese?
      <textarea name="reason" rows="2" required></textarea></label>
    <button type="button" class="secondary-button run-experiment">Rodar ablação · 3 pares</button>
    <div class="experiment-result" aria-live="polite"></div>
    <div class="experiment-interpretation" hidden>
      <label class="gym-field">O que ocorreu nas sementes testadas?
        <select name="observation" required><option value="">Selecione um resultado</option>${optionList(directions)}</select></label>
      <label class="gym-field">Justifique o resultado com os valores e uma limitação do experimento
        <textarea name="interpretation" rows="3" required></textarea></label>
      <button class="primary-button">Registrar conclusão</button>
    </div>`;
}

function exerciseMarkup(challenge) {
  if (challenge.type === 'code') {
    return `<pre><code>${escape(challenge.starter)}</code></pre><p>Complete só as expressões em Python. Use as variáveis do trecho.</p>
      <div class="answer-grid">${challenge.fields.map(({ label }, i) => `<label>
        <span>${label}</span><input name="code-${i}" type="text" autocomplete="off" spellcheck="false" required aria-describedby="gym-hint-${i}">
        <small id="gym-hint-${i}"></small></label>`).join('')}</div>`;
  }
  if (challenge.type === 'choice') {
    return `<fieldset class="gym-options"><legend>Qual ação você escolheria?</legend>${challenge.options.map((option, i) =>
      `<label><input type="radio" name="choice" value="${i}" required> <span>${option}</span></label>`).join('')}</fieldset>`;
  }
  if (challenge.type === 'order') {
    return `<ol class="proof-options" type="A">${challenge.steps.map(step => `<li>${step}</li>`).join('')}</ol>
      <div class="answer-grid proof-order">${challenge.order.map((_, i) => `<label><span>Passo ${i + 1}</span>
        <select name="step-${i}" required><option value="">Escolha</option>${optionList(challenge.steps.map((_, j) =>
          [j, String.fromCharCode(65 + j)]))}</select></label>`).join('')}</div>`;
  }
  return experimentMarkup(challenge);
}

function runPair(challenge, config, seed) {
  if (challenge.model === 'regression') {
    const result = regressionAblation({ ...config, seed });
    return [result.testA, result.testB];
  }
  const random = randomSource(seed);
  const blocks = range(config.depth, () => config.gain + .12 * (random() - .5));
  const derivative = offset => blocks.reduce((product, factor) => product * (factor + offset), 1);
  return [Math.abs(derivative(0) - 1), Math.abs(derivative(1) - 1)];
}

function experimentResults(challenge, run) {
  const [control, treatment] = [1, 2].map(column => mean(run.rows.map(row => row[column])));
  const max = Math.max(control, treatment, 1e-5);
  const summary = [[control, 'Controle · desligado', 'violet'], [treatment, 'Intervenção · ligado', 'mint']];
  return `<p><strong>Hipótese registrada</strong> — ${directionLabel(run.hypothesis)}.</p>
    <div class="result-toggle"><label><input type="checkbox" class="arm-toggle"> Destacar intervenção ligada</label></div>
    <svg class="experiment-plot" viewBox="0 0 550 118" role="img" aria-label="Média dos braços: controle ${decimal.format(control)}, intervenção ${decimal.format(treatment)}">
      ${summary.map(([value, label, color], i) => `<g class="arm arm-${i}">
        <rect x="190" y="${20 + 46 * i}" width="${Math.max(1, 270 * value / max)}" height="20" rx="4" class="series-fill ${color}"/>
        <text x="10" y="${35 + 46 * i}" class="graph-caption">${label}</text>
        <text x="470" y="${35 + 46 * i}" class="graph-caption">${decimal.format(value)}</text>
      </g>`).join('')}
    </svg>
    <div class="result-table"><table><caption>${challenge.metric} por semente</caption>
      <thead><tr><th scope="col">Semente</th><th scope="col">Controle</th><th scope="col">Intervenção</th><th scope="col">Diferença</th></tr></thead>
      <tbody>${run.rows.map(([seed, a, b]) => `<tr><th scope="row">${seed}</th><td>${decimal.format(a)}</td><td>${decimal.format(b)}</td><td>${decimal.format(b - a)}</td></tr>`).join('')}</tbody>
      <tfoot><tr><th scope="row">Média</th><td>${decimal.format(control)}</td><td>${decimal.format(treatment)}</td><td>${decimal.format(run.delta)}</td></tr></tfoot>
    </table></div>`;
}

function bindExperiment(form, challenge, previous, finish) {
  const result = form.querySelector('.experiment-result');
  const interpretation = form.querySelector('.experiment-interpretation');
  const feedback = form.querySelector('.gym-feedback');
  let run;

  function clearRun() {
    run = undefined;
    result.innerHTML = '';
    interpretation.hidden = true;
  }

  function showRun() {
    result.innerHTML = experimentResults(challenge, run);
    interpretation.hidden = false;
  }

  if (Array.isArray(previous?.rows) && previous.rows.length === 3
    && previous.rows.every(row => Array.isArray(row) && row.length === 3 && row.every(Number.isFinite))
    && previous.settings && Number.isFinite(previous.delta)) {
    for (const [key, value] of Object.entries(previous.settings)) {
      const input = form.elements.namedItem(key);
      if (input?.type !== 'range') continue;
      input.value = value;
      input.previousElementSibling.querySelector('output').textContent = decimal.format(input.valueAsNumber);
    }
    run = previous;
    form.elements.hypothesis.value = run.hypothesis;
    form.elements.reason.value = run.reason;
    form.elements.observation.value = resultDirection(run.delta);
    form.elements.interpretation.value = run.interpretation;
    showRun();
  }

  form.addEventListener('input', ({ target }) => {
    if (target.type === 'range') target.previousElementSibling.querySelector('output').textContent = decimal.format(target.valueAsNumber);
    if (target.type === 'range' || target.name === 'hypothesis' || target.name === 'reason') {
      if (run) feedback.textContent = 'A configuração mudou. Rode os pares para testar esta hipótese.';
      clearRun();
    }
    if (target.matches('.arm-toggle')) result.classList.toggle('show-treatment', target.checked);
  });

  form.querySelector('.run-experiment').addEventListener('click', () => {
    const hypothesis = form.elements.hypothesis.value;
    const reason = form.elements.reason.value.trim();
    if (!hypothesis || reason.length < 12) {
      feedback.textContent = 'Faça uma previsão e descreva o mecanismo esperado antes de rodar.';
      (!hypothesis ? form.elements.hypothesis : form.elements.reason).focus();
      return;
    }
    const settings = Object.fromEntries([...form.querySelectorAll('input[type=range]')].map(input => [input.name, input.valueAsNumber]));
    const rows = range(3, i => {
      const seed = settings.seed + i;
      return [seed, ...runPair(challenge, settings, seed)];
    });
    run = { hypothesis, reason, settings, rows, delta: mean(rows.map(([, a, b]) => b - a)) };
    form.elements.observation.value = '';
    form.elements.interpretation.value = '';
    feedback.textContent = 'Pares calculados. Confronte a média com sua previsão.';
    showRun();
  });

  form.addEventListener('submit', event => {
    event.preventDefault();
    if (!run) return;
    const observed = resultDirection(run.delta);
    if (form.elements.observation.value !== observed) {
      feedback.textContent = 'Compare a diferença na linha Média com a faixa de ±0,001.';
      form.elements.observation.focus();
      return;
    }
    const explanation = form.elements.interpretation.value.trim();
    if (explanation.length < 30) {
      feedback.textContent = 'Inclua a diferença observada e o que limita a conclusão.';
      form.elements.interpretation.focus();
      return;
    }
    const agrees = run.hypothesis === observed;
    finish(agrees ? 'A média sustentou sua previsão. Confira a rubrica no gabarito.'
      : 'A média divergiu da sua previsão. Você registrou a diferença observada. Confira a rubrica no gabarito.',
    { ...run, interpretation: explanation });
  });
}

function bindObjective(form, challenge, finish) {
  form.addEventListener('submit', async event => {
    event.preventDefault();
    const data = new FormData(form);
    const feedback = form.querySelector('.gym-feedback');
    if (challenge.type === 'code') {
      const inputFields = [...form.querySelectorAll('input')];
      const submit = form.querySelector('button');
      if (submit.disabled) return;
      submit.disabled = true;
      for (const input of inputFields) input.readOnly = true;
      feedback.textContent = 'Testando as expressões em Python…';
      const result = await gradePython(challenge, inputFields.map(input => input.value)).catch(error => {
        feedback.textContent = error.message;
      });
      submit.disabled = false;
      for (const input of inputFields) input.readOnly = false;
      if (!result || !form.isConnected) return;
      let firstError;
      challenge.fields.forEach(({ feedback: hint }, i) => {
        const input = inputFields[i];
        const { correct, why } = result[i];
        input.setAttribute('aria-invalid', String(!correct));
        input.closest('label').classList.toggle('answer-ok', correct);
        input.nextElementSibling.textContent = correct ? 'Passou nos casos de teste.' : [why, hint].filter(Boolean).join(' ');
        if (!correct) firstError ??= input;
      });
      if (firstError) {
        feedback.textContent = 'Revise as lacunas indicadas usando as variáveis do trecho.';
        firstError.focus();
        return;
      }
    }
    if (challenge.type === 'choice' && Number(data.get('choice')) !== challenge.answer) {
      feedback.textContent = challenge.hints[0] + ' Reveja a ação que atua nessa causa.';
      return;
    }
    if (challenge.type === 'order') {
      const steps = challenge.order.map((_, i) => Number(data.get(`step-${i}`)));
      if (new Set(steps).size !== steps.length) {
        feedback.textContent = 'Use cada linha uma vez.';
        return;
      }
      const mismatch = challenge.order.findIndex((value, i) => value !== steps[i]);
      if (mismatch >= 0) {
        feedback.textContent = `Revise a passagem ${mismatch + 1}. ${challenge.hints[mismatch < 2 ? 0 : 1]}`;
        form.elements.namedItem(`step-${mismatch}`).focus();
        return;
      }
    }
    finish('Desafio concluído. Abra o gabarito para conferir o raciocínio.');
  });
}

export function mountGym(target, completed, reports, save) {
  target.innerHTML = `<div class="gym-summary" role="status"></div>
    <div class="mode-tabs gym-tabs" aria-label="Trilhas do Ginásio"></div><section class="gym-track"></section>`;
  const summary = target.querySelector('.gym-summary');
  const tabs = target.querySelector('.gym-tabs');
  const trackPanel = target.querySelector('.gym-track');
  let active = gymTracks[0];

  function refresh() {
    summary.textContent = `${completed.size} de ${challengeIds.length} desafios concluídos`;
    for (const button of tabs.children) {
      const track = gymTracks.find(candidate => candidate.id === button.dataset.track);
      const count = track.challenges.filter(challenge => completed.has(challenge.id)).length;
      button.textContent = `${track.title} (${count}/${track.challenges.length})`;
      button.setAttribute('aria-pressed', track === active);
    }
  }

  function showTrack() {
    refresh();
    trackPanel.innerHTML = `<div class="gym-track-heading"><h2>${active.title}</h2><p>${active.topics}</p></div>
      ${active.challenges.map((challenge, i) => `<article class="learning-card gym-challenge">
        <header><div><small>DESAFIO ${i + 1}</small><h3>${challenge.title}</h3></div>
          <span class="gym-completion">${completed.has(challenge.id) ? 'Concluído' : ''}</span></header>
        <p>${challenge.prompt}</p>
        <form data-challenge="${challenge.id}">
          ${exerciseMarkup(challenge)}
          ${challenge.type === 'experiment' ? '' : '<button class="primary-button">Verificar desafio</button>'}
          <p class="gym-feedback" role="status"></p>
        </form>
        <div class="gym-hints">
          <button type="button" class="secondary-button hint-button">Revelar dica</button>
          <ol aria-live="polite"></ol>
        </div>
        <details class="gym-solution"><summary>Gabarito comentado</summary><ol>
         ${challenge.solution.map(step => `<li>${escape(step)}</li>`).join('')}
        </ol>${challenge.type === 'experiment' ? '<p>Confira se sua justificativa cita os números, compara a previsão com o resultado e restringe a conclusão ao cenário testado.</p>' : ''}</details>
      </article>`).join('')}`;
    active.challenges.forEach((challenge, i) => {
      const article = trackPanel.querySelectorAll('.gym-challenge')[i];
      const form = article.querySelector('form');
      const reveal = article.querySelector('.hint-button');
      const hints = article.querySelector('.gym-hints ol');
      reveal.addEventListener('click', () => {
        const li = document.createElement('li');
        li.textContent = challenge.hints[hints.children.length];
        hints.append(li);
        reveal.disabled = hints.children.length === challenge.hints.length;
        reveal.textContent = reveal.disabled ? 'Dicas reveladas' : 'Revelar próxima dica';
      });
      const finish = (message, report) => {
        completed.add(challenge.id);
        if (report) reports[challenge.id] = report;
        save();
        article.querySelector('.gym-completion').textContent = 'Concluído';
        article.querySelector('.gym-feedback').textContent = message;
        refresh();
      };
      if (challenge.type === 'experiment') bindExperiment(form, challenge, reports[challenge.id], finish);
      else bindObjective(form, challenge, finish);
    });
  }

  tabs.innerHTML = gymTracks.map(track => `<button type="button" data-track="${track.id}"></button>`).join('');
  tabs.addEventListener('click', ({ target }) => {
    const button = target.closest('[data-track]');
    if (!button) return;
    const next = gymTracks.find(track => track.id === button.dataset.track);
    if (next === active) return;
    active = next;
    showTrack();
  });
  showTrack();
}
