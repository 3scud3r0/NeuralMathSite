import practiceNotebook from '../pratica-pytorch.ipynb?url';
import source from '../python/journey.py?raw';
import notebook from '../jornada.ipynb?url';
import script from '../python/journey.py?url';
import { pythonRuntimeUrl, escapeHtml } from './python-editor.js';

const modes = {
  linear: 'Sem ativação oculta',
  clean: 'XOR limpo',
  noisy: '20% de rótulos invertidos',
  shortcut: 'Pista enganosa',
  paired: 'Exemplos pareados',
};
const pct = (p) => (100 * p).toFixed(1).replace('.', ',') + '%';
const fmt = (n) => n.toFixed(3).replace('.', ',');
const tex = String.raw;
export const training = [
  {
    id: 'tensores',
    title: 'Dos exemplos aos tensores',
    intro:
      'Você quer identificar objetos de duas categorias por duas medidas. Uma terceira coluna diz qual câmera registrou cada objeto. Será que o modelo vai aprender a usar a câmera como atalho?',
    task: 'Mova o corte do lote. Compare as três primeiras colunas com a última. A classe é 1 quando os sinais das primeiras duas medidas são diferentes. A pista c coincide com a classe no conjunto escolhido.',
    example:
      'Com x = 0,4, y = −0,5 e c = 1, o produto é −0,2. Como é negativo, o alvo vale 1. Um segundo exemplo (0,3 e 0,6) produz 0,18 e alvo 0. Com a câmera −1, essa segunda linha fica [0,3, 0,6, −1, 0] em notação decimal brasileira.',
    body: tex`<p>Escreva os exemplos em linhas. B conta exemplos no lote. A entrada X tem três colunas. O rótulo Y conserva uma coluna. Um tensor é uma tabela generalizada para qualquer número de eixos.</p>
      $$X\in\mathbb R^{B\times3},\quad Y\in\{0,1\}^{B\times1},\quad y_i=\mathbf1[x_{i1}x_{i2}<0]$$
      <p>Em Python, <code>:</code> seleciona todo o eixo. O intervalo <code>:3</code> termina antes da coluna 3. A fatia <code>3:</code> preserva o eixo. Usar só <code>3</code> reduziria Y a uma dimensão e poderia provocar expansões indesejadas em operações elemento a elemento.</p>`,
    snippet:
      'batch = torch.tensor(rows[:8], dtype=torch.float64)\nX, y = batch[:, :3], batch[:, 3:]\nassert X.shape == (8, 3)\nassert y.shape == (8, 1)',
    exercise: [
      'Complete a seleção de X para preservar todas as linhas.',
      'batch[:, :3]',
      'batch[3:, :]',
      'batch[:, 3:]',
      'O primeiro eixo seleciona linhas, o segundo seleciona colunas.',
    ],
    gate: [
      'Com 8 exemplos e 3 características, quantos números entram em X?',
      24,
      'Conte só as colunas de entrada.',
      '8 × 3 = 24. Os oito alvos ficam em uma tabela separada.',
    ],
  },
  {
    id: 'autograd',
    title: 'Construa a rede e confira o backward',
    intro:
      'Você quer garantir que o programa ajuste o peso certo. Se duas implementações começarem no mesmo ponto e receberem o mesmo lote, suas derivadas devem coincidir. Como detectar um sinal trocado?',
    task: 'Varie a entrada, o peso e o alvo de uma unidade isolada. Compare a derivada exata com a inclinação obtida ao perturbar o peso um pouco para cada lado.',
    example:
      'Com entrada 2, peso zero e alvo 1, o logit é 0. A sigmoide dá 0,5. O gradiente local é 0,5 − 1 = −0,5. Multiplique pela entrada 2 para chegar a −1. Uma taxa de 0,3 levará o peso a 0,3.',
    body: tex`<p>A rede completa usa seis unidades ocultas. Para um exemplo, W tem seis linhas e três colunas. b tem seis elementos. v combina as seis ativações e c é o viés final. A letra c nesta fórmula representa o viés, separado da pista nos dados.</p>
      $$u=Wx+b,\qquad h=\tanh u,\quad z=v^\top h+c,\quad \delta=\sigma(z)-y$$
      <p>A sensibilidade da perda ao logit é δ. Multiplique por cada ativação para obter o gradiente de v. Na volta para h, multiplique por v. A derivada da tanh é um menos o quadrado da saída. O símbolo ⊙ indica multiplicação componente a componente.</p>
      $$\nabla_vL=\delta h,\quad \nabla_cL=\delta,\quad r=(\delta v)\odot(1-h^2)$$
      $$\nabla_WL=r x^\top,\quad\nabla_b L=r$$
      <p>Para o lote, faça a média das contribuições. A seção 4 do notebook copia os mesmos pesos para <code>nn.Linear</code> e exige diferença absoluta abaixo de 10⁻¹⁰ em todos os gradientes. Confira antes de alterar a arquitetura.</p>`,
    snippet:
      'model = nn.Sequential(nn.Linear(3, 6), nn.Tanh(), nn.Linear(6, 1)).double()\nlogits = model(X)\nloss = nn.BCEWithLogitsLoss()(logits, y)\nloss.backward()\nprint(model[0].weight.grad)',
    exercise: [
      'Qual expressão fornece o gradiente dos pesos da primeira camada após backward?',
      'model[0].weight.grad',
      'model[0].bias',
      'model[2].weight',
      'O índice zero indica a primeira camada. O atributo grad guarda a derivada.',
    ],
    gate: [
      'Quantos parâmetros treináveis há na rede de dimensões 3 → 6 → 1 com vieses?',
      31,
      'Inclua um viés por neurônio que recebe entradas.',
      '3 × 6 + 6 = 24. A saída usa 6 + 1 = 7. Total 31.',
    ],
  },
  {
    id: 'treino',
    title: 'Treine e acompanhe a fronteira',
    intro:
      'Você tem exemplos dos quatro quadrantes. Duas regiões opostas pertencem à mesma categoria. Descubra o que muda quando a rede ganha uma transformação não linear.',
    task: 'Compare as versões sem ativação e com tanh. Volte à época zero. Avance e observe como a fronteira e o erro evoluem. Refaça o treino em Python para comparar com os pesos gerados pelo PyTorch.',
    example:
      'Em 80 exemplos separados em lotes de 8, há 80 ÷ 8 = 10 atualizações por época. Um peso 0,4 com gradiente 0,2 e taxa 0,3 passa a 0,4 − 0,3 × 0,2 = 0,34 no primeiro lote. O segundo lote já encontra um peso diferente.',
    body: tex`<p>θ contém os 31 parâmetros. Em cada rodada t, B representa os índices do minilote. Somamos as perdas dos exemplos, dividimos pelo tamanho do lote e usamos a linearidade da derivada.</p>
      $$L_B=\frac1{|B|}\sum_{i\in B}L_i,\qquad \theta_{t+1}=\theta_t-\frac{\eta}{|B|}\sum_{i\in B}\nabla L_i$$
      <p>Sem tanh, substitua h por Wx + b. A segunda camada produz vᵀWx + vᵀb + c. Defina o novo peso Wᵀv e o novo viés vᵀb + c. A composição é afim e a fronteira continua reta. Com tanh, o fator de cada entrada varia conforme o ponto.</p>
      <p>No PyTorch, limpe os gradientes acumulados antes do lote, calcule a previsão e a perda, propague as derivadas e só então atualize os pesos.</p>`,
    snippet:
      'optimizer = torch.optim.SGD(model.parameters(), lr=0.3)\noptimizer.zero_grad()\nloss = nn.BCEWithLogitsLoss()(model(X), y)\nloss.backward()\noptimizer.step()',
    exercise: [
      'Qual instrução modifica os pesos usando os gradientes calculados?',
      'optimizer.step()',
      'optimizer.zero_grad()',
      'loss.backward()',
      'backward calcula derivadas. O otimizador aplica o deslocamento.',
    ],
    gate: [
      'Com 80 exemplos, lote de 8 e 100 épocas completas, quantas atualizações ocorrem?',
      1000,
      'Conte as atualizações de uma época e multiplique pelo número de épocas.',
      '80/8 = 10. Em cem épocas, 10 × 100 = 1.000.',
    ],
  },
  {
    id: 'refino',
    title: 'Mude os dados e corrija o atalho',
    intro:
      'Uma câmera registrou quase todos os objetos aprovados e outra registrou os rejeitados. Na nova fábrica a associação se inverteu. O que acontece se o modelo tiver aprendido a reconhecer a câmera?',
    task: 'Observe a condição com ruído. Depois compare a pista enganosa com os pares. Fixe a mesma época e alterne a pista entre −1 e +1. Se mudar apenas a câmera troca a previsão, existe dependência dessa pista.',
    example:
      'Com a pista enganosa, cada um dos 40 exemplos aparece duas vezes com a mesma câmera. No conjunto pareado, a segunda cópia troca apenas a câmera. Um modelo que olha só a câmera acerta 80 de 80 no primeiro treino e 40 de 80 no segundo.',
    body: tex`<p>Escreva a pista como c, o par de medidas como x e o rótulo como y. O conjunto pareado estima a média das duas perdas contrafactuais. Cada exemplo original recebe o mesmo peso total.</p>
      $$L_{par}=\frac1{2n}\sum_{i=1}^n[L(x_i,+1,y_i)+L(x_i,-1,y_i)]$$
      <p>Para uma regra que depende só de c, as classes estão balanceadas em cada valor de c. A derivada média do logit é a probabilidade prevista menos a média dos rótulos. Zerar a derivada força p = 0,5. Para superar o acaso a rede deve explorar outras informações.</p>
      <p>Ruído troca 16 dos 80 rótulos e usa avaliação limpa. A pista é invertida na avaliação das duas condições com câmera. Compare apenas condições com a mesma avaliação. O conjunto visto nas curvas funciona como diagnóstico. Reserve uma nova amostra e repita em outras sementes antes de generalizar.</p>`,
    snippet:
      "before = train('shortcut', torch_engine=True)\nafter = train('paired', torch_engine=True)\nfor run in [before, after]:\n    print(run['trace'][-1]['evaluation'])",
    exercise: [
      'Qual alteração isola a dependência da câmera?',
      'Manter x e y e inverter apenas a pista',
      'Trocar o alvo e a câmera juntos',
      'Aumentar a largura e a taxa',
      'Mude um fator por vez mantendo a mesma tarefa, o orçamento e as sementes.',
    ],
    gate: [
      'Uma regra que sempre segue a câmera acerta quantos dos 80 exemplos pareados?',
      40,
      'Em cada par, a regra acerta uma das duas cópias.',
      'São 40 pares. Um acerto por par produz 40 acertos de 80.',
    ],
  },
  {
    id: 'reforco',
    title: 'Aprenda por recompensa',
    intro:
      'Agora o robô precisa decidir se caminha ou para. Não há uma coluna de respostas prontas. Ele recebe uma recompensa pela ação que escolhe e pode mudar a estratégia.',
    task: 'Compare o método exato com a política que aprende por tentativa. Mude o desconto para abaixo de 0,5 e observe a inversão. Troque a semente para investigar a variabilidade das ações amostradas.',
    example:
      'Se a chance de caminhar é 0,5, o desconto é 0,8 e a ação foi caminhar, o retorno é −0,5 + 3 × 0,8 = 1,9. O gradiente amostrado vale 1,9 × (1 − 0,5) = 0,95. Partindo de zero, a taxa 0,5 leva o logit a 0,475.',
    body: tex`<p>Codifique caminhar como a = 1 e parar como a = 0. A política de Bernoulli tem p igual à sigmoide do logit θ. A derivada do log da probabilidade da ação é o oposto da derivada da entropia cruzada.</p>
      $$\log\pi_\theta(a)=a\log p+(1-a)\log(1-p)$$
      $$\nabla_\theta\log\pi_\theta(a)=\left(\frac a p-\frac{1-a}{1-p}\right)p(1-p)=a(1-p)-(1-a)p=a-p$$
      <p>Multiplique pelo retorno observado G e faça subida. Em média, o resultado coincide com o gradiente exato da esperança.</p>
      $$\mathbb E[G(a-p)]=p(3\gamma-0{,}5)(1-p)+(1-p)(-p)=p(1-p)(3\gamma-1{,}5)$$
      <p>O ambiente é pequeno o bastante para enumerar os dois resultados. O estimador por amostragem é útil quando a enumeração é cara. Um valor de referência independente da ação pode ser subtraído de G sem mudar a esperança, pois a média de a − p é zero.</p>`,
    snippet:
      'theta = torch.tensor(0., requires_grad=True)\npi = torch.distributions.Bernoulli(logits=theta)\na = pi.sample()\nG = 1.0 if a.item() == 0 else -0.5 + 3 * 0.8\nloss = -G * pi.log_prob(a)\nloss.backward()',
    exercise: [
      'Por que há um sinal negativo na perda?',
      'Para maximizar a recompensa usando descida',
      'Para inverter a ação sorteada',
      'Para forçar probabilidades negativas',
      'O otimizador minimiza a função que recebe.',
    ],
    gate: [
      'Com p = 0,5 e desconto 0,8, qual o gradiente exato do retorno esperado em relação ao logit?',
      0.225,
      'Use p vezes o complemento vezes a vantagem de caminhar.',
      '0,5 × 0,5 × (3 × 0,8 − 1,5) = 0,25 × 0,9 = 0,225.',
    ],
  },
  {
    id: 'raciocinio',
    title: 'Verifique cadeias de raciocínio',
    intro:
      'Um aluno chega ao resultado correto por duas contas erradas. Uma avaliação que olha apenas o último número dá nota máxima. Como treinar ou avaliar um sistema para detectar o erro intermediário?',
    task: 'O problema começa em 3. Some 2, subtraia 1 e some 4. Edite as respostas declaradas e confira cada transição. Produza primeiro o resultado certo com uma cadeia inválida e depois conserte a cadeia.',
    example:
      'A sequência 6, 4, 8 termina no valor correto. No primeiro passo, 3 + 2 deveria ser 5. No segundo, se o prefixo declarado era 6, então 6 − 1 deveria dar 5. O terceiro passo é consistente com 4. Já 5, 4, 8 passa nas três verificações.',
    body: tex`<p>Seja s o valor declarado e d a operação de soma, com sinal. O verificador local c vale 1 quando a próxima linha segue da anterior. O escore de processo multiplica todos os indicadores. O escore de resultado compara só o terminal.</p>
      $$c_t=\mathbf1[s_t=s_{t-1}+d_t],\quad R_{proc}=\prod_t c_t,\quad R_{fim}=\mathbf1[s_n=s_0+\sum_t d_t]$$
      <p>Somar todas as igualdades válidas cancela os termos intermediários e prova que o processo correto implica um resultado correto. O contraexemplo acima refuta a recíproca. Uma recompensa híbrida com peso α entre zero e um pode combinar as duas notas.</p>
      $$R=\alpha R_{proc}+(1-\alpha)R_{fim}$$
      <p>Em aprendizado por reforço essa recompensa pode avaliar uma sequência amostrada. Em treino supervisionado, outra possibilidade é ensinar uma etapa correta por vez. Uma cadeia de pensamento textual gerada pode conter justificativas inventadas. Este verificador testa transições aritméticas explícitas e não permite inferir estados internos do modelo.</p>
      <p><a href="https://arxiv.org/abs/2305.20050" target="_blank" rel="noopener">Leia “Let’s Verify Step by Step”</a> e identifique como os autores definem uma etapa correta e qual medida usam para selecionar respostas.</p>`,
    snippet: 'checks = verify(3, [2, -1, 4], [6, 4, 8])\nassert checks["final"]\nassert not checks["valid"]',
    exercise: [
      'O que garante a validade neste exercício?',
      'Cada transição respeita a operação prescrita',
      'O último valor é 8',
      'A explicação é longa',
      'Dois desvios podem se cancelar antes da resposta final.',
    ],
    gate: [
      'Se α = 0,7 e a cadeia inválida termina no valor certo, qual a recompensa híbrida?',
      0.3,
      'O produto dos indicadores é zero e o indicador final vale um.',
      '0,7 × 0 + (1 − 0,7) × 1 = 0,3.',
    ],
  },
];

function slider(name, title, min, max, step, value) {
  return `<label>${title} <output></output><input name="${name}" type="range" min="${min}" max="${max}" step="${step}" value="${value}"></label>`;
}
function controls(id) {
  if (id === 'tensores') return slider('batch', 'Linhas no lote', 1, 8, 1, 4);
  if (id === 'autograd')
    return (
      slider('x', 'Entrada', -3, 3, 0.5, 2) + slider('w', 'Peso', -2, 2, 0.1, 0) + slider('y', 'Alvo', 0, 1, 1, 1)
    );
  if (id === 'reforco')
    return slider('gamma', 'Desconto', 0, 1, 0.05, 0.8) + slider('seed', 'Semente', 1, 99, 1, 17);
  if (id === 'raciocinio')
    return [6, 4, 8].map((v, i) => slider('s' + i, 'Passo ' + (i + 1), 0, 12, 1, v)).join('');
  const options = id === 'treino' ? ['linear', 'clean'] : ['noisy', 'shortcut', 'paired'];
  return `<label>Condição<select name="mode">${options.map((mode) => `<option value="${mode}">${modes[mode]}</option>`).join('')}</select></label>
    ${slider('epoch', 'Época', 0, 100, 10, 100)}
    ${id === 'refino' ? slider('cue', 'Pista no mapa', -1, 1, 1, 1) : ''}
    <label>Exemplos no mapa<select name="split"><option value="evaluation">Avaliação</option><option value="train">Treino</option></select></label>`;
}
export function trainMarkup(ch) {
  const [prompt, ...options] = ch.exercise;
  const offset = 1 + (training.indexOf(ch) % 2);
  return `<section class="learning-card field-guide torch">
    <h2>Laboratório</h2><p>${ch.task}</p>
    <div class="torch-controls">${controls(ch.id)}</div>
    <div class="experiment-view"></div>
    <p class="engine-info" role="status"></p>
    ${
      ['treino', 'refino'].includes(ch.id)
        ? `<div class="flex-buttons">
      <button class="secondary-button" data-replay>Recalcular em Python</button>
      <button class="secondary-button" data-reference>Usar referência PyTorch</button>
      <label class="secondary-button">Importar jornada.json<input class="sr-only" type="file" accept=".json"></label>
    </div><p>Os pesos de referência foram treinados em PyTorch 2.8 na CPU. O recálculo local usa as derivadas explícitas em Python. Importe seu relatório do notebook para examinar os próprios pesos.</p>`
        : ''
    }
    <h2>Calcule um caso</h2><p>${ch.example}</p><h2>Da derivação ao código</h2>${ch.body}
    <pre><code>${escapeHtml(ch.snippet)}</code></pre>
    <details class="torch-files"><summary>Abrir o projeto PyTorch e consultar o código completo</summary>
      <p>Execute as células em ordem no Colab ou no Jupyter com PyTorch. O Colab usa um servidor externo e pode exigir conta. O site executa o equivalente em Python puro, sem instalar pacotes.</p>
      <div class="flex-buttons"><a class="primary-button" href="https://colab.research.google.com/github/3scud3r0/NeuralMathSite/blob/main/jornada.ipynb" target="_blank" rel="noopener">Abrir no Colab ↗</a>
      <a class="secondary-button" href="${notebook}" download="jornada.ipynb">Baixar notebook completo</a>
      <a class="secondary-button" href="${practiceNotebook}" download="pratica-pytorch.ipynb">Programar com 6 exercícios</a>
      <a class="secondary-button" href="${script}" download="jornada.py">Baixar .py</a></div>
      <pre>${escapeHtml(source)}</pre></details>
    <fieldset class="torch-check"><legend>${prompt}</legend>${[0, 1, 2]
      .map((i) => (i + offset) % 3)
      .map((i) => `<label><input type="radio" name="code" value="${i}">${options[i]}</label>`)
      .join('')}
    <p role="status"></p></fieldset>
  </section>`;
}

function curves(lines, labels) {
  const colors = ['#55edcf', '#ffbc79'];
  const top = Math.max(1, ...lines.flat());
  return `<svg viewBox="0 0 400 230" aria-label="${labels.join(' e ')}">
    <path d="M44 23V188H382 M44 105H382" stroke="#687493" fill="none"/>
    <g fill="#dceaff" font-size="11"><text x="4" y="27">${fmt(top)}</text><text x="22" y="189">0</text>
    ${lines
      .map(
        (
          values,
          i,
        ) => `<polyline fill="none" stroke="${colors[i]}" stroke-width="2.6" points="${values.map((v, j) => 44 + (338 * j) / (values.length - 1) + ',' + (188 - (165 * v) / top)).join(' ')}"/>
      <text x="${24 + 180 * i}" y="215" fill="${colors[i]}">${labels[i]}</text>`,
      )
      .join('')}</g></svg>`;
}
function results(run, frame, mode, cue, split) {
  const n = 32,
    rects = [];
  for (let j = 0; j < n; j++)
    for (let i = 0; i < n; i++) {
      const x = (2 * i + 1) / n - 1,
        y = 1 - (2 * j + 1) / n;
      const z = frame.w.reduce((sum, [a, b, c, d], k) => {
        const u = x * a + y * b + cue * c + d;
        return sum + frame.v[k] * (mode === 'linear' ? u : Math.tanh(u));
      }, frame.v.at(-1));
      const p = 1 / (1 + Math.exp(-z));
      rects.push(
        `<rect x="${i * 8}" y="${j * 8}" width="8.2" height="8.2" fill="rgb(${34 + p * 74},${141 - p * 74},${143 + p * 56})"/>`,
      );
    }
  const map = `<svg viewBox="0 0 256 256" aria-label="Fronteira de decisão">${rects.join('')}
    ${run[split].map(([x, y, , target]) => `<circle cx="${128 * (x + 1)}" cy="${128 * (1 - y)}" r="3.6" stroke="#172038" fill="${target ? '#d1c7ff' : '#68ffcb'}"/>`).join('')}</svg>`;
  return `<div class="compare-charts"><figure>${map}<figcaption>Verde = 0 · Lilás = 1</figcaption></figure>
    <figure>${curves(
      ['train', 'evaluation'].map((k) => run.trace.map((t) => t[k][0])),
      ['Perda de treino', 'Perda de avaliação'],
    )}
    <figcaption>Épocas de 0 a ${run.trace.at(-1).epoch}</figcaption></figure></div>
    <p>Época ${frame.epoch} · Treino ${pct(frame.train[1])} · Avaliação ${pct(frame.evaluation[1])} · Perda de avaliação ${fmt(frame.evaluation[0])}</p>
    <p>Os pontos mostram os rótulos observados no plano x, y. O fundo mostra a previsão se todos tivessem pista ${cue}. Nas condições com câmera, os pontos são projeções e podem ter pistas diferentes desse corte.</p>`;
}

function validReport(data) {
  const vector = (v, n) =>
    Array.isArray(v) && v.length === n && v.every((x) => Number.isFinite(x) && Math.abs(x) < 1e6);
  return Object.keys(modes).every((k) => {
    const r = data?.[k];
    return (
      [r?.train, r?.evaluation].every(
        (rows) =>
          Array.isArray(rows) && rows.length > 0 && rows.length <= 2000 && rows.every((row) => vector(row, 4)),
      ) &&
      Array.isArray(r.trace) &&
      r.trace.length === 11 &&
      r.trace.every(
        (f, i) =>
          f?.epoch === 10 * i &&
          vector(f.train, 2) &&
          vector(f.evaluation, 2) &&
          Array.isArray(f.w) &&
          f.w.length === 6 &&
          f.w.every((row) => vector(row, 4)) &&
          vector(f.v, 7),
      )
    );
  });
}

export function bindTraining(root, ch) {
  const el = (s) => root.querySelector(s),
    val = (k) => el('[name="' + k + '"]').value;
  const display = el('.experiment-view'),
    status = el('.engine-info');
  let reference,
    report,
    engine = 'PyTorch 2.8',
    worker,
    timer,
    ready = false,
    wrongChain = false,
    changed = false;
  const seen = new Set();
  const isRun = ['treino', 'refino'].includes(ch.id);
  const code = el('.torch-check');
  code.onchange = () =>
    (code.querySelector('p').textContent = (valChecked() ? 'Correto. ' : 'Revise. ') + ch.exercise.at(-1));
  const valChecked = () => code.querySelector(':checked')?.value === '0';
  function draw() {
    const values = [...root.querySelectorAll('.torch-controls input')].map((i) => {
      i.previousElementSibling.value = i.value.replace('.', ',');
      return +i.value;
    });
    if (ch.id === 'tensores') {
      if (!reference) return;
      const rows = reference.shortcut.train.slice(0, values[0]);
      display.innerHTML = `<table><thead><tr><th>x</th><th>y</th><th>Pista</th><th>Alvo</th></tr></thead><tbody>${rows.map((row) => `<tr>${row.map((v) => `<td>${fmt(v)}</td>`).join('')}</tr>`).join('')}</tbody></table><p>X [${rows.length}, 3] · Y [${rows.length}, 1]</p>`;
      ready = changed;
    } else if (ch.id === 'autograd') {
      const [x, w, y] = values,
        h = 0.0001;
      const loss = (a) => Math.log1p(Math.exp(a * x)) - a * x * y;
      const exact = x * (1 / (1 + Math.exp(-x * w)) - y),
        estimate = (loss(w + h) - loss(w - h)) / (2 * h);
      const grid = Array.from({ length: 81 }, (_, i) => loss(i / 20 - 2));
      display.innerHTML = `<div class="curve">${curves([grid], ['Perda por peso de −2 a +2']).replace('</svg>', `<circle cx="${44 + (338 * (w + 2)) / 4}" cy="${188 - (165 * loss(w)) / Math.max(1, ...grid)}" r="5" fill="#ffbc79"/></svg>`)}</div>
      <p>Derivada exata ${fmt(exact)} · Diferença central ${fmt(estimate)} · Desvio absoluto ${Math.abs(exact - estimate).toExponential(2)}</p>`;
      ready = changed;
    } else if (ch.id === 'raciocinio') {
      const correct = values.map((v, i) => v === (i ? values[i - 1] : 3) + [2, -1, 4][i]);
      const valid = correct.every(Boolean);
      if (!valid && values[2] === 8) wrongChain = true;
      display.innerHTML = `<div class="checks">${values.map((v, i) => `<div>${i ? values[i - 1] : 3} ${['+ 2', '− 1', '+ 4'][i]} → ${v}<br>${correct[i] ? '✓ Válido' : '✕ Revise'}</div>`).join('')}</div>
      <p>Resultado ${values[2] === 8 ? 'correto' : 'incorreto'} · Cadeia ${valid ? 'válida' : 'inválida'}</p>`;
      ready = wrongChain && valid;
    } else if (ch.id === 'reforco') {
      const [gamma, seed] = values;
      let theta = 0,
        thetaSample = 0,
        rng = seed;
      const exact = [],
        sample = [];
      for (let i = 0; i <= 40; i++) {
        const p = 1 / (1 + Math.exp(-theta)),
          q = 1 / (1 + Math.exp(-thetaSample));
        exact.push(p);
        sample.push(q);
        theta += 0.5 * p * (1 - p) * (3 * gamma - 1.5);
        rng = (Math.imul(rng, 1664525) + 1013904223) >>> 0;
        const walk = Number(rng / 4294967296 < q);
        thetaSample += 0.5 * (walk ? 3 * gamma - 0.5 : 1) * (walk - q);
      }
      seen.add(Math.sign(gamma - 0.5));
      display.innerHTML = `<div class="curve">${curves([exact, sample], ['Gradiente exato', 'REINFORCE'])}</div>
      <p>Chance de caminhar após 40 atualizações · Exata ${pct(exact.at(-1))} · Amostrada ${pct(sample.at(-1))}</p>
      <p>O eixo horizontal conta passos de 0 a 40. As amostras deste gráfico usam um gerador local. O notebook usa o gerador do Python, com trajetórias próprias.</p>`;
      ready = seen.has(-1) && seen.has(1);
    } else if (report) {
      const mode = val('mode'),
        run = report[mode],
        frame = run.trace[values[0] / 10];
      const cue = ['paired', 'shortcut'].includes(mode) ? values[1] : 0;
      if (el('[name=cue]')) el('[name=cue]').disabled = mode === 'noisy';
      display.innerHTML = results(run, frame, mode, cue, val('split'));
      seen.add(mode);
      status.textContent = engine + ' · ' + modes[mode];
      ready =
        ch.id === 'treino'
          ? seen.has('linear') && seen.has('clean')
          : seen.has('paired') && seen.has('shortcut') && seen.has('noisy');
    }
  }
  const dispose = () => {
    worker?.terminate();
    clearTimeout(timer);
  };
  el('.torch-controls').oninput = () => {
    changed = true;
    draw();
  };
  if (isRun || ch.id === 'tensores') {
    status.textContent = 'Lendo os dados do experimento…';
    fetch(import.meta.env.BASE_URL + 'torch-reference.json')
      .then((r) => r.json())
      .then((data) => {
        if (!validReport(data)) throw Error();
        reference = data;
        if (!report) {
          report = data;
          status.textContent = '';
          draw();
        }
      })
      .catch(() => (status.textContent = 'Falha ao carregar os dados. Recarregue a página.'));
  } else draw();
  if (isRun) {
    const run = el('[data-replay]');
    function finish() {
      dispose();
      run.disabled = false;
    }
    el('[data-reference]').onclick = () => {
      if (reference) {
        finish();
        report = reference;
        engine = 'PyTorch 2.8';
        draw();
      }
    };
    run.onclick = () => {
      const mode = val('mode');
      run.disabled = true;
      status.textContent = 'Treinando em Python local…';
      worker = new Worker(new URL('./python-worker.js', import.meta.url), { type: 'module' });
      function fail() {
        finish();
        status.textContent = 'O treino não terminou. Tente novamente.';
      }
      timer = setTimeout(fail, 60000);
      worker.onerror = fail;
      worker.onmessage = ({ data }) => {
        if (data.type === 'error') fail();
        if (data.type === 'done') {
          finish();
          report = { ...reference, [mode]: JSON.parse(data.results) };
          engine = 'Python manual em ' + modes[mode] + ' · Demais condições em PyTorch';
          el('[name=mode]').value = mode;
          draw();
        }
      };
      worker.postMessage({ code: source, runtime: pythonRuntimeUrl(), config: { mode } });
    };
    el('[type=file]').onchange = async (e) => {
      const file = e.target.files[0];
      if (!file) return;
      try {
        if (file.size > 2000000) throw Error();
        const data = JSON.parse(await file.text());
        if (!validReport(data)) throw Error();
        finish();
        report = data;
        engine = 'Relatório importado';
        draw();
      } catch {
        status.textContent =
          'Use jornada.json com as cinco condições, seis unidades e 100 épocas, salvo pelo notebook.';
      }
    };
  }
  const requirement = {
    tensores: 'Varie o tamanho do lote.',
    autograd: 'Altere a entrada, o peso ou o alvo.',
    treino: 'Compare as duas condições de treino.',
    refino: 'Inspecione as três condições de dados.',
    reforco: 'Explore descontos abaixo e acima de 0,5.',
    raciocinio: 'Corrija a cadeia até que todos os passos sejam válidos.',
  };
  return {
    ready: () => ready && valChecked(),
    get requirement() {
      return !ready ? requirement[ch.id] : 'Resolva a questão sobre o código antes de continuar.';
    },
    dispose,
  };
}
