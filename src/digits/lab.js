import { classes, vector, project, rebuild, imageAt, energy, measure, nearest, bernoulli } from './models.js';
import { fixed, forward, pixelStep } from './network.js';
import { cloud, tile, colors, decimal, percent, scoresChart, confusion, historyChart } from './graphics.js';
import { research, download } from './research.js';
import { digitNotebook } from './notebook.js';

let coordinates;
const slider = (key, label, min, max, value, step = 1) =>
  `<label class="digit-range">${label}<output>${decimal(value)}</output><input aria-label="${label}" name="${key}" type="range" min="${min}" max="${max}" step="${step}" value="${value}"></label>`;
const toolbar = (key, label) => `<button data-action="${key}">${label}</button>`;
const stats = (...entries) =>
  `<div class="digit-stats">${entries.map(([label, v]) => `<div>${label}<b>${v}</b></div>`).join('')}</div>`;

function body(i) {
  if (i === 0)
    return `<div class="space-digits"><div class="digit-label">PCA · 1.197 EXEMPLOS DE TREINO</div>
    <canvas tabindex="0" aria-label="Nuvem das três primeiras componentes. Arraste ou use as setas para girar."></canvas>
    <div class="filter-class">${[-1, ...classes].map((c) => `<button data-group="${c}" style="--swatch:${colors[c] ?? '#fff'}" aria-pressed="${c === -1}">${c === -1 ? 'Todos' : c}</button>`).join('')}</div>
    <p class="digit-location"></p><p>Arraste para girar · toque em um ponto para ler o dígito</p></div>`;
  if (i === 1)
    return `<div class="digit-label">VOTO LOCAL · K-NN</div><div class="model-output"></div>
    ${slider('dims', 'Dimensões da busca', 1, 64, 12)}
    ${slider('k', 'Vizinhos', 1, 15, 5, 2)}`;
  if (i === 2)
    return `<div class="digit-label">BAYES · PIXEL A PIXEL</div><div class="model-output"></div>
    ${slider('threshold', 'Limiar de presença', 1, 16, 6)}
    ${slider('alpha', 'Suavização α', 0.25, 5, 1, 0.25)}`;
  return `<div class="digit-label">REDE DENSA · 64 → <span data-width>16</span> → 10</div>
    <div class="model-output"></div>
    <div class="train-options">${slider('width', 'Unidades', 4, 32, 16, 4)}${slider('rate', 'Taxa', 0.05, 0.35, 0.15, 0.05)}</div>
    <div class="flex-buttons">${toolbar('train', 'Treinar 12 épocas')}${toolbar('download', 'Caderno PyTorch ↓')}</div>
    <div role="status" class="train-status"></div>`;
}

export function mount(root, i, data, progress, save, finish) {
  if (i === 4) return research(root, data, progress, save, finish);
  const scene = (progress.digitScene ??= { index: 8, drawn: null });
  const input = () => scene.drawn ?? imageAt(data, scene.index);
  const el = (s) => root.querySelector(s);
  const value = (key) => el('[name=' + key + ']').valueAsNumber;
  const action = (name) => el('[data-action=' + name + ']');
  const n = data.sizes[0];
  if (i <= 1) coordinates ??= vector(n, (j) => project(data, imageAt(data, j)));
  root.innerHTML = `<div class="digit-desk">
    <div class="draw-tools"><div class="digit-label" data-origin></div>
      <div class="digit-pad" role="application" tabindex="0" aria-label="Desenho em oito por oito pixels. Use as setas e espaço para pintar ou apagar."></div>
      <div class="draw-buttons">${toolbar('clear', 'Limpar')}${toolbar('ink', 'Borracha')}${toolbar('restore', 'Desfazer traços')}</div>
      <p>Desenhe sobre os pixels ou comece com a grade vazia.</p>
      <div class="pick-row"><button aria-label="Amostra anterior" data-back>‹</button>
        <select aria-label="Selecionar algarismo">${classes.map((c) => `<option value="${c}">Dígito ${c}</option>`).join('')}</select>
        <button aria-label="Próxima amostra" data-more>›</button>
      </div>
    </div><div class="digit-monitor">${body(i)}</div></div>
    ${
      i === 0
        ? `<div class="digit-rebuild">${slider('keep', 'Eixos na reconstrução', 1, 64, 8)}<div class="restore-view"></div></div>`
        : `<div class="digit-detail"></div><div class="validation-view"></div>`
    }`;
  let map,
    worker,
    drawing = false,
    erase = false,
    cell = 27,
    pixel = 26,
    unit = 0;
  let classifier,
    prediction,
    report,
    frame,
    frames = [],
    active = 0;
  const pad = el('.digit-pad');
  const pick = el('select');
  const select = (index) => {
    scene.index = index;
    scene.drawn = null;
    show();
    save();
  };
  if (i === 0) {
    map = cloud(el('canvas'), coordinates, data.labels, select);
    for (const btn of root.querySelectorAll('[data-group]'))
      btn.onclick = () => {
        const c = Number(btn.dataset.group);
        for (const other of root.querySelectorAll('[data-group]'))
          other.setAttribute('aria-pressed', String(btn === other));
        map.filter(c);
        if (c >= 0) select(data.labels.indexOf(c));
      };
  }
  function reconstruct(x) {
    const k = value('keep'),
      z = project(data, x),
      out = rebuild(data, z, k);
    map.select(z);
    el('.digit-location').textContent =
      'Anel branco · coordenadas ' +
      z
        .slice(0, 3)
        .map((v) => decimal(v, 2))
        .join(' / ');
    const mse = energy(x.map((v, j) => v - out[j])) / 64;
    el('.restore-view').innerHTML = `<div class="digit-mini">${tile(out)}<span>Reconstrução</span></div>
      <div class="digit-mini">${tile(
        x.map((v, j) => (Math.abs(v - out[j]) < 1e-9 ? 0 : v - out[j])),
        true,
      )}<span>Resíduo ±</span></div>
      <div>${stats(['Variância retida', percent(data.ratios.slice(0, k).reduce((a, b) => a + b, 0))], ['EQM por pixel', decimal(mse, 5)])}
      <p>O mapa 3D usa sempre três eixos. Aqui, o erro é do desenho escolhido e a variância é do treino. O resíduo mostra tinta em falta (verde) ou em excesso (laranja). As cores são reescaladas pelo maior resíduo do desenho. A conta usa os valores completos.</p></div>`;
  }
  function sensitivity() {
    const x = input(),
      target = value('target');
    const { before, gradient, changed, after, predicted, result } = pixelStep(
      frame.model,
      x,
      target,
      value('amount'),
    );
    el('.sensitivity-result').innerHTML = `<div class="pixel-inspect">
      <div class="digit-mini">${tile(gradient, true)}<span>Gradiente ±</span></div>
      <div class="digit-mini">${tile(changed)}<span>Leitura · ${result.prediction}</span></div>
      <div>${stats(['Perda inicial', decimal(before)], ['Aproximação linear', decimal(predicted)], ['Perda medida', decimal(after)])}
      <p>Probabilidade de ${target} após o passo · ${percent(result.scores[target])}. A rede permanece fixa. Verde indica onde aumentar a tinta eleva a perda local. Laranja indica onde esse aumento a reduz.</p></div></div>`;
  }
  function diagnosis(x) {
    const scores = prediction.scores,
      c = prediction.prediction;
    el('.model-output').innerHTML =
      stats(['Leitura', c], [i === 1 ? 'Votos' : 'Probabilidade', percent(scores[c])]) +
      scoresChart(prediction) +
      '<p>Distribuição (%) · os números das barras são arredondados.</p>';
    const detail = el('.digit-detail');
    if (i === 1) {
      detail.innerHTML = `<h3>Quem votou?</h3><p>${!scene.drawn && scene.index < n ? 'Esta consulta pertence ao treino e encontra a si mesma a distância zero. Abra um erro da validação para consultar um exemplo novo. ' : ''}Os vizinhos aparecem em ordem de distância. O número maior é o rótulo. Abaixo dele está a distância até a consulta.</p>
        <div class="neighbors">${prediction.neighbors.map(({ label, distance, index }) => `<div>${tile(imageAt(data, index))}<b>${label}</b><span>${decimal(distance, 2)}</span></div>`).join('')}</div>`;
    } else if (i === 2) {
      const { rival, evidence, binary, probabilities, priorOdds, logits } = prediction;
      const top = evidence.reduce((j, v, k) => (Math.abs(v) > Math.abs(evidence[j]) ? k : j), 0);
      detail.innerHTML = `<h3>Disputa entre ${c} e ${rival}</h3>
        <div class="pixel-inspect"><div class="digit-mini">${tile(binary.map(Number), false, pixel)}<span>Entrada binária</span></div>
        <div class="digit-mini evidence">${tile(evidence, true, pixel)}<span>Verde · ${c} / Laranja · ${rival}</span></div>
        <div><b>Pixel ${pixel + 1} · ${binary[pixel] ? 'aceso' : 'apagado'}</b><p>Chance de acender em ${c} e ${rival}, respectivamente, ${percent(probabilities[c][pixel])} e ${percent(probabilities[rival][pixel])}. Contribuição observada de ${decimal(evidence[pixel])}.</p>
        <p>Somando os 64 termos ao log da razão anterior (${decimal(priorOdds)}), chegamos a ${decimal(logits[c] - logits[rival])}.</p>${toolbar('peak', 'Ver o pixel mais influente')}</div></div>`;
      el('.evidence').onclick = (e) => {
        if (e.target.hasAttribute('data-cell')) {
          pixel = Number(e.target.dataset.cell);
          diagnosis(x);
        }
      };
      action('peak').onclick = () => {
        pixel = top;
        diagnosis(x);
      };
    } else {
      const model = frame.model,
        h = prediction.h,
        width = h.length;
      const contribution = model.V[c * width + unit] * h[unit];
      detail.innerHTML = `<div class="training-detail"><div><h3>Dentro da unidade ${unit + 1}</h3>
        <div class="pixel-inspect"><div class="digit-mini">${tile(model.W.slice(unit * 64, (unit + 1) * 64), true)}<span>Pesos ±</span></div>
        <div><p>Ativação ${decimal(h[unit])} × peso de saída ${decimal(model.V[c * width + unit])} ≈ ${decimal(contribution)} no escore do ${c}.</p>
        <p>Somadas as unidades e o viés ${decimal(model.c[c])}, o escore chega a ${decimal(prediction.z[c])}.</p></div></div>
        <div class="units">${h.map((v, j) => `<button title="Unidade ${j + 1} · ativação ${decimal(v)}" style="--level:${v / Math.max(0.0001, ...h)}" aria-pressed="${unit === j}" data-unit="${j}">${j + 1}</button>`).join('')}</div></div>
        <div><h3>Histórico · época ${active}</h3>${historyChart(
          frames.map((f) => f.history.at(-1)),
          active,
        )}${stats(['Perda', decimal(frame.history.at(-1).loss)], ['Acerto', percent(report.accuracy)])}</div></div>`;
      sensitivity();
      for (const b of detail.querySelectorAll('[data-unit]'))
        b.onclick = () => {
          unit = Number(b.dataset.unit);
          diagnosis(x);
        };
    }
  }
  function inspect() {
    const group = el('.validation-view');
    if (!report) {
      group.innerHTML = '';
      return;
    }
    group.innerHTML = `<div><h3>${report.correct} de 300 · ${percent(report.accuracy)}</h3>
      <p>Validação sem edições. Linhas são rótulos reais e colunas são previsões. Selecione uma célula para abrir as imagens daquele par. A diagonal verde reúne acertos.</p>
      <div class="inspect-cases"></div></div><div><div class="pred-axis">Previsão →</div>${confusion(report)}</div>`;
    const display = (a, b) => {
      const rows = report.results.filter((r) => r.label === a && r.guess === b);
      el('.inspect-cases').innerHTML =
        `<strong>Real ${a} · previsão ${b}</strong><div class="case-list">${rows.map((r) => `<button data-sample="${r.index}" aria-label="Abrir exemplo ${r.index + 1}">${tile(imageAt(data, r.index))}</button>`).join('')}</div>`;
      for (const btn of root.querySelectorAll('[data-sample]'))
        btn.onclick = () => {
          select(Number(btn.dataset.sample));
          pad.scrollIntoView({ block: 'center' });
        };
    };
    for (const btn of group.querySelectorAll('[data-pair]'))
      btn.onclick = () => display(...btn.dataset.pair.split(',').map(Number));
    const miss = report.results.find((r) => !r.correct) ?? report.results[0];
    display(miss.label, miss.guess);
  }
  function show() {
    pick.value = data.labels[scene.index];
    el('[data-origin]').textContent = scene.drawn
      ? 'DESENHO LIVRE'
      : (scene.index < n ? 'TREINO' : 'VALIDAÇÃO') +
        ' · REAL ' +
        data.labels[scene.index] +
        ' · Nº ' +
        (scene.index + 1);
    const x = input();
    pad.innerHTML = tile(x, false, document.activeElement === pad ? cell : -1);
    if (i === 0) {
      reconstruct(x);
      return;
    }
    if (!classifier) return;
    prediction = classifier(x);
    diagnosis(x);
  }
  function scrollSample(dir) {
    let j = scene.index;
    do {
      j = (j + dir + n) % n;
    } while (data.labels[j] !== Number(pick.value));
    select(j);
  }
  el('[data-back]').onclick = () => scrollSample(-1);
  el('[data-more]').onclick = () => scrollSample(1);
  pick.onchange = () => {
    const c = Number(pick.value);
    if (map && el('[data-group="-1"]').getAttribute('aria-pressed') === 'false')
      el('[data-group="' + c + '"]').click();
    else select(data.labels.indexOf(c));
  };
  function resetInk() {
    erase = false;
    action('ink').textContent = 'Borracha';
  }
  action('clear').onclick = () => {
    scene.drawn = vector(64);
    resetInk();
    show();
    save();
  };
  action('restore').onclick = () => {
    resetInk();
    select(scene.index);
  };
  action('ink').onclick = () => {
    erase = !erase;
    action('ink').textContent = erase ? 'Pincel' : 'Borracha';
  };
  function setCell(value) {
    scene.drawn ??= input().slice();
    scene.drawn[cell] = value;
    show();
  }
  function paint(e) {
    const rect = pad.querySelector('svg').getBoundingClientRect();
    const x = Math.floor(((e.clientX - rect.left) / rect.width) * 8);
    const y = Math.floor(((e.clientY - rect.top) / rect.height) * 8);
    if (x < 0 || x >= 8 || y < 0 || y >= 8) return;
    cell = y * 8 + x;
    setCell(erase ? 0 : 1);
  }
  pad.onpointerdown = (e) => {
    pad.setPointerCapture(e.pointerId);
    drawing = true;
    paint(e);
  };
  pad.onpointermove = (e) => {
    if (drawing) paint(e);
  };
  pad.onlostpointercapture = () => {
    drawing = false;
    save();
  };
  pad.onfocus = pad.onblur = show;
  pad.onkeydown = (e) => {
    const dir = { ArrowUp: -8, ArrowDown: 8, ArrowLeft: -1, ArrowRight: 1 }[e.key];
    if (dir) {
      cell = (cell + dir + 64) % 64;
      show();
    } else if (e.key === ' ') {
      setCell(input()[cell] > 0.5 ? 0 : 1);
      save();
    } else return;
    e.preventDefault();
  };
  function evaluate() {
    if (i === 1) {
      const k = value('k'),
        d = value('dims');
      classifier = (x) => nearest(data, coordinates, project(data, x), k, d);
    } else if (i === 2) classifier = bernoulli(data, value('threshold'), value('alpha'));
    if (i === 1 || i === 2) {
      report = measure(data, (x) => classifier(x).prediction);
      inspect();
    }
    show();
  }
  let scheduled;
  for (const range of root.querySelectorAll('.digit-range input'))
    range.oninput = () => {
      range.previousElementSibling.value = decimal(range.valueAsNumber);
      if (i === 3) {
        el('.train-status').textContent =
          'Novos parâmetros selecionados. Treine para atualizar o modelo e o caderno.';
        return;
      }
      cancelAnimationFrame(scheduled);
      scheduled = requestAnimationFrame(evaluate);
    };
  if (i === 3) {
    const params = () => ({ ...fixed, width: value('width'), rate: value('rate') });
    let last = params();
    const sensitivityPanel = document.createElement('div');
    sensitivityPanel.className = 'digit-detail';
    sensitivityPanel.innerHTML = `<h3>O que aconteceria se mudássemos a imagem?</h3>
      <p>Escolha uma leitura desejada. Faça um passo na direção que reduz a perda para esse alvo. Compare a estimativa do gradiente com a nova passagem pela rede. O desenho original fica intacto.</p>
      <div class="train-options">${slider('target', 'Classe-alvo', 0, 9, 8)}${slider('amount', 'Tamanho do passo', 0, 2, 0.1, 0.01)}</div><div class="sensitivity-result"></div>`;
    el('.validation-view').before(sensitivityPanel);
    for (const range of sensitivityPanel.querySelectorAll('input'))
      range.oninput = () => {
        range.previousElementSibling.value = decimal(range.valueAsNumber);
        if (frame) sensitivity();
      };
    const epoch = document.createElement('div');
    el('.digit-detail').before(epoch);
    epoch.className = 'epoch-controls';
    const load = (step) => {
      active = step;
      frame = frames[step];
      report = frame.validation;
      classifier = (x) => forward(frame.model, x);
      el('[data-width]').textContent = frame.model.b.length;
      epoch.innerHTML = slider('epoch', 'Rever época', 0, Math.max(1, frames.length - 1), step);
      const range = el('[name=epoch]');
      range.disabled = frames.length <= 1 || !!worker;
      range.oninput = () => {
        active = value('epoch');
        frame = frames[active];
        report = frame.validation;
        range.previousElementSibling.value = active;
        show();
        inspect();
      };
      show();
      inspect();
    };
    const status = el('.train-status');
    action('download').onclick = () =>
      download('digitos-pytorch.ipynb', digitNotebook(data, { ...last, epochs: active }, 0));
    function trainNow() {
      if (worker) worker.terminate();
      unit = 0;
      last = params();
      status.textContent = 'Treinando no navegador…';
      for (const range of root.querySelectorAll('.train-options input')) range.disabled = true;
      action('train').disabled = action('download').disabled = true;
      worker = new Worker(new URL('./train-worker.js', import.meta.url), { type: 'module' });
      function end(message) {
        worker.terminate();
        worker = null;
        for (const range of root.querySelectorAll('.train-options input')) range.disabled = false;
        action('train').disabled = action('download').disabled = false;
        if (frames.length) load(frames.length - 1);
        status.textContent = message;
      }
      worker.onmessage = ({ data: msg }) => {
        if (msg.frame) {
          if (msg.frame.history.length === 1) frames = [];
          frames.push(msg.frame);
          status.textContent = 'Treinando · época ' + (frames.length - 1) + ' de ' + last.epochs;
          if (frames.length === 1) load(0);
        } else end(msg.error ?? 'Treino concluído. Volte às primeiras épocas com o controle abaixo.');
      };
      worker.onerror = () => end('Falha no treino local. Tente novamente.');
      worker.postMessage({ samples: data, params: last });
    }
    action('train').onclick = trainNow;
    trainNow();
  } else evaluate();
  return () => {
    worker?.terminate();
    map?.dispose();
    cancelAnimationFrame(scheduled);
  };
}
