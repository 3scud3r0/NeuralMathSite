import source from '../python/attention.py?raw';
import { codeEditor, bindEditor } from './python-editor.js';
const keys = ['Lia', 'Caio', 'Bia'];
const colors = ['Azul', 'Verde', 'Laranja'];
const palette = ['#81b2ff', '#55e7c8', '#ffba85'];
const percent = (p) => (100 * p).toFixed(1).replace('.', ',') + '%';
export function memoryMarkup() {
  return String.raw`<div class="hero"><div class="eyebrow">PESQUISA · ATENÇÃO</div><h1>Uma memória que aprende</h1>
    <p>Três amigos escolhem uma cor diferente a cada partida. Quando alguém pergunta a cor de Lia, como evitar responder com a de outra pessoa? Ensine o modelo a procurar o nome certo, mesmo quando a ordem muda.</p></div>
    <div class="learning-card field-guide memory">
      <h2>Quem guarda a resposta?</h2>
      <p>Escolha uma pessoa. Troque as cores e compare as barras. Antes de treinar, todas as fichas recebem a mesma atenção. Execute o Python e volte a este gráfico para acompanhar o aprendizado.</p>
      <div class="flex-buttons"><label>Consulta <select name="query">${keys.map((k, i) => `<option value="${i}">${k}</option>`).join('')}</select></label>
      <button class="secondary-button" data-swap>Trocar cores</button><button class="secondary-button" data-order>Reordenar fichas</button></div>
      <div class="memory-plot plot-frame"></div>
      <div class="flex-buttons"><label><input type="checkbox" name="uniform"> Remover atenção aprendida</label>
        <label>Passo <output>0</output><input name="step" type="range" min="0" max="0" value="0" disabled></label></div>
      <p class="memory-result" aria-live="polite"></p>
      <button class="primary-button" data-start>Treinar com o código abaixo</button>
      <h2>De duas fichas a uma regra</h2>
      <p>Durante o treino há apenas duas fichas. Imagine Lia com azul e Caio com verde. A pergunta é sobre Lia. As duas pontuações começam em zero. As exponenciais valem 1 e 1. Dividir pelo total 2 dá metade da atenção para cada ficha, com perda −ln(0,5) ≈ 0,693.</p>
      <p>A ficha certa deve receber mais atenção. A derivada de sua perda é 0,5 − 1 = −0,5 e a da outra é 0,5 − 0 = 0,5. Com taxa 0,4, o treino subtrai esses gradientes multiplicados pela taxa. As pontuações ficam em 0,2 e −0,2. Entre essas duas fichas, a atenção em Lia sobe para 1/(1 + exp(−0,4)) ≈ 0,599.</p>
      $$s_i=q^\top Wk_i,\qquad a_i=\frac{e^{s_i}}{\sum_j e^{s_j}},\qquad p=\sum_i a_i v_i$$
      <p>q, k e v são vetores indicadores, com 1 na posição escolhida e zero nas demais. q indica o nome da pergunta, k o da ficha e v a cor. O produto com W seleciona a célula da linha da consulta e da coluna da chave. O índice i percorre as fichas, s é a pontuação, a é a atenção e p reúne as probabilidades das cores.</p>
      <details><summary>Derivar a atualização da tabela</summary><p>Cada cor ocorre uma vez entre as fichas. Assim, a probabilidade da cor correta é a atenção na ficha certa, de índice c. Substitua a fração na perda e separe os logaritmos.</p>
      $$L=-\ln a_c=-\ln(e^{s_c})+\ln\sum_j e^{s_j}=-s_c+\ln\sum_j e^{s_j}$$
      <p>A derivada do primeiro termo é −1 para a ficha certa e zero nas outras. A do log é a derivada da soma dividida pela soma. Só o termo i depende de sua pontuação.</p>
      $$\frac{\partial L}{\partial s_i}=-\mathbf{1}_{i=c}+\frac{e^{s_i}}{\sum_j e^{s_j}}=a_i-\mathbf{1}_{i=c}$$
      <p>O símbolo 1 com condição vale 1 quando a condição é verdadeira. Cada chave ocorre uma vez, então a derivada atualiza diretamente a entrada correspondente da tabela. Cores repetidas exigiriam derivar o log da soma das atenções corretas.</p></details>
      <h3>Treinar com duas fichas, avaliar com três</h3>
      <p>O código aprende nove pontuações. Teste se o modelo consegue usar uma terceira ficha. A avaliação inclui 6 ordens de nomes × 6 ordens de cores × 3 consultas = 108 casos. Os empates contam como a chance de acerto ao sortear entre as melhores respostas.</p>
      ${codeEditor(source)}
      <h2>Investigue a dependência</h2>
      <p>Depois de treinar, remova a atenção aprendida. Qual é a chance de acerto em porcentagem nos 108 casos? Arredonde para uma casa decimal.</p>
      <form class="prep-question"><label class="gym-field">Acerto esperado (%)<input required inputmode="decimal" name="chance"></label>
        <button class="primary-button">Verificar hipótese</button><p role="status"></p></form>
      <details><summary>Gabarito e limites do experimento</summary><p>As três cores são equiprováveis após a ablação. Cada pergunta vale 1/3 de acerto esperado. Portanto são 108/3 = 36 acertos esperados, ou 33,3%. O teste mede recuperação com nomes conhecidos em um conjunto maior. Para investigar nomes novos, seria preciso representar suas características. Uma tabela de nove números não contém entradas para eles.</p></details>
      <a class="secondary-button" href="#/atencao">Revisar a lição de atenção →</a><a class="primary-button" href="#/transformer-1">Avançar para o Transformer de bolso →</a>
    </div>`;
}

export function bindMemory(root) {
  const el = (s) => root.querySelector(s),
    step = el('[name=step]'),
    query = el('[name=query]'),
    uniform = el('[name=uniform]');
  const zero = { table: keys.map(() => [0, 0, 0]), accuracy: 1 / 3, loss: Math.log(3) };
  let trace = [zero],
    order = [0, 1, 2],
    shift = 0;
  function draw() {
    const f = uniform.checked ? zero : trace[+step.value],
      scores = f.table[+query.value];
    const max = Math.max(...scores),
      exp = scores.map((s) => Math.exp(s - max)),
      sum = exp.reduce((a, b) => a + b);
    const probs = exp.map((v) => v / sum);
    const rows = order
      .map((k, i) => {
        const y = 13 + i * 47,
          c = (k + shift) % 3;
        return `<text x="12" y="${y + 17}">${keys[k]}</text><text x="62" y="${y + 17}" fill="${palette[c]}">${colors[c]}</text>
        <rect x="132" y="${y}" rx="6" width="210" height="25" fill="#343963"/>
        <rect x="132" y="${y}" rx="6" width="${210 * probs[k]}" height="25" fill="${palette[c]}"/>
        <text x="353" y="${y + 17}">${percent(probs[k])}</text>`;
      })
      .join('');
    el('.memory-plot').innerHTML =
      `<svg viewBox="0 0 420 148" font-size="13" fill="white" aria-label="Pesos de atenção por nome e cor">${rows}</svg>`;
    el('output').value = step.value;
    el('.memory-result').textContent =
      'Cor de ' +
      keys[query.value] +
      ' na ficha: ' +
      colors[(+query.value + shift) % 3] +
      '. Probabilidade atribuída de ' +
      percent(probs[query.value]) +
      '. Acerto esperado no conjunto de avaliação de ' +
      percent(f.accuracy) +
      '.';
  }
  el('[data-swap]').onclick = () => {
    shift = (shift + 1) % 3;
    draw();
  };
  el('[data-order]').onclick = () => {
    order.push(order.shift());
    draw();
  };
  uniform.oninput = query.oninput = step.oninput = draw;
  const run = el('[data-start]');
  run.onclick = () => el('.python-run').click();
  const form = el('form');
  form.onsubmit = (e) => {
    e.preventDefault();
    const value = Number(form.elements.chance.value.replace(',', '.'));
    form.querySelector('[role=status]').textContent = !trace[1]
      ? 'Execute o treino primeiro.'
      : !uniform.checked
        ? 'Marque a opção de remover a atenção e observe as barras.'
        : Math.abs(value - 100 / 3) < 0.05
          ? 'Correto! Um empate de três opções dá 1/3 por caso.'
          : 'As três fichas têm o mesmo peso. Divida 100 pelo número de fichas.';
  };
  draw();
  return bindEditor(root, {
    source,
    filename: 'atencao.py',
    onRun() {
      run.textContent = 'Treinando…';
      const button = el('.python-run');
      const observer = new MutationObserver(() => {
        if (!button.disabled) {
          run.textContent = 'Treinar com o código abaixo';
          observer.disconnect();
        }
      });
      observer.observe(button, { attributes: true, attributeFilter: ['disabled'] });
    },
    onResult(data) {
      if (
        !Array.isArray(data) ||
        !data.length ||
        data.some(
          (f) =>
            !Number.isFinite(f.accuracy) ||
            !Array.isArray(f.table) ||
            f.table.length !== 3 ||
            f.table.some((row) => !Array.isArray(row) || row.length !== 3 || !row.every(Number.isFinite)),
        )
      )
        throw Error('Mantenha uma tabela 3 × 3 em cada passo.');
      trace = data;
      step.disabled = false;
      step.max = data.length - 1;
      step.value = step.max;
      uniform.checked = false;
      draw();
      el('.memory-plot').scrollIntoView({ block: 'center' });
    },
  });
}
