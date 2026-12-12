import { imageAt, translate } from './models.js';
import { fixed } from './network.js';
import { digitNotebook } from './notebook.js';
import { tile, percent, decimal } from './graphics.js';

export function download(name, object) {
  const url = URL.createObjectURL(new Blob([JSON.stringify(object, null, 2)], { type: 'application/json' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function research(root, data, progress, save, finish) {
  const record = (progress.digitTrial ??= { dx: 1, hypothesis: '', notes: '' });
  const el = (s) => root.querySelector(s);
  const matchesValidation = () =>
    record.validation &&
    record.validation.dx === record.dx &&
    record.validation.hypothesis === record.hypothesis;
  let worker,
    trial = record.test ?? (matchesValidation() ? record.validation : null);
  root.innerHTML = `<div class="trial">
    <div class="digit-label">EXPERIMENTO PAREADO · A × B</div>
    <div class="trial-controls"><div>
      <h3>Simule a troca de scanner</h3>
      <p>A treina nas imagens originais. B desloca metade das entradas uma coluna à direita, alternando a metade a cada época. Ambos usam 16 unidades, taxa 0,15, semente 17 e 12 épocas.</p>
      <label class="digit-range">Deslocamento na avaliação<output></output><input type="range" name="dx" min="-1" max="1" step="1"></label>
      </div><div class="trial-preview"></div></div>
    <label class="trial-field">Minha previsão e o motivo<textarea rows="3" maxlength="1200" placeholder="Qual modelo deve acertar mais? Que observação contrariaria sua explicação?"></textarea></label>
    <div class="flex-buttons"><button data-validar>Rodar validação</button>
      <button data-testar disabled>Avaliar no teste reservado</button>
      <button data-nb>PyTorch ↓</button></div>
    <p role="status"></p>
    <div class="trial-out"></div>
    <div class="trial-notes" hidden>
      <label class="trial-field">Interpretação dos resultados<textarea rows="4" maxlength="2400" placeholder="Descreva o efeito observado, uma limitação e uma próxima experiência."></textarea></label>
      <div class="flex-buttons"><button data-register>Registrar interpretação</button><button data-report>Relatório JSON ↓</button></div>
      <p class="trial-saved"></p>
    </div></div>`;
  const dx = el('[name=dx]'),
    hypothesis = el('.trial-field textarea'),
    notes = el('.trial-notes textarea');
  const test = el('[data-testar]'),
    validate = el('[data-validar]'),
    status = el('[role=status]');
  const output = el('.trial-out');
  const preview = el('.trial-preview');
  dx.value = record.dx;
  hypothesis.value = record.hypothesis;
  notes.value = record.notes;
  const describe = (d) => (d === 0 ? 'Sem deslocamento' : d > 0 ? '1 à direita' : '1 à esquerda');
  function draw() {
    const image = imageAt(data, progress.digitScene?.index ?? 8);
    preview.innerHTML = `<div class="digit-mini">${tile(image)}<span>Original</span></div><div class="digit-mini">${tile(translate(image, record.dx))}<span>${describe(record.dx)}</span></div>`;
    dx.previousElementSibling.value = describe(record.dx);
  }
  function sync() {
    validate.disabled = !!worker || !!record.test;
    dx.disabled = hypothesis.disabled = validate.disabled;
    const matches = matchesValidation();
    test.disabled = !matches || validate.disabled;
    if (record.test) test.textContent = 'Teste registrado';
  }
  function result(t) {
    if (!t) {
      output.innerHTML = '';
      return;
    }
    output.innerHTML = `<div class="trial-heading">${t.group === 1 ? 'Validação' : 'Teste reservado'} · ${describe(t.dx)}</div>
      ${t.runs.map((r, i) => `<div class="result-bar"><b>${i ? 'B' : 'A'}</b><div><i style="width:${100 * r.accuracy}%"></i></div><span>${r.correct} / 300 · ${percent(r.accuracy)}</span></div>`).join('')}
      <p>Só B acertou ${t.wins} imagens. Só A acertou ${t.losses}. A diferença B − A foi de <strong>${decimal(t.delta * 100, 2)} pontos percentuais</strong>. McNemar bilateral exato · p = ${t.p < 0.0001 ? t.p.toExponential(3) : decimal(t.p, 5)}.</p>
      <p>Imagens em que os modelos discordaram sobre o acerto. Aplique a leitura crítica abaixo antes de interpretar o valor p.</p>
      <div class="case-list">${
        t.runs[0].results
          .flatMap((a, i) => {
            const b = t.runs[1].results[i];
            if (a.correct === b.correct) return [];
            return [
              `<div>${tile(translate(imageAt(data, a.index), t.dx))}<span>Real ${a.label}<br>A ${a.guess} · B ${b.guess}</span></div>`,
            ];
          })
          .slice(0, 8)
          .join('') || 'Nenhuma discordância.'
      }</div>`;
    if (t.group === 2) {
      el('.trial-notes').hidden = false;
      status.textContent =
        'Teste já consultado. Validação anterior para A e B, respectivamente, ' +
        record.validation.runs.map((r) => percent(r.accuracy)).join(' e ') +
        '. As escolhas foram congeladas neste navegador.';
    }
  }
  function change() {
    record.dx = dx.valueAsNumber;
    record.hypothesis = hypothesis.value;
    trial = matchesValidation() ? record.validation : null;
    draw();
    sync();
    result(trial);
    status.textContent = trial
      ? 'Validação registrada.'
      : 'Registre uma previsão e rode a validação antes de abrir o teste.';
    save();
  }
  dx.oninput = hypothesis.oninput = change;
  function run(group) {
    if (!record.hypothesis.trim()) {
      status.textContent = 'Escreva sua previsão antes do experimento.';
      hypothesis.focus();
      return;
    }
    worker = new Worker(new URL('./train-worker.js', import.meta.url), { type: 'module' });
    sync();
    status.textContent = 'Iniciando o treino dos dois modelos…';
    const stop = (message) => {
      worker.terminate();
      worker = null;
      status.textContent = message;
      sync();
    };
    worker.onmessage = ({ data: msg }) => {
      if (msg.error) {
        stop(msg.error);
        return;
      }
      if (!msg.report) {
        status.textContent = 'Treinando ' + (msg.arm ? 'B' : 'A') + ' · época ' + msg.epoch + ' de 12';
        return;
      }
      trial = {
        ...msg.report,
        group,
        dx: record.dx,
        hypothesis: record.hypothesis,
        when: new Date().toISOString(),
      };
      record[group === 1 ? 'validation' : 'test'] = trial;
      stop('Validação registrada. Revise a previsão antes de abrir o teste uma vez.');
      result(trial);
      if (!save()) status.textContent = 'Sem armazenamento local. Exporte o resultado antes de sair.';
    };
    worker.onerror = () => stop('O treino local falhou. Tente novamente.');
    worker.postMessage({ samples: data, params: fixed, group, dx: record.dx });
  }
  validate.onclick = () => run(1);
  test.onclick = () => run(2);
  notes.oninput = () => {
    record.notes = notes.value;
    save();
  };
  el('[data-register]').onclick = () => {
    if (!record.notes.trim()) {
      el('.trial-saved').textContent = 'Escreva sua interpretação antes de registrar.';
      return;
    }
    finish();
    el('.trial-saved').textContent =
      'Reflexão registrada sem correção automática. Confira se incluiu efeito, limitação e próxima experiência.';
  };
  el('[data-nb]').onclick = () =>
    download('experimento-digitos.ipynb', digitNotebook(data, fixed, record.dx));
  el('[data-report]').onclick = () =>
    download('relatorio-digitos.json', {
      source: 'https://doi.org/10.24432/C50P49',
      splitSeed: 491,
      params: fixed,
      intervention:
        'B desloca uma coluna à direita se (época + índice) é par, épocas 1 a 12 e índices a partir de zero.',
      ...record,
    });
  draw();
  sync();
  result(trial);
  return () => worker?.terminate();
}
