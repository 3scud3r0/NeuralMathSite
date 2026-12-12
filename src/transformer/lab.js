import { names, labels, tokens, sets, forward, intervention, defaults } from './model.js';
import { interventions, seeds, adaptedModel, contributions } from './experiment.js';
import {
  num,
  pct,
  pp,
  signed,
  range,
  select,
  stats,
  probabilityBars,
  heatmap,
  attentionArcs,
  dotTrace,
  curves,
  diverging,
} from './graphics.js';
import { notebook } from './notebook.js';
import script from '../../python/transformer.py?raw';

const cache = new Map();
const modes = [
  ['train', 'Três posições · 864'],
  ['first', 'Só a primeira · 288'],
  ['matched', 'Três posições · 288'],
];
const seedOptions = seeds.map((v) => [v, String(v)]);
const rates = [0.006, 0.012, 0.018].map((v) => [v, num(v)]);
const positionName = ['Primeiro', 'Segundo', 'Terceiro'];
const roleNames = [
  'Nome consultado',
  'Símbolo pedido',
  'Outro nome',
  'Símbolo trocado',
  'Nome intacto',
  'Símbolo intacto',
  'Pergunta',
];
const defaultAlign = { method: 'dpo', bias: 0.75, beta: 0.25, rate: 0.35, steps: 60 };
const prompt = (
  row,
) => `<div class="tx-tokens">${[0, 1, 2].map((j) => `<button data-pair="${j}" aria-pressed="${row.slot === j}"><small>PAR 0${j + 1}</small><span>${tokens[row.x[j * 2]]}</span><b>${tokens[row.x[j * 2 + 1]]}</b></button>`).join('')}
   <div><small>PERGUNTA</small><span>${names[row.x[6]]}</span><b>?</b></div></div>`;

function download(file, data) {
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([JSON.stringify(data, null, 1)], { type: 'application/json' }));
  link.download = file;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}
function job(payload, receive, fail) {
  const worker = new Worker(new URL('./worker.js', import.meta.url), { type: 'module' });
  worker.onmessage = ({ data }) => {
    if (data.error) fail(data.error);
    else receive(data);
    if (data.done || data.error || data.report || data.survey || data.aligned) worker.terminate();
  };
  worker.onerror = () => {
    worker.terminate();
    fail('O cálculo foi interrompido. Tente de novo.');
  };
  worker.postMessage(payload);
  return worker;
}
function configMarkup(config, includeSeed = true) {
  return (
    select('mode', 'Perguntas de treino', modes, config.mode) +
    (includeSeed ? select('seed', 'Semente', seedOptions, config.seed) : '') +
    select('rate', 'Taxa de Adam', rates, config.rate)
  );
}

export function mount(root, index, progress, save, finish) {
  const state = (progress.transformer ??= {
    config: { ...defaults },
    row: 1,
    step: 240,
    alignment: { ...defaultAlign },
  });
  const el = (s) => root.querySelector(s);
  const control = (key) => el('[name=' + key + ']');
  const value = (key) => Number(control(key).value);
  const current = () => sets.held[state.row];
  const persist = () => {
    if (!save()) el('.tx-status').textContent = 'Sem armazenamento local. Baixe o relatório antes de sair.';
  };
  let history, frame, worker, analysis;
  let row = 6,
    col = 3,
    layer = 2,
    temp = 1,
    chosen = 3,
    other = 2;
  const config = state.config;
  root.innerHTML = `<div class="tx-labhead"><span><i></i> ${['Inspetor de atenção', 'Treino supervisionado', 'Rastreamento causal', 'Pós-treino', 'Protocolo de pesquisa'][index]}</span>
    <button data-ipynb>PyTorch ↓</button></div>
    <div class="tx-config">${configMarkup(config, index !== 4)}${index !== 4 ? '<button class="tx-run" data-run>Treinar de novo</button>' : ''}</div>
    <p role="status" class="tx-status"></p>
    ${
      index === 4
        ? '<div class="tx-protocol"></div>'
        : `<div class="tx-play" hidden>
      <div class="tx-epoch">${range('step', 'Passo de treino', 0, 240, 24, index === 3 ? (state.reference ?? 72) : state.step)}
      <div class="tx-epoch-buttons"><button data-zero>Início</button><button data-end>Final</button></div></div>
      ${
        index === 1
          ? ''
          : `<div class="tx-row"></div><div class="tx-scenes">
        <button data-next>Outra sequência</button><button data-order>Girar pares</button>
        <span class="tx-answer"></span></div>`
      }
      <div class="tx-inspector"></div></div>`
    }`;
  const status = el('.tx-status');
  const fail = (message) => (status.textContent = message);
  const panel = el('.tx-inspector');

  el('[data-ipynb]').onclick = () => {
    const a = state.alignment;
    let source = script
      .replace("42, 'train', 0.012", config.seed + ", '" + config.mode + "', " + config.rate)
      .replace(
        "72, 0.75, 0.25, 'dpo'",
        (state.reference ?? 72) + ', ' + a.bias + ', ' + a.beta + ", '" + a.method + "'",
      );
    if (index !== 4) {
      const step = index === 3 ? (state.reference ?? 72) : state.step;
      const exchange = index === 2 ? other : (current().slot + 1) % 3;
      source = source
        .replace('PASSOS = 240', 'PASSOS = ' + step)
        .replace(
          'EXEMPLO, OUTRO_PAR, TEMPERATURA = 1, 2, 1.0',
          'EXEMPLO, OUTRO_PAR, TEMPERATURA = ' + [state.row, exchange, temp].join(', '),
        );
    }
    if (index === 4 && state.report) {
      const report = state.report;
      source = script.replace(
        "42, 'train', 0.012",
        "42, '" + report.config.mode + "', " + report.config.rate,
      );
      const [key, val] = Object.entries(interventions.find((v) => v.id === report.variant).options)[0];
      source = source
        .replace(
          'opcoes = dict(remover=1)',
          'opcoes = dict(' + (key === 'off' ? 'remover' : 'uniforme') + '=' + val + ')',
        )
        .replace('remoção da primeira camada', 'intervenção selecionada');
    }
    download('transformer.ipynb', notebook(source));
  };
  function displayRow() {
    if (index === 1 || index === 4) return;
    const r = current();
    el('.tx-row').innerHTML = prompt(r);
    el('.tx-answer').textContent = 'Avaliação ' + (state.row + 1) + '/864 · alvo ' + labels[r.y];
    for (const button of root.querySelectorAll('[data-pair]'))
      button.onclick = () => {
        state.row += Number(button.dataset.pair) - r.slot;
        newRow();
        el('[data-pair="' + current().slot + '"]').focus({ preventScroll: true });
      };
  }
  function newRow() {
    const r = current();
    other = (r.slot + 1) % 3;
    col = chosen = r.slot * 2 + 1;
    row = 6;
    displayRow();
    if (index === 3) showPolicy();
    else renderFrame();
    persist();
  }
  if (index !== 1 && index !== 4) {
    other = (current().slot + 1) % 3;
    col = chosen = current().slot * 2 + 1;
    el('[data-next]').onclick = () => {
      state.row = (state.row + 137) % 864;
      newRow();
    };
    el('[data-order]').onclick = () => {
      const x = current().x;
      const rotated = [...x.slice(2, 6), ...x.slice(0, 2), x[6]];
      state.row = sets.held.findIndex((r) => r.x.every((v, j) => v === rotated[j]));
      newRow();
      el('[data-pair="' + current().slot + '"]').focus({ preventScroll: true });
    };
    displayRow();
  }

  function marginView(r, f) {
    const competitor = labels
      .map((_, i) => i)
      .filter((i) => i !== r.y)
      .sort((a, b) => f.logits[b] - f.logits[a])[0];
    const c = contributions(frame.w, f, r.y, competitor);
    const added = c.terms.reduce((sum, t) => sum + t.amount, 0);
    return `<details class="tx-margin"><summary>De onde vem a vantagem de ${labels[r.y]} sobre ${labels[competitor]}?</summary>
      <p>Na última posição da camada 2, cada palavra traz uma mensagem. Um valor positivo favorece a resposta certa frente à concorrente mais forte. Um valor negativo favorece a concorrente. Multiplique o peso de leitura pelo valor projetado para descobrir quanto cada mensagem acrescenta.</p>
      <table><thead><tr><th>Posição</th><th>Peso</th><th>Valor</th><th>Parcela</th></tr></thead>
      <tbody>${c.terms.map((t, i) => `<tr><td>${i + 1} · ${tokens[r.x[i]]}</td><td>${pct(t.attention)}</td><td>${signed(t.value)}</td><td>${signed(t.amount)}</td></tr>`).join('')}</tbody></table>
      ${diverging(
        c.terms.map((t) => t.amount),
        r.x.map((v, i) => i + 1 + ' · ' + tokens[v]),
      )}
      ${stats([
        ['Já na entrada', signed(c.residual), 'Caminho residual'],
        ['Soma das parcelas', signed(added), 'Camada 2'],
        ['Margem final', signed(c.margin), 'Antes da temperatura'],
      ])}
      <p>Os números estão arredondados. A conta usa sempre a última linha da segunda camada, mesmo quando você inspeciona outra célula. Mudar uma palavra também mudaria as demais parcelas. Teste esse efeito na etapa 3.</p>
      </details>`;
  }
  function inspectAttention() {
    const r = current(),
      x = r.x;
    const f = forward(frame.w, x, { temperature: temp });
    const block = layer === 1 ? f.first : f.second;
    const matches = f.guess === r.y;
    panel.innerHTML = `<div class="tx-split">
      <div><div class="tx-sub"><b>Quem lê quem?</b><div class="tx-switch">${[1, 2].map((n) => `<button data-layer="${n}" aria-pressed="${n === layer}">Camada ${n}</button>`).join('')}</div></div>
      ${heatmap(x, block, row, col)}
      <p>Linha = quem lê. Coluna = posição lida. Cada linha soma 100% antes de arredondar. O ponto indica menos de 0,5%. As áreas hachuradas são o futuro.</p></div>
      <div><div class="tx-sub"><b>${tokens[x[row]]} · ${row + 1} lê ${tokens[x[col]]} · ${col + 1}</b></div>
        ${attentionArcs(x, block, row)}${dotTrace(block, row, col)}
        <div class="tx-sub"><b>Resposta · ${labels[f.guess]}</b><span>${matches ? 'Acertou' : 'Alvo · ' + labels[r.y]}</span></div>
        ${probabilityBars(f.p, r.y)}
        ${range('temp', 'Temperatura de saída', 0.25, 3, 0.05, temp)}
        <p>A saída sempre usa a última posição. A temperatura muda apenas a distribuição final.</p>
      </div></div>${marginView(r, f)}`;
    for (const b of panel.querySelectorAll('[data-layer]'))
      b.onclick = () => {
        layer = Number(b.dataset.layer);
        inspectAttention();
        el('[data-layer="' + layer + '"]').focus({ preventScroll: true });
      };
    for (const b of panel.querySelectorAll('[data-att]'))
      b.onclick = () => {
        [row, col] = b.dataset.att.split(',').map(Number);
        inspectAttention();
        el('[data-att="' + row + ',' + col + '"]').focus({ preventScroll: true });
      };
    control('temp').oninput = (e) => {
      temp = value('temp');
      e.target.previousElementSibling.value = num(temp);
      el('.tx-bars').outerHTML = probabilityBars(forward(frame.w, x, { temperature: temp }).p, r.y);
    };
  }
  function inspectTraining() {
    const { seen, held } = frame;
    panel.innerHTML = `<div class="tx-split">
      <div><h3>Aprendizado ao longo dos passos</h3>
      ${curves(history, frame, [
        ['Treino', (f) => f.seen.accuracy],
        ['Regras inéditas', (f) => f.held.accuracy],
      ])}
      <p>Eixo horizontal em atualizações de Adam. O modelo vê 32 sequências por atualização. Cada ponto mede os dois conjuntos inteiros.</p></div>
      <div><h3>Acerto por posição da pergunta</h3>${positionName.map((label, i) => `<div class="tx-position"><span>${label} par</span><div class="tx-track"><i style="width:${held.bySlot[i] * 100}%"></i></div><b>${pct(held.bySlot[i])}</b></div>`).join('')}
      <p>Há 288 perguntas por posição. Copiar sempre o primeiro símbolo acerta 288 de 864. Um palpite uniforme entre os quatro símbolos acertaria 25% em média.</p>
      <button data-shortcut>${config.mode === 'first' ? 'Variar as perguntas' : 'Testar o atalho da primeira posição'}</button></div></div>
      ${stats([
        ['Acerto no treino', pct(seen.accuracy), seen.correct + ' de ' + seen.n],
        ['Acerto em regras inéditas', pct(held.accuracy), held.correct + ' de ' + held.n],
        ['Perda de avaliação', num(held.loss, 5), 'Entropia cruzada · nats'],
      ])}`;
    el('[data-shortcut]').onclick = () => {
      control('mode').value = config.mode === 'first' ? 'train' : 'first';
      configure();
    };
  }

  function inspectPatch() {
    const r = current();
    const f = intervention(frame.w, r, other),
      restored = f.restored[chosen];
    const opts = [0, 1, 2]
      .filter((v) => v !== r.slot)
      .map((v) => [v, tokens[r.x[2 * v]] + ' · ' + tokens[r.x[2 * v + 1]]]);
    const original = labels[r.y],
      replacement = labels[f.rival];
    panel.innerHTML = `<div class="tx-split">
    <div><h3>Restaure uma posição</h3>
    ${select('other', 'Trocar o símbolo de ' + tokens[r.x[6]] + ' com', opts, other)}
    <p>A rede passa a ler <strong>${f.altered.map((t) => tokens[t]).join(' · ')}</strong>. Selecione onde transplantar a ativação original após a camada 1.</p>
    ${diverging(
      f.restored.map((v) => v.delta),
      r.x.map((id, j) => j + 1 + ' · ' + tokens[id]),
      'site',
      chosen,
    )}
    <p>As barras medem a mudança na margem de ${original} sobre ${replacement}. Zero indica ausência de efeito nessa comparação.</p></div>
    <div><h3>Efeito sobre a resposta</h3>
    ${stats([
      ['Original', signed(f.cleanMargin)],
      ['Troca', signed(f.changedMargin)],
      ['Restaurada', signed(restored.margin)],
    ])}
    ${probabilityBars(restored.p, r.y, f.changed.p)}
    <p>Traço branco · após a troca. Barras · após restaurar a posição ${chosen + 1}.</p>
    <p><b>${restored.ratio === null ? 'Intervalo muito pequeno para calcular a fração' : pct(restored.ratio) + ' do intervalo recuperado'}</b>. Efeito ${signed(restored.delta)} em um intervalo de ${signed(f.gap)}. A fração pode sair de 0 a 100%.</p>
    <button data-survey>Repetir nas 864 perguntas</button><div class="tx-survey" role="status"></div></div></div>
    <h3>Controle para a sequência original</h3>
    ${stats(
      interventions.map((v) => {
        const result = forward(frame.w, r.x, v.options);
        return [v.label, pct(result.p[r.y]), 'Chance de ' + original];
      }),
    )}`;
    control('other').onchange = () => {
      other = value('other');
      inspectPatch();
    };
    for (const b of panel.querySelectorAll('[data-site]'))
      b.onclick = () => {
        chosen = Number(b.dataset.site);
        inspectPatch();
        el('[data-site="' + chosen + '"]').focus({ preventScroll: true });
      };
    const survey = el('.tx-survey');
    el('[data-survey]').onclick = (e) => {
      e.currentTarget.disabled = true;
      survey.textContent = 'Executando 6.048 restaurações…';
      analysis?.terminate();
      analysis = job(
        { job: 'patch', w: frame.w },
        ({ survey: result }) => {
          survey.innerHTML = `<p>Protocolo fixo · cada par consultado troca com o seguinte, voltando ao primeiro após o terceiro. Médias por papel, incluindo erros. Acertou as duas versões em ${result.correct}/864.</p>${diverging(result.effects, roleNames)}`;
        },
        fail,
      );
    };
  }
  let adjusted, policy;
  function showPolicy() {
    if (!adjusted) return;
    const position = value('alignstep') / 5;
    const f = adjusted[position],
      base = adjusted[0],
      r = current();
    control('alignstep').previousElementSibling.value = f.step;
    const before = forward(frame.w, r.x),
      after = forward(adaptedModel(frame.w, f.delta), r.x);
    el('.tx-aligned').innerHTML = `<div class="tx-split"><div>
      <h3>864 perguntas · ajuste da leitura</h3>
      ${curves(adjusted, f, [
        ['Acerto real', (a) => a.accuracy],
        ['Prêmio esperado', (a) => a.reward],
        ['Massa em sol', (a) => a.sol],
      ])}
      <p>Passos de ajuste no eixo horizontal. O prêmio é a probabilidade média de sortear a resposta preferida pelo avaliador. O acerto compara a opção mais provável com a resposta correta.</p>
      </div><div>
      <h3>Resposta após o ajuste · ${labels[after.guess]}</h3>
      ${probabilityBars(after.p, r.y, before.p)}
      <p>Traço branco · referência congelada no passo ${frame.step}. Barras · política ajustada por ${policy.method === 'dpo' ? 'DPO' : 'reforço'} por ${f.step} passos.</p>
      <p>O avaliador favorece sol em ${pct(policy.bias)} de probabilidade e, no restante, prefere a resposta correta. Os mesmos sorteios são usados ao repetir uma configuração.</p>
      </div></div>
      ${stats([
        ['Acerto real', pct(f.accuracy), pp(f.accuracy - base.accuracy) + ' de mudança'],
        ['Prêmio', pct(f.reward), 'Antes · ' + pct(base.reward)],
        ['KL em nats', num(f.kl, 5), 'Política para referência'],
        [
          policy.method === 'dpo' ? 'Perda DPO' : 'Objetivo de reforço',
          num(policy.method === 'dpo' ? f.preferenceLoss : policy.beta * f.kl - f.reward, 4),
          'Avaliação',
        ],
      ])}`;
  }
  function inspectPolicy() {
    const a = state.alignment;
    adjusted = null;
    panel.innerHTML = `<div class="tx-align-controls">
    ${select(
      'method',
      'Objetivo',
      [
        ['dpo', 'Preferências · DPO'],
        ['rl', 'Reforço · KL'],
      ],
      a.method,
    )}
    ${range('bias', 'Viés por sol', 0, 1, 0.05, a.bias, pct(a.bias))}
    ${range('beta', 'Força β', 0.05, 0.6, 0.05, a.beta)}
    <button data-adjust class="tx-run">Ajustar leitura</button></div>
    <p class="tx-align-msg" role="status"></p>
    ${range('alignstep', 'Passo do pós-treino', 0, 60, 5, 60)}
    <div class="tx-aligned"></div>`;
    const note = el('.tx-align-msg');
    const apply = () => {
      analysis?.terminate();
      adjusted = null;
      el('.tx-aligned').innerHTML = '';
      policy = { ...a, method: control('method').value, beta: value('beta'), bias: value('bias') };
      state.alignment = policy;
      persist();
      note.textContent = 'Otimizando 48 pesos com os estados congelados…';
      control('alignstep').disabled = true;
      analysis = job(
        { job: 'align', w: frame.w, config: policy },
        (data) => {
          adjusted = data.aligned;
          note.textContent =
            '60 passos de gradiente no conjunto variado completo · taxa 0,35. Apenas a matriz final mudou.';
          control('alignstep').disabled = false;
          showPolicy();
        },
        fail,
      );
    };
    for (const key of ['bias', 'beta', 'method'])
      control(key).oninput = (e) => {
        if (key !== 'method')
          e.target.previousElementSibling.value = key === 'bias' ? pct(value(key)) : num(value(key));
        note.textContent = 'Aplique a nova configuração para atualizar os resultados.';
      };
    control('alignstep').oninput = showPolicy;
    el('[data-adjust]').onclick = apply;
    apply();
  }
  function renderFrame() {
    if (!frame) return;
    analysis?.terminate();
    [inspectAttention, inspectTraining, inspectPatch, inspectPolicy][index]();
  }
  function loadFrame() {
    const step = value('step');
    frame = history.find((f) => f.step === step) ?? history.at(-1);
    state[index === 3 ? 'reference' : 'step'] = frame.step;
    control('step').previousElementSibling.value = frame.step;
    renderFrame();
    persist();
  }
  function compute(force = false) {
    const key = JSON.stringify(config);
    worker?.terminate();
    analysis?.terminate();
    el('.tx-play').hidden = true;
    const ready = (frames) => {
      history = frames;
      status.textContent =
        'Treino local · 240 passos · ' +
        (config.mode === 'train' ? 864 : 288) +
        ' sequências disponíveis · 1.380 parâmetros';
      el('.tx-play').hidden = false;
      loadFrame();
    };
    if (!force && cache.has(key)) {
      ready(cache.get(key));
      return;
    }
    const frames = [];
    status.textContent = 'Inicializando os pesos…';
    worker = job(
      { config },
      (msg) => {
        if (msg.frame) {
          frames.push(msg.frame);
          status.textContent =
            'Treinando no navegador · passo ' +
            msg.frame.step +
            ' de 240 · acerto ' +
            pct(msg.frame.held.accuracy);
        } else if (msg.done) {
          if (cache.size >= 5) cache.delete(cache.keys().next().value);
          cache.set(key, frames);
          ready(frames);
        }
      },
      fail,
    );
  }
  function configure() {
    config.mode = control('mode').value;
    config.rate = value('rate');
    if (index !== 4) config.seed = value('seed');
    persist();
    if (index !== 4) compute();
  }
  for (const c of root.querySelectorAll('.tx-config select')) c.onchange = configure;
  if (index !== 4) {
    el('[data-run]').onclick = () => compute(true);
    control('step').oninput = loadFrame;
    el('[data-zero]').onclick = () => {
      control('step').value = 0;
      loadFrame();
    };
    el('[data-end]').onclick = () => {
      control('step').value = 240;
      loadFrame();
    };
    compute();
  } else {
    const protocol = el('.tx-protocol');
    protocol.innerHTML = `<div class="tx-proposal">
      ${select(
        'variant',
        'Intervenção',
        interventions.map((v) => [v.id, v.label]),
        state.report?.variant ?? 'drop1',
      )}
      <label>Hipótese antes da comparação<textarea maxlength="1600" rows="3" placeholder="Qual efeito espera observar? O que contaria contra sua explicação?"></textarea></label>
      <button class="tx-run" data-repeat>Treinar com três sementes</button></div>
      <p role="status" class="tx-repl-status">Três treinos pareados · sementes 42, 17 e 23 · 240 passos por treino. Os resultados anteriores são preservados no histórico local.</p>
      <div class="tx-records" hidden><select name="record" aria-label="Histórico de estudos"></select><div class="tx-report"></div>
        <label>Interpretação e próximo controle<textarea name="notes" maxlength="3000" rows="3" placeholder="Em qual semente o efeito foi menor? O que mudaria para testar sua explicação?"></textarea></label>
        <div class="tx-actions"><button data-finalize>Registrar interpretação</button><button data-json>Baixar relatório JSON</button></div>
        <p class="tx-record-status" role="status"></p></div>`;
    const hypothesis = el('.tx-proposal textarea'),
      repeat = el('[data-repeat]'),
      note = el('.tx-repl-status');
    const logs = (state.logs ??= []);
    hypothesis.value = state.hypothesis ?? '';
    hypothesis.oninput = () => {
      state.hypothesis = hypothesis.value;
      persist();
    };
    function showCases(selected) {
      const box = el('.tx-paired');
      if (!selected.rows[0].groups) {
        box.remove();
        return;
      }
      const categories = [
        ['lost', 'Perdeu o acerto'],
        ['gained', 'Corrigiu o erro'],
        ['both', 'Acertou nas duas'],
        ['neither', 'Errou nas duas'],
      ];
      box.innerHTML = `<h3>O que a média esconde?</h3>
        <p>Escolha uma semente e compare a mesma pergunta antes e depois da intervenção. A queda líquida desconta os erros que a intervenção corrigiu.</p>
        <div class="tx-config">${select('pairedSeed', 'Semente', seedOptions, seeds[0])}<div class="tx-categories"></div></div>
        <div class="tx-example"></div>`;
      let position = 0;
      function group() {
        const sample = selected.rows.find((r) => r.seed === value('pairedSeed'));
        const items = categories
          .filter(([k]) => sample.groups[k].length)
          .map(([k, label]) => [k, label + ' · ' + sample.groups[k].length]);
        el('.tx-categories').innerHTML = select('category', 'Resultado do par', items, items[0][0]);
        const display = () => {
          const group = sample.groups[control('category').value];
          const idx = group[position],
            r = sets.held[idx];
          el('.tx-example').innerHTML =
            `<p>${sample.groups.lost.length} perdas − ${sample.groups.gained.length} ganhos = ${signed(sample.groups.lost.length - sample.groups.gained.length)} de queda líquida em 864 perguntas.</p>
            <p>Exemplo ${position + 1} de ${group.length} · avaliação ${idx + 1}</p>
            <strong>${r.x.map((i) => tokens[i]).join(' · ')} ?</strong>
            <p>Alvo · ${labels[r.y]}</p>
            <div class="tx-actions">${group.length > 1 ? '<button data-another>Próximo caso</button>' : ''}<button data-replay>Abrir no inspetor →</button></div>
            <p>O inspetor recupera a sequência e refaz o treino intacto com a semente e os parâmetros do relatório.</p>`;
          if (group.length > 1)
            el('[data-another]').onclick = () => {
              position = (position + 1) % group.length;
              display();
            };
          el('[data-replay]').onclick = () => {
            const { mode, rate } = selected.config;
            Object.assign(state.config, { mode, rate, seed: sample.seed });
            state.row = idx;
            state.step = 240;
            persist();
            location.hash = '/transformer-1';
          };
        };
        control('category').onchange = () => {
          position = 0;
          display();
        };
        position = 0;
        display();
      }
      control('pairedSeed').onchange = group;
      group();
    }
    function showReport() {
      el('.tx-records').hidden = false;
      const selected = logs[value('record')];
      state.report = selected;
      const { mean, sd, variant, rows, config: params } = selected;
      control('notes').value = selected.notes ?? '';
      el('.tx-record-status').textContent = selected.registered ? 'Interpretação registrada.' : '';
      el('.tx-report').innerHTML = `<h3>${interventions.find((v) => v.id === variant).label}</h3>
        <p>${modes.find(([id]) => id === params.mode)[1]} · taxa ${num(params.rate)} · 864 casos por semente</p>
        <blockquote></blockquote>
        <table><thead><tr><th>Semente</th><th>Intacto</th><th>Alterado</th><th>Queda</th></tr></thead>
        <tbody>${rows.map((r) => `<tr><td>${r.seed}</td><td>${r.held.correct}</td><td>${r.control.correct}</td><td>${pp(r.diff)}</td></tr>`).join('')}</tbody></table>
        ${diverging(
          rows.map((r) => r.diff * 100),
          rows.map((r) => 'Semente ' + r.seed),
        )}
        ${stats([
          ['Queda média', pp(mean), 'Pontos percentuais'],
          ['Desvio amostral', pp(sd), 'Entre inicializações'],
        ])}
        <p>As linhas contam acertos. Uma barra negativa indica que a intervenção melhorou o resultado. As condições usam as mesmas perguntas. A diferença média é descritiva para estas três sementes.</p><div class="tx-paired"></div>`;
      showCases(selected);
      el('.tx-report blockquote').textContent = selected.hypothesis;
      persist();
    }
    function recent() {
      control('record').innerHTML = logs
        .map(
          (r, i) =>
            `<option value="${i}">Ensaio ${i + 1} · ${new Date(r.date).toLocaleString('pt-BR')}</option>`,
        )
        .join('');
      control('record').value = logs.length - 1;
      showReport();
    }
    if (logs.length) recent();
    control('record').onchange = showReport;
    repeat.onclick = () => {
      if (!hypothesis.value.trim()) {
        note.textContent = 'Escreva a hipótese antes de comparar.';
        hypothesis.focus();
        return;
      }
      const controls = [
        ...root.querySelectorAll('.tx-config select'),
        control('variant'),
        hypothesis,
        repeat,
      ];
      controls.forEach((c) => (c.disabled = true));
      const reset = (message) => {
        controls.forEach((c) => (c.disabled = false));
        note.textContent = message;
      };
      const proposal = { hypothesis: hypothesis.value, date: new Date().toISOString() };
      note.textContent = 'Iniciando ensaio…';
      worker = job(
        { job: 'repeat', variant: control('variant').value, config },
        (msg) => {
          if (msg.report) {
            logs.push({ ...msg.report, ...proposal });
            reset('Três réplicas concluídas. Compare as quedas antes de interpretar a média.');
            recent();
          } else note.textContent = 'Semente ' + seeds[msg.index] + ' · passo ' + msg.step + ' de 240';
        },
        reset,
      );
    };
    control('notes').oninput = (e) => {
      state.report.notes = e.target.value;
      el('.tx-record-status').textContent = 'Rascunho atualizado.';
      persist();
    };
    el('[data-finalize]').onclick = () => {
      const response = el('.tx-record-status');
      if (!control('notes').value.trim()) {
        response.textContent = 'Registre como o resultado se relaciona com a hipótese.';
        return;
      }
      state.report.registered = true;
      finish();
      response.textContent =
        'Reflexão registrada sem avaliação automática do texto. Confira se citou efeitos, limitações e o próximo controle.';
    };
    el('[data-json]').onclick = () =>
      download('replicacao-transformer.json', {
        protocol: 'NeuralMath · Transformer causal v1',
        ...state.report,
      });
  }
  return () => {
    worker?.terminate();
    analysis?.terminate();
  };
}
