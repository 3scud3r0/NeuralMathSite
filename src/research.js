import source from '../python/research.py?raw';
import { bindEditor, codeEditor, escapeHtml } from './python-editor.js';

const decimal = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 4, minimumFractionDigits: 4 });
const n = value => decimal.format(value);

function range(key, title, min, max, step, value) {
  return `<label class="research-range">${title}
    <input type="number" name="${key}" min="${min}" max="${max}" step="${step}" value="${value}" required></label>`;
}

export function researchMarkup() {
  return `<div class="hero research-hero">
    <div class="eyebrow"><span class="eyebrow-dot"></span> PROJETO INTEGRADOR · PYTHON</div>
    <h1>Da hipótese ao experimento</h1>
    <p>Treine uma rede em duas meias-luas, confira o backward e teste o efeito de mudar uma ativação ou uma função de perda.</p>
  </div>
  <div class="research-protocol">
    <div><h2>Construa</h2><p>Acompanhe a camada densa, o backward e as atualizações por minilote no código editável.</p></div>
    <div><h2>Verifique</h2><p>O teste por diferenças finitas compara cada derivada manual com uma aproximação numérica.</p></div>
    <div><h2>Investigue</h2><p>Três sementes pareadas compartilham dados, inicialização e orçamento entre os dois braços.</p></div>
  </div>
  <section class="learning-card research-plan">
    <h2>Planeje a comparação</h2>
    <p>O modelo vê 72 pontos de treino. Outros 24 escolhem o checkpoint pela entropia cruzada de validação e os últimos 24 medem o resultado. Declare suas escolhas antes de olhar o teste.</p>
    <form class="research-config">
      <label class="gym-field">Componente que muda
        <select name="intervention">
          <option value="activation">Ativação · linear vs. tanh</option>
          <option value="loss">Objetivo · MSE vs. entropia cruzada</option>
        </select>
      </label>
      <label class="gym-field">Sua previsão para a entropia cruzada de teste
        <select name="hypothesis" required>
          <option value="">Selecione uma hipótese</option>
          <option value="lower">A intervenção tende a diminuir a perda</option>
          <option value="similar">A diferença média tende a ficar perto de zero</option>
          <option value="higher">A intervenção tende a aumentar a perda</option>
        </select>
      </label>
      <div class="experiment-grid">
        ${range('seed', 'Primeira semente', 1, 10000, 1, 7)}
        ${range('epochs', 'Épocas', 5, 150, 1, 120)}
        ${range('width', 'Neurônios ocultos', 2, 16, 1, 6)}
        ${range('noise', 'Ruído dos dados', 0, .6, .01, .12)}
        ${range('rate', 'Taxa de aprendizado', .01, .8, .01, .5)}
      </div>
    </form>
  </section>
  <section class="research-editor" aria-label="Código do projeto">
    <div class="source-nav" aria-label="Seções do código">
      <button type="button" class="secondary-button" data-symbol="def forward">Passagem direta</button>
      <button type="button" class="secondary-button" data-symbol="def loss_and_gradient">Backward</button>
      <button type="button" class="secondary-button" data-symbol="def gradient_check">Checagem numérica</button>
      <button type="button" class="secondary-button" data-symbol="def train">Treino</button>
      <button type="button" class="secondary-button" data-symbol="def experiment">Ablação</button>
    </div>
    ${codeEditor(source)}
  </section>
  <section class="research-report" aria-label="Relatório do experimento"></section>
  <section class="learning-card research-extensions">
    <h2>Próximas investigações</h2>
    <ol>
      <li>Quebre de propósito uma derivada no backward. Rode novamente e localize a diferença com o teste de gradientes.</li>
      <li>Escolha outra faixa de ruído antes de observar o teste. Registre se o sinal de Δ se manteve e se a dispersão mudou.</li>
      <li>Acrescente uma transformação às entradas calculada só no treino. Reutilize esses valores em validação e teste. Compare as fronteiras e o cenário em que a intervenção ajuda.</li>
    </ol>
  </section>`;
}

function finite(value) {
  if (!Number.isFinite(value)) throw new Error('Esperava uma métrica numérica finita.');
  return value;
}

function probabilityPlot(grid, size, points, label) {
  if (!Number.isInteger(size) || size < 2 || size > 64 || grid.length !== size * size) throw new Error('Grade de decisão inválida.');
  const cell = 240 / size;
  const tile = grid.map((probability, i) => {
    const p = Math.max(0, Math.min(1, finite(probability)));
    const hue = p >= .5 ? 'plot-positive' : 'plot-negative';
    return `<rect x="${18 + (i % size) * cell}" y="${7 + (size - 1 - Math.floor(i / size)) * cell}" width="${cell + .15}" height="${cell + .15}" class="${hue}" opacity="${.2 + .74 * 2 * Math.abs(p - .5)}"/>`;
  }).join('');
  const dots = points.filter(([x, y]) => x >= -1.25 && x <= 2.25 && y >= -1.15 && y <= 1.75).map(([x, y, target]) =>
    `<circle cx="${18 + (finite(x) + 1.25) / 3.5 * 240}" cy="${247 - (finite(y) + 1.15) / 2.9 * 240}" r="3.3"
      class="class-point ${target ? 'plot-positive' : 'plot-negative'}"/>`).join('');
  return `<figure class="research-figure"><figcaption>${escapeHtml(label)}</figcaption>
    <svg role="img" aria-label="Probabilidades previstas e pontos de teste" viewBox="0 0 276 259">${tile}${dots}</svg></figure>`;
}

function tracePlot(arms) {
  const traces = arms.map(arm => arm.trace);
  const extent = Math.max(.01, ...traces.flatMap(trace => trace.map(([, a, b]) => Math.max(finite(a), finite(b)))));
  const last = Math.max(1, ...traces.map(trace => finite(trace.at(-1)[0])));
  const x = epoch => 54 + 463 * epoch / last;
  const y = loss => 205 - 158 * loss / extent;
  const candidates = traces.flatMap((trace, arm) => [1, 2].map(metric => `<polyline
    points="${trace.map(row => `${x(finite(row[0]))},${y(finite(row[metric]))}`).join(' ')}"
    class="research-curve arm-color-${arm} ${metric === 1 ? 'train-curve' : ''}"/>`)).join('');
  const levels = [0, .25, .5, .75, 1].map(level => `<path class="axis" opacity=".38" d="M54 ${y(extent * level)}H517"/>
    <text class="graph-caption" x="47" y="${y(extent * level) + 4}" text-anchor="end">${(extent * level).toFixed(2)}</text>`).join('');
  return `<figure class="research-figure trace"><figcaption>Perda por época · primeira semente</figcaption>
    <svg viewBox="0 0 550 238" role="img" aria-label="Curvas de perda no treino e na validação">
    ${levels}${candidates}<text x="53" y="224" class="graph-caption">0</text><text x="517" y="224" class="graph-caption" text-anchor="end">${last} épocas</text></svg>
    <p>Linha contínua: validação. Tracejada: treino. Coral: controle. Verde: intervenção.</p></figure>`;
}

function renderReport(data, hypothesis) {
  if (!Array.isArray(data.pairs) || data.pairs.length !== 3) throw new Error('O relatório deve conter três pares.');
  const delta = finite(data.meanDelta);
  const realized = Math.abs(delta) < .01 ? 'similar' : delta < 0 ? 'lower' : 'higher';
  const first = data.pairs[0];
  const maxGrad = Math.max(...data.pairs.flatMap(pair => pair.arms.map(arm => finite(arm.gradientError))));
  return `<div class="learning-card">
    <h2>Resultados em dados retidos</h2>
    <p>${hypothesis === realized ? 'A média observada acompanhou a previsão registrada.' : 'A média observada divergiu da previsão registrada.'}
      Δ é intervenção menos controle em BCE. Diferenças médias de magnitude menor que 0,01 são tratadas como próximas de zero.</p>
    <dl class="stats research-stats">
      <div class="stat"><dt>Δ MÉDIO</dt><dd>${n(delta)}</dd></div>
      <div class="stat"><dt>DESVIO ENTRE PARES</dt><dd>${n(finite(data.sampleSD))}</dd></div>
      <div class="stat"><dt>ERRO MÁXIMO DO GRADCHECK</dt><dd>${maxGrad.toExponential(2)}</dd></div>
    </dl>
    <div class="decision-grid">
      ${data.charts.planes.map((grid, i) => probabilityPlot(grid, data.charts.gridSize, data.charts.test, data.labels[i])).join('')}
    </div>
    <p>Mapas da primeira semente. A região muda de cor perto de probabilidade 0,5. Os círculos mostram observações de teste. Coral representa a classe 0 e verde a classe 1.</p>
    ${tracePlot(first.arms)}
    <div class="result-table"><table><caption>Teste no checkpoint escolhido pela validação</caption>
      <thead><tr><th>Semente</th><th>BCE controle</th><th>BCE intervenção</th><th>Δ</th><th>Acurácia controle</th><th>Acurácia intervenção</th></tr></thead>
      <tbody>${data.pairs.map(({ seed, arms: [a, b], delta: difference }) => `<tr>
        <th scope="row">${finite(seed)}</th><td>${n(finite(a.test.bce))}</td><td>${n(finite(b.test.bce))}</td><td>${n(finite(difference))}</td>
        <td>${(100 * finite(a.test.accuracy)).toFixed(1)}%</td><td>${(100 * finite(b.test.accuracy)).toFixed(1)}%</td></tr>`).join('')}</tbody>
    </table></div>
    <p>Veja se as três diferenças têm o mesmo sinal. O desvio mede dispersão entre sementes. Três pares dão evidência exploratória sobre este gerador.</p>
    <label class="gym-field">Interprete as diferenças e registre uma limitação
      <textarea class="report-interpretation" rows="3" placeholder="Compare os três pares e descreva em quais condições o resultado vale."></textarea></label>
    <button type="button" class="secondary-button download-report">Baixar relatório JSON</button>
  </div>`;
}

export function bindResearch(section) {
  const config = section.querySelector('.research-config');
  const results = section.querySelector('.research-report');
  let prediction;
  let settings;
  const editor = section.querySelector('.research-editor');
  const textarea = editor.querySelector('.python-code');
  editor.querySelector('.source-nav').addEventListener('click', ({ target }) => {
    const symbol = target.dataset.symbol;
    if (!symbol) return;
    textarea.focus();
    const offset = textarea.value.indexOf(symbol);
    if (offset < 0) return;
    textarea.setSelectionRange(offset, offset + symbol.length);
    const line = textarea.value.slice(0, offset).split('\n').length - 1;
    textarea.scrollTop = line * parseFloat(getComputedStyle(textarea).lineHeight);
  });
  return bindEditor(editor, {
    source, filename: 'neuralmath_research.py',
    prepare() {
      if (!config.reportValidity()) return null;
      const data = new FormData(config);
      prediction = data.get('hypothesis');
      settings = Object.fromEntries(['seed', 'epochs', 'width', 'noise', 'rate'].map(key => [key, Number(data.get(key))]));
      settings.intervention = data.get('intervention');
      return settings;
    },
    onRun() { results.innerHTML = ''; },
    onResult(report) {
      results.innerHTML = renderReport(report, prediction);
      results.querySelector('.download-report').addEventListener('click', () => {
        const interpretation = results.querySelector('.report-interpretation').value.trim();
        const exportData = { prediction, settings, report, interpretation };
        const url = URL.createObjectURL(new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' }));
        const file = document.createElement('a');
        file.href = url;
        file.download = 'neuralmath-experimento.json';
        file.click();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
      });
    },
  });
}
