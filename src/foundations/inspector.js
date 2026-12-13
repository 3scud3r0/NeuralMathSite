import { escapeHtml as esc, pythonRuntimeUrl } from '../python-editor.js';
import runner from '../../python/foundation_runner.py?raw';
import { solution, signature, inputs, casesFor } from './lessons.js';
import { fmt } from './labs.js';
import katex from 'katex';

export function codePanel(u) {
  return `<p>${u.task}</p><details><summary>Primeiro programa em Python</summary>
 <p>Um computador executa instruções sobre dados guardados na memória. Um programa escreve essas instruções numa linguagem. Aqui o interpretador Python recebe os valores escolhidos no laboratório, executa a função e nos devolve o resultado.</p>
 <p>Uma função reúne instruções sob um nome. <code>def</code> inicia a definição. <code>resolver</code> é o nome. Os nomes entre parênteses recebem as entradas na ordem dos controles. Os dois pontos anunciam o corpo e quatro espaços no início de cada linha mostram o que pertence a ele.</p>
 <p>Em Python, <code>=</code> associa o nome à esquerda ao valor calculado à direita. <code>return</code> encerra a chamada e envia o valor de volta. Um inteiro é <code>int</code>, uma aproximação em ponto flutuante é <code>float</code> e uma sequência de valores entre colchetes é uma lista, <code>list</code>. Em código, escreva 0.5 para representar 0,5.</p>
 <p>O interpretador registra o estado da função nas linhas executáveis. Uma chamada começa com as entradas já atribuídas. Os botões percorrem o registro de uma execução terminada. O verificador admite operações aritméticas, comparações, if, for e as chamadas len, min, max, range, abs e exp. Use raise ValueError() para recusar dimensões inválidas. Não há importação de módulos nesta atividade.</p></details>
 <div class="nm-call"></div>
 <label class="nm-code-label">Sua implementação<textarea class="nm-source" rows="7" spellcheck="false" maxlength="3200" autocomplete="off"></textarea></label>
 <div class="nm-actions">
 <button class="primary-button" data-run-python>Executar e testar</button>
 <button class="secondary-button" data-cancel hidden>Interromper</button>
 <button class="secondary-button" data-example>Estudar exemplo resolvido</button>
 <button class="secondary-button" data-restart>Voltar ao meu código</button></div>
 <p class="nm-python-status" role="status"></p>
 <div class="nm-trace" hidden>
 <div class="nm-actions"><button data-prev class="secondary-button">← Anterior</button><strong class="nm-position"></strong><button data-next class="secondary-button">Próxima →</button></div>
 <div class="nm-lines"></div><div class="nm-state" aria-live="polite"></div></div>`;
}
const show = (v) => esc(JSON.stringify(v));
export function bindCode(root, u, values, saveDraft, record, draft) {
  const el = (s) => root.querySelector(s);
  const source = el('.nm-source'),
    status = el('.nm-python-status'),
    trace = el('.nm-trace');
  const run = el('[data-run-python]'),
    cancel = el('[data-cancel]');
  let worker,
    timer,
    steps = [],
    pos = 0,
    studying = false,
    previous;
  let original = draft ?? signature(u) + (u.blank ? '\n    ' : '\n    return 0');
  source.value = original;
  function finish() {
    clearTimeout(timer);
    worker?.terminate();
    worker = null;
    run.disabled = el('[data-example]').disabled = el('[data-restart]').disabled = false;
    source.readOnly = studying;
    cancel.hidden = true;
  }
  function reset() {
    trace.hidden = true;
    status.textContent = '';
  }
  function display() {
    const step = steps[pos],
      lines = source.value.split('\n');
    el('[data-prev]').disabled = pos === 0;
    el('[data-next]').disabled = pos === steps.length - 1;
    el('.nm-position').textContent = 'Passo ' + (pos + 1) + ' de ' + steps.length;
    el('.nm-lines').innerHTML = lines
      .map((line, i) => {
        const j = steps.findIndex((s) => s.line === i + 1);
        const explanation = source.value === solution(u) ? u.code[i - 1] : null;
        return `<button data-line="${j}" ${j === -1 ? 'disabled' : ''} aria-pressed="${step.line === i + 1}"><code>${i + 1}  ${esc(line)}</code>${explanation ? katex.renderToString(explanation[2]) : ''}</button>`;
      })
      .join('');
    el('.nm-lines')
      .querySelectorAll('button:not(:disabled)')
      .forEach(
        (b) =>
          (b.onclick = () => {
            pos = Number(b.dataset.line);
            display();
            el('[data-line="' + pos + '"]')?.focus({ preventScroll: true });
          }),
      );
    const hint =
      source.value === solution(u)
        ? u.code[step.line - 2]?.[1]
        : 'Código editado. Compare o estado observado antes e depois desta instrução.';
    const shape = (v) =>
      Array.isArray(v) ? ' · ' + v.length + (Array.isArray(v[0]) ? ' × ' + v[0].length : '') : '';
    const cell = (v) => (v ? show(v.value) + ' <small>' + esc(v.type + shape(v.value)) + '</small>' : '—');
    el('.nm-state').innerHTML = `<p><strong>Linha ${step.line} · resolver</strong> · ${hint}</p>
  ${steps.filter((s) => s.line === step.line).length > 1 ? '<div class="nm-actions">Passagens pela linha ' + steps.map((s, j) => (s.line === step.line ? '<button class="secondary-button" aria-pressed="' + (pos === j) + '" data-jump="' + j + '">Passo ' + (j + 1) + '</button>' : '')).join('') + '</div>' : ''}
  <table><thead><tr><th>Nome</th><th>Antes</th><th>Depois</th></tr></thead><tbody>${Object.keys({
    ...step.before,
    ...step.after,
  })
    .map(
      (k) => `<tr><th>${esc(k)}</th><td>${cell(step.before[k])}</td><td>${cell(step.after?.[k])}</td></tr>`,
    )
    .join('')}</tbody></table>
  ${'output' in step ? '<p>Retorno observado · ' + show(step.output) + '</p>' : ''}`;
    el('.nm-state')
      .querySelectorAll('[data-jump]')
      .forEach(
        (b) =>
          (b.onclick = () => {
            pos = +b.dataset.jump;
            display();
            el('[data-jump="' + pos + '"]').focus({ preventScroll: true });
          }),
      );
  }
  el('[data-prev]').onclick = () => {
    pos--;
    display();
  };
  el('[data-next]').onclick = () => {
    pos++;
    display();
  };
  source.oninput = () => {
    original = source.value;
    saveDraft(original);
    reset();
  };
  el('[data-example]').onclick = () => {
    studying = true;
    record('solucao', false);
    source.readOnly = true;
    source.value = solution(u);
    run.click();
  };
  el('[data-restart]').onclick = () => {
    studying = false;
    source.readOnly = false;
    source.value = original;
    reset();
    source.focus();
  };
  cancel.onclick = () => {
    finish();
    status.textContent = 'Execução cancelada. Seu código foi preservado.';
  };
  run.onclick = () => {
    if (worker) return;
    reset();
    const sample = inputs(u, values()),
      cases = casesFor(u);
    const config = { source: source.value, args: u.args, sample, cases };
    status.textContent = 'Carregando Python local e verificando os casos…';
    run.disabled = el('[data-example]').disabled = el('[data-restart]').disabled = source.readOnly = true;
    cancel.hidden = false;
    worker = new Worker(new URL('../python-worker.js', import.meta.url), { type: 'module' });
    timer = setTimeout(() => {
      finish();
      status.textContent = 'Tempo limite de 30 segundos. Confira os laços.';
    }, 30000);
    worker.onerror = () => {
      finish();
      status.textContent = 'O interpretador não iniciou. Tente novamente.';
    };
    worker.onmessage = ({ data }) => {
      if (data.type === 'error') {
        finish();
        status.textContent = data.text;
        return;
      }
      if (data.type !== 'done') return;
      finish();
      const r = JSON.parse(data.results);
      const ok = !r.error && r.passed === cases.length;
      if (!studying) record('python', ok);
      const summary = 'resolver(' + sample.map((v) => JSON.stringify(v)).join(', ') + ') → ' + fmt(r.value);
      status.textContent =
        (studying ? 'Exemplo guiado, sem crédito. ' : '') +
        (r.error ??
          summary +
            ' · ' +
            r.passed +
            ' de ' +
            r.total +
            ' casos. ' +
            (ok
              ? 'Os testes passaram.'
              : 'Para ' +
                JSON.stringify(r.input) +
                ' esperávamos ' +
                (r.expected === 'ValueError'
                  ? 'raise ValueError() por dimensões diferentes'
                  : fmt(r.expected)) +
                ' e recebemos ' +
                fmt(r.actual) +
                '. ' +
                u.hints[0])) +
        (previous ? ' Anterior · ' + previous : '');
      if (r.value !== undefined) previous = summary;
      steps = r.steps;
      pos = 0;
      if (steps.length) {
        trace.hidden = false;
        display();
      }
    };
    worker.postMessage({ code: runner, config, runtime: pythonRuntimeUrl() });
  };
  return {
    dispose: finish,
    changed() {
      el('.nm-call').textContent =
        'Próxima chamada · resolver(' +
        inputs(u, values())
          .map((a) => JSON.stringify(a))
          .join(', ') +
        ')';
    },
  };
}
