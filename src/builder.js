import source from '../python/builder.py?raw';
import { pythonRuntimeUrl } from './python-editor.js';

function examples(dataset) {
  if (dataset === 'draw') return [];
  return Array.from({ length: 48 }, (_, i) => {
    const y = i % 2,
      t = (2 * Math.PI * i) / 48;
    const r = (y ? 0.87 : 0.38) + 0.055 * Math.sin(7 * t);
    const a = i % 4 < 2 ? -1 : 1,
      b = y ? -a : a;
    const xy =
      dataset === 'rings'
        ? [r * Math.cos(t), r * Math.sin(t)]
        : dataset === 'line'
          ? [0.5 * (2 * y - 1) + 0.3 * Math.sin(i * 9), 0.9 * Math.cos(t)]
          : [a * (0.58 + 0.3 * Math.cos(3.7 * i)), b * (0.58 + 0.3 * Math.sin(2.3 * i))];
    return [...xy.map((v) => +v.toFixed(3)), y];
  });
}

export function predict(layers, point, activation) {
  const states = [point.slice(0, 2)];
  layers.forEach((layer, i) => {
    const inputs = states[i];
    states.push(
      layer.map((row) => {
        const z = inputs.reduce((s, v, j) => s + v * row[j], row.at(-1));
        if (i === layers.length - 1) return 1 / (1 + Math.exp(-z));
        return activation === 'relu' ? Math.max(0, z) : Math.tanh(z);
      }),
    );
  });
  return states;
}

export function buildSource(config) {
  // A JSON object with only arrays, strings and finite numbers is valid Python here.
  return source.replace(
    /    config = dict\([\s\S]*?\n    history =/,
    '    config = ' + JSON.stringify(config, null, 2).replaceAll('\n', '\n    ') + '\n    history =',
  );
}

const num = (n) => n.toFixed(3).replace('.', ',');
function diagram(widths, layers, states) {
  const position = (i, j) => [
    38 + (i * 414) / (widths.length - 1),
    132 + (j - (widths[i] - 1) / 2) * Math.min(53, 222 / widths[i]),
  ];
  const paths = [],
    nodes = [];
  widths.forEach((width, i) => {
    const x = position(i, 0)[0];
    nodes.push(
      `<text x="${x}" y="276">${!i ? 'Entrada' : i === widths.length - 1 ? 'Saída' : 'Oculta ' + i}</text>`,
    );
    for (let j = 0; j < width; j++) {
      const [x, y] = position(i, j);
      for (let k = 0; k < widths[i + 1]; k++) {
        const w = layers?.[i][k][j];
        paths.push(
          `<path d="M${x},${y} L${position(i + 1, k)}" stroke="${w == null ? '#939bc9' : w > 0 ? '#69e3d9' : '#ffad83'}" opacity="${w == null ? 0.29 : 0.6}" stroke-width="${w == null ? 1 : Math.min(4, 0.3 + Math.abs(w) * 0.85)}"/>`,
        );
      }
      const value = states?.[i][j];
      const color = value == null ? '#c5c1ff' : value >= 0 ? '#70fae1' : '#ffad83';
      nodes.push(`<g tabindex="0" role="button" data-node="${i},${j}" aria-label="Camada ${i}, unidade ${j + 1}${value != null ? ', valor ' + num(value) : ''}">
        <circle cx="${x}" cy="${y}" r="12" fill="#222749" stroke="${color}" stroke-width="2"/>
        <circle cx="${x}" cy="${y}" r="${value == null ? 4 : Math.min(10, Math.abs(value) * 9)}" fill="${color}"/></g>`);
    }
  });
  return `<svg viewBox="0 0 490 293" aria-label="Rede de ${widths.join(', ')} unidades">${paths.join('')}${nodes.join('')}</svg>`;
}

function paintMap(canvas, points, frame, activation, probe) {
  const c = canvas.getContext('2d'),
    n = 54,
    size = canvas.width;
  const xy = (v) => ((v + 1) * size) / 2;
  c.fillStyle = '#171d40';
  c.fillRect(0, 0, size, size);
  if (frame) {
    for (let i = 0; i < n; i++)
      for (let j = 0; j < n; j++) {
        const p = predict(frame.layers, [(2 * i + 1) / n - 1, 1 - (2 * j + 1) / n], activation).at(-1)[0];
        c.fillStyle = `rgb(${35 + p * 67},${124 - p * 67},${130 + p * 58})`;
        c.fillRect((i * size) / n, (j * size) / n, size / n + 1, size / n + 1);
      }
  }
  for (let i = 0; i <= 10; i++) {
    c.fillStyle = i === 5 ? '#ffffff60' : '#ffffff18';
    c.fillRect((i * size) / 10, 0, 1.5, size);
    c.fillRect(0, (i * size) / 10, size, 1.5);
  }
  points.forEach(([x, y, label]) => {
    c.beginPath();
    if (label) c.arc(xy(x), xy(-y), 9, 0, 2 * Math.PI);
    else c.rect(xy(x) - 8, xy(-y) - 8, 16, 16);
    c.fillStyle = label ? '#c0aaff' : '#57f5d5';
    c.fill();
    c.strokeStyle = '#0b1133';
    c.lineWidth = 3;
    c.stroke();
  });
  c.strokeStyle = 'white';
  c.lineWidth = 4;
  c.beginPath();
  c.arc(xy(probe[0]), xy(-probe[1]), 14, 0, Math.PI * 2);
  c.stroke();
}

export function builderMarkup(icon) {
  return `<div class="hero"><div class="eyebrow">OFICINA EM PYTHON</div><h1>Construtor de redes</h1>
    <p>Imagine que você precisa separar dois tipos de sementes pelo tamanho e pela cor. Marque exemplos de cada grupo e ensine a rede a classificar uma nova semente.</p></div>
    <section class="builder lab-card">
      <div class="builder-fields">
        <label>Exemplos<select name="dataset"><option value="xor">Quadrantes · XOR</option><option value="line">Dois lados</option><option value="rings">Anéis</option><option value="draw">Desenho livre</option></select></label>
        <label>Ativação<select name="activation"><option value="tanh">tanh</option><option value="relu">ReLU</option></select></label>
        <label>Taxa<select name="rate">${[0.01, 0.05, 0.2, 0.5].map((r) => `<option value="${r}" ${r === 0.2 ? 'selected' : ''}>${String(r).replace('.', ',')}</option>`).join('')}</select></label>
        <label>Épocas<select name="epochs"><option>20</option><option selected>80</option><option>160</option></select></label>
      </div>
      <div class="flex-buttons" data-layers></div>
      <div class="studio"><div class="point-editor">
        <canvas width="540" height="540" tabindex="0" aria-label="Plano de exemplos de menos um a um. Mova com as setas e use Enter para aplicar."></canvas>
        <div class="flex-buttons">${['Inspecionar', '■ 0', '● 1', 'Desfazer'].map((t, i) => `<button class="secondary-button" data-tool="${i}">${t}</button>`).join('')}</div>
      </div><div class="network"><div class="nodes"></div><div class="node-readout"></div></div></div>
      <p class="studio-info">Escolha o quadrado verde ou o círculo lilás para adicionar exemplos no plano. Com “Inspecionar”, clique para consultar a rede. Use as setas e Enter no teclado.</p>
      <div class="flex-buttons run-row"><button class="primary-button" data-train>${icon('play', 15)} Treinar em Python</button>
        <button class="secondary-button" data-cancel hidden>Interromper</button>
        <button class="secondary-button" data-script>Baixar .py</button>
        <button class="secondary-button" data-model disabled>Baixar pesos</button>
        <span class="builder-meta"></span></div>
      <p role="status"></p>
      <div class="training-history" hidden>
        <label>Voltar no treino<input type="range" aria-label="Etapa de treino" min="0" value="0"></label><div class="scores"></div>
        <p>As medidas usam os próprios exemplos de treino. Para medir generalização, separe casos antes de treinar, como no <a href="#/projeto">projeto de pesquisa</a>.</p>
      </div>
    </section>
    <article class="learning-card field-guide maker-guide">
      <h2>Três experiências com a sua rede</h2>
      <h3>1. O que uma reta consegue separar?</h3><p>Use “Dois lados”, remova todas as camadas ocultas e treine. Depois mantenha a arquitetura e passe para XOR. Observe a fronteira entre as cores.</p>
      <details><summary>Ver explicação</summary><p>Sem camada oculta, a probabilidade é 0,5 onde a soma ponderada mais o viés é zero. Isso define uma reta, salvo casos degenerados. Em XOR os quadrantes iguais estão em diagonais opostas. Uma reta não consegue separar ambos os pares.</p></details>
      <h3>2. Onde nasce a curva?</h3><p>Adicione uma camada de seis unidades com tanh e treine em XOR. Deslize de volta à época zero. Inspecione a mesma posição e selecione um neurônio para ler seu sinal.</p>
      <details><summary>Ver explicação</summary><p>Para entradas 1 e −1, pesos 2 e 1 e viés −1, a soma é 2 − 1 − 1 = 0. A tanh devolve 0. Mudar um peso para 3 leva a soma a 1 e a saída a aproximadamente 0,762. Combinar várias transições assim permite construir uma fronteira curva.</p></details>
      <h3>3. Crie um problema novo</h3><p>Em “Desenho livre”, crie uma ilha de círculos rodeada por quadrados. Reserve mentalmente alguns pontos para testar depois. Compare uma e duas camadas mantendo os exemplos e a taxa. Baixe cada programa para reproduzir a configuração.</p>
      <details><summary>Como avaliar a hipótese</summary><p>Antes de treinar, anote onde espera encontrar erros. Use “Inspecionar” para consultar as posições reservadas sem ensiná-las à rede. Uma camada extra também altera o número de parâmetros. Para isolar a profundidade, tente aproximar os totais e repita com outras sementes no Python.</p></details>
      <a class="primary-button" href="#/projeto">Fazer um experimento controlado ${icon('arrow', 16)}</a>
    </article>`;
}
export function bindBuilder(root) {
  const $ = (s) => root.querySelector(s),
    field = (k) => $('[name="' + k + '"]');
  let points = examples('xor'),
    hidden = [6],
    tool = 0,
    probe = [0, 0],
    selected,
    history = [],
    worker,
    timeout;
  const canvas = $('canvas'),
    step = $('.training-history input'),
    status = $('[role=status]');
  const config = () => ({
    points,
    hidden,
    activation: field('activation').value,
    rate: +field('rate').value,
    epochs: +field('epochs').value,
  });
  const frame = () => history[step.valueAsNumber];
  function render() {
    const f = frame(),
      activation = config().activation,
      widths = [2, ...hidden, 1];
    paintMap(canvas, points, f, activation, probe);
    const states = f ? predict(f.layers, probe, activation) : null;
    $('.nodes').innerHTML = diagram(widths, f?.layers, states);
    const total = widths.slice(1).reduce((n, v, i) => n + v * (widths[i] + 1), 0);
    $('.builder-meta').textContent = points.length + ' exemplos · ' + total + ' parâmetros';
    const readout = $('.node-readout');
    const [i, j] = selected ?? [widths.length - 1, 0];
    readout.textContent = f
      ? 'P(classe 1) = ' + num(states.at(-1)[0]) + ' em (' + probe.map(num).join(' • ') + ')'
      : 'Duas entradas → ' + hidden.length + ' camada(s) oculta(s) → uma probabilidade';
    if (f) {
      const node = document.createElement('p');
      node.textContent =
        i === 0
          ? 'Entrada ' + (j + 1) + ' = ' + num(states[i][j])
          : 'Camada ' +
            i +
            ', unidade ' +
            (j + 1) +
            ' = ' +
            num(states[i][j]) +
            ' · viés ' +
            num(f.layers[i - 1][j].at(-1));
      readout.append(node);
      $('.scores').textContent =
        'Época ' +
        f.epoch +
        ' · perda ' +
        num(f.loss) +
        ' · acertos ' +
        (100 * f.accuracy).toFixed(1).replace('.', ',') +
        '%';
    }
  }
  function terminate() {
    clearTimeout(timeout);
    worker?.terminate();
    worker = null;
    $('[data-cancel]').hidden = true;
    $('[data-train]').disabled = false;
  }
  function reset() {
    terminate();
    history = [];
    selected = null;
    status.textContent = '';
    $('.training-history').hidden = true;
    $('[data-model]').disabled = true;
    $('[data-layers]').innerHTML =
      hidden
        .map(
          (width, i) =>
            `<label>Oculta ${i + 1}<select aria-label="Neurônios na camada ${i + 1}" data-width="${i}">${Array.from({ length: 8 }, (_, j) => `<option value="${j + 1}" ${j + 1 === width ? 'selected' : ''}>${j + 1} un.</option>`).join('')}</select></label>`,
        )
        .join('') +
      `<button class="secondary-button" data-add ${hidden.length === 3 ? 'disabled' : ''}>+ Camada</button>
       <button class="secondary-button" data-remove ${!hidden.length ? 'disabled' : ''}>− Camada</button>`;
    $('[data-add]').onclick = () => {
      hidden.push(6);
      reset();
    };
    $('[data-remove]').onclick = () => {
      hidden.pop();
      reset();
    };
    root.querySelectorAll('[data-width]').forEach(
      (el) =>
        (el.onchange = () => {
          hidden[el.dataset.width] = +el.value;
          reset();
        }),
    );
    $('[data-tool="3"]').disabled = !points.length;
    render();
  }
  root.querySelectorAll('[name]').forEach(
    (el) =>
      (el.onchange = () => {
        if (el.name === 'dataset') points = examples(el.value);
        reset();
      }),
  );
  function pick(i) {
    if (i === 3) {
      points.pop();
      reset();
      return;
    }
    tool = i;
    root.querySelectorAll('[data-tool]').forEach((b) => b.setAttribute('aria-pressed', +b.dataset.tool === i));
  }
  root.querySelectorAll('[data-tool]').forEach((b) => (b.onclick = () => pick(+b.dataset.tool)));
  function apply() {
    if (tool === 0) {
      render();
      return;
    }
    if (points.length >= 120) {
      status.textContent = 'Limite de 120 pontos. Use Desfazer para retirar o último.';
      return;
    }
    points.push([...probe, tool - 1]);
    reset();
  }
  canvas.onclick = (e) => {
    const r = canvas.getBoundingClientRect();
    probe = [(2 * (e.clientX - r.left)) / r.width - 1, 1 - (2 * (e.clientY - r.top)) / r.height].map(
      (x) => +x.toFixed(3),
    );
    apply();
  };
  canvas.onkeydown = (e) => {
    if (e.key === 'Enter') {
      apply();
      return;
    }
    if (!e.key.startsWith('Arrow')) return;
    e.preventDefault();
    const i = Number(['ArrowUp', 'ArrowDown'].includes(e.key));
    probe[i] = Math.max(-1, Math.min(1, probe[i] + (['ArrowUp', 'ArrowRight'].includes(e.key) ? 0.05 : -0.05)));
    render();
  };
  function inspect(e) {
    const target = e.target.closest('[data-node]');
    if (!target) return;
    selected = target.dataset.node.split(',').map(Number);
    render();
    if (e.type === 'keydown')
      $('.nodes')
        .querySelector('[data-node="' + selected + '"]')
        .focus();
  }
  $('.nodes').onclick = inspect;
  $('.nodes').onkeydown = (e) => {
    if (e.key === 'Enter') inspect(e);
  };
  $('[data-cancel]').onclick = () => {
    terminate();
    status.textContent = 'Treino interrompido.';
  };
  step.oninput = render;
  $('[data-train]').onclick = () => {
    if (new Set(points.map((p) => p[2])).size !== 2) {
      status.textContent = 'Marque pelo menos um exemplo de cada classe para treinar.';
      return;
    }
    status.textContent = 'Preparando o interpretador Python…';
    $('[data-cancel]').hidden = false;
    $('[data-train]').disabled = true;
    worker = new Worker(new URL('./python-worker.js', import.meta.url), { type: 'module' });
    const fail = () => {
      terminate();
      status.textContent = 'O treino foi interrompido. Tente menos épocas ou neurônios.';
    };
    timeout = setTimeout(fail, 60000);
    worker.onerror = fail;
    worker.onmessage = ({ data }) => {
      if (data.type === 'running') status.textContent = 'Treinando a rede em Python…';
      if (data.type === 'error') fail();
      if (data.type === 'done') {
        terminate();
        history = JSON.parse(data.results);
        step.max = history.length - 1;
        step.value = step.max;
        $('.training-history').hidden = false;
        $('[data-model]').disabled = false;
        pick(0);
        render();
        status.textContent =
          'Treino concluído. Inspecione um ponto ou selecione um neurônio. Linhas verdes indicam pesos positivos e laranjas, negativos. A espessura mostra a magnitude.';
      }
    };
    worker.postMessage({ code: buildSource(config()), runtime: pythonRuntimeUrl() });
  };
  function download(filename, text) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([text], { type: 'text/plain;charset=utf-8' }));
    a.download = filename;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }
  $('[data-script]').onclick = () => download('minha_rede.py', buildSource(config()));
  $('[data-model]').onclick = () =>
    download(
      'rede-epoca-' + frame().epoch + '.json',
      JSON.stringify({ activation: config().activation, ...frame() }, null, 2),
    );
  pick(0);
  reset();
  return terminate;
}
