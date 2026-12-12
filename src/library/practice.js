import { escapeHtml } from '../python-editor.js';
import { gradePython } from '../python-grading.js';
import { problems } from './problems.js';

const values = (input) =>
  Object.entries(input)
    .map(([key, value]) => key + ' = ' + value)
    .join(', ');
const number = (value) => Number(Number(value).toPrecision(10)).toString();

export function checkList(record) {
  return (
    [
      ['calculated', 'Cálculo'],
      ['implemented', 'Python'],
    ]
      .map(
        ([key, title], i) =>
          `<span class="${record[key] ? 'solved' : ''}">${record[key] ? '✓' : '0' + (i + 1)} · ${title}</span>`,
      )
      .join('') +
    (record.passed
      ? '<strong>' +
        (record.implemented
          ? 'Unidade concluída'
          : 'Conclusão anterior preservada · novo desafio disponível') +
        '</strong>'
      : '')
  );
}

export function practice(id, record) {
  const { title, prompt, args, cases, fields, steps, hint, trap } = problems[id];
  return `<section class="reading-code">
    <span class="eyebrow">02 · IMPLEMENTAÇÃO EM PYTHON</span>
    <h3>${title}</h3><p>${prompt}</p>
    <div class="first-case">Experimente com <code>${values(cases[0])}</code></div>
    <form class="expression">
      <div class="python-snippet"><code>import math<br><b>def</b> resolver(${args.join(', ')}):</code>
      <label><code>    <b>return</b></code>
      <input required name="expression" maxlength="180" aria-label="Expressão Python após return" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Sua expressão em Python"></label></div>
      <small>Use ponto decimal, ** para potência, abs, min, max, comparações e math.pi, math.exp, math.log, math.log2, math.log1p ou math.sqrt.</small>
      <div class="flex-buttons"><button class="primary-button">Testar em ${cases.length} cenários</button>
      <button type="button" class="secondary-button" data-clue>Primeira dica</button></div>
      <div class="test-result" role="status"></div>
      <div class="clues" hidden><p>${hint}</p><p hidden>${steps[0]}</p></div>
    </form>
    <details class="solution"><summary>Dedução e gabarito comentado</summary>
      <ol>${steps.map((s) => `<li>${s}</li>`).join('')}</ol>
      <code>return ${escapeHtml(fields[0].reference)}</code>
      <p><strong>Confira o raciocínio</strong> · ${trap}</p>
    </details>
  </section>`;
}

export function bindPractice(root, id, record, save, complete) {
  const form = root.querySelector('.expression');
  const field = form.elements.expression;
  const result = form.querySelector('.test-result');
  const submit = form.querySelector('.primary-button');
  const clue = form.querySelector('[data-clue]');
  const clues = form.querySelector('.clues');
  const problem = problems[id];
  field.value = record.draft ?? '';
  field.oninput = () => {
    record.draft = field.value;
    result.textContent = save() ? '' : 'Sem armazenamento local. Copie a expressão antes de sair.';
  };
  clue.onclick = () => {
    if (!clues.hidden) {
      clues.lastElementChild.hidden = false;
      clue.hidden = true;
    }
    clues.hidden = false;
    clue.textContent = 'Ver o primeiro cálculo';
  };
  form.onsubmit = async (event) => {
    event.preventDefault();
    if (submit.disabled) return;
    submit.disabled = field.readOnly = true;
    result.className = 'test-result';
    result.textContent = 'Executando os testes em Python neste navegador…';
    try {
      const [report] = await gradePython(problem, [field.value]);
      if (!form.isConnected) return;
      if (report.correct) {
        result.classList.add('accepted');
        result.textContent = `Passou nos ${problem.cases.length} cenários. ${problem.trap}`;
        complete('implemented');
      } else {
        const counter = report.case
          ? `Para ${values(report.case)}, o esperado era ${number(report.expected)}. `
          : '';
        result.textContent =
          counter + (report.why ?? `Seu código devolveu ${number(report.actual)}. ${problem.hint}`);
      }
    } catch (error) {
      result.textContent = error.message;
    } finally {
      submit.disabled = field.readOnly = false;
    }
  };
}
