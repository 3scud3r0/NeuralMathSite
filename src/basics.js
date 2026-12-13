import { codeEditor, bindEditor } from './python-editor.js';

const repeat = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
const format = (v) => Number(v.toFixed(3)).toLocaleString('pt-BR');
const label = (x, y, text) =>
  `<text x="${x}" y="${y}" fill="#e6ebff" font-size="13" text-anchor="middle">${text}</text>`;
const line = (x, y, a, b, color = '#687398') =>
  `<line x1="${x}" y1="${y}" x2="${a}" y2="${b}" stroke="${color}" stroke-width="2"/>`;
const dot = (x, y) => `<circle cx="${x}" cy="${y}" r="5" fill="#ffcc75"/>`;
export const basics = [
  {
    title: 'Partes e porcentagens',
    tab: 'Frações',
    intro:
      'Você ensinou um aplicativo a reconhecer frutas. Ele acertou três de quatro fotos. Como comparar esse resultado com o de alguém que usou mais fotos?',
    controls: [
      ['Fotos por grupo', 1, 10, 4],
      ['Acertos por grupo', 0, 10, 3],
      ['Grupos iguais', 1, 4, 2],
    ],
    draw: (n, h, g) => [
      repeat(g, (i) =>
        repeat(
          n,
          (j) =>
            `<rect x="${180 - 15 * n + j * 30}" y="${88 - 18 * g + i * 36}" width="24" height="26" rx="5" fill="${j < h ? '#61ead2' : '#555887'}"/>`,
        ),
      ) + label(180, 201, h * g + ' acertos em ' + n * g + ' fotos'),
      format((h / n) * 100) + '% de acertos',
    ],
    task: 'Os retângulos verdes são os acertos. Duplique o número de grupos mantendo a mesma quantidade de fotos e acertos por grupo. A porcentagem muda?',
    example:
      'Três acertos em quatro fotos dão 3 ÷ 4 = 0,75. Em dois grupos iguais são 6 ÷ 8 = 0,75. Multiplicar por 100 expressa o mesmo resultado em cada cem fotos, ou seja, 75%.',
    formula: String.raw`p=\frac{a}{n},\quad \text{porcentagem}=100p\,\%`,
    key: 'a conta acertos e n conta todas as fotos, com n maior que zero. p é a proporção de acertos, também conhecida como acurácia.',
    source: 'acertos = 3\ntotal = 4\np = acertos / total\nprint(p, 100 * p, "%")',
    gate: [
      'Um modelo acerta 9 de 12 exemplos. Qual a porcentagem? Digite só o número.',
      75,
      'Calcule 9 dividido por 12 e multiplique por cem.',
      '9/12 = 3/4 = 0,75. Multiplique por 100 para obter 75%.',
    ],
  },
  {
    title: 'Da entrada à previsão',
    tab: 'Funções',
    intro:
      'Um entregador cobra uma tarifa fixa mais um valor por quilômetro. Se você souber a distância, consegue prever o preço. Como mudar o preço de todas as corridas de uma vez?',
    controls: [
      ['Quilômetros', 0, 5, 2],
      ['Preço por km', 0, 3, 2],
      ['Tarifa fixa', 0, 4, 3],
    ],
    draw: (x, w, b) => [
      line(35, 185, 330, 185) +
        line(35, 12, 35, 185) +
        repeat(6, (i) => label(35 + 56 * i, 205, i)) +
        repeat(5, (i) => label(19, 189 - i * 40, 5 * i)) +
        line(35, 185 - 8 * b, 315, 185 - 8 * (b + 5 * w), '#79e7e2') +
        line(35 + x * 56, 185, 35 + x * 56, 185 - 8 * (b + x * w), '#b399ff') +
        dot(35 + x * 56, 185 - 8 * (b + x * w)),
      'Preço de R$ ' + (b + x * w),
    ],
    task: 'Leia a distância na horizontal e o preço na vertical. Zere a distância e altere a tarifa. Depois aumente a distância em uma unidade e observe quanto o preço cresce.',
    example:
      'Com 2 km a R$ 2 por km, a parte variável vale 2 × 2 = 4. Some a tarifa fixa de R$ 3 para obter R$ 7. Com 3 km o preço passa a 2 × 3 + 3 = 9. O acréscimo é 2.',
    formula: String.raw`f(x)=wx+b`,
    key: 'f dá uma saída para cada entrada x. w mede o acréscimo por unidade e b é a saída em zero. Um neurônio também calcula uma soma assim. Durante o treino, ajustamos w e b a partir de exemplos.',
    source: 'def preco(x, w, b):\n    return w * x + b\n\nfor km in range(6):\n    print(km, preco(km, 2, 3))',
    gate: [
      'A tarifa fixa é 2. Uma corrida de 3 km custa 14. Qual foi o preço por quilômetro?',
      4,
      'Retire a parcela fixa antes de dividir.',
      '14 − 2 = 12. Dividir 12 por 3 dá 4 por km.',
    ],
  },
  {
    title: 'Dobrar e desfazer',
    tab: 'Potências',
    intro:
      'A cada rodada, cada pessoa de uma corrente convida duas novas pessoas. Começando com uma pessoa, quantas chegam na terceira rodada? E se você souber o número de convidados e quiser descobrir a rodada?',
    controls: [['Rodada', 0, 6, 3]],
    draw: (n) => [
      repeat(
        7,
        (i) =>
          `<rect x="${23 + i * 46}" y="${177 - 2 ** i * 2.25}" width="32" height="${2 ** i * 2.25}" rx="2" fill="${i === n ? '#ffcc75' : '#8883ec'}"/>` +
          label(39 + i * 46, 168 - 2 ** i * 2.25, 2 ** i) +
          label(39 + i * 46, 199, i),
      ),
      2 ** n + ' na rodada ' + n,
    ],
    task: 'Avance uma rodada por vez. Observe quantas vezes é preciso dobrar 1 para chegar a 32 e quantas vezes é preciso dividir 32 por 2 para voltar a 1.',
    example:
      'Na rodada zero temos 1. Depois surgem 2, 2 × 2 = 4 e 2 × 2 × 2 = 8. Escrevemos 2³ = 8. A pergunta inversa é “qual expoente de 2 resulta em 8?”. A resposta é o logaritmo de 8 na base 2, igual a 3.',
    formula: String.raw`2^t=n\quad\Longleftrightarrow\quad \log_2 n=t`,
    key: 't conta rodadas, 2 é a base e n é o resultado positivo. A seta dupla diz que as duas afirmações são equivalentes. Para voltar uma rodada, divida por dois. De 1 passamos para 1/2, depois 1/4. Assim, 2⁻¹ = 1/2 e 2⁻² = 1/4. Em geral, 2ⁿ × 2⁻ⁿ = 2⁰ = 1 e dividir por 2ⁿ dá 2⁻ⁿ = 1/2ⁿ. Nas perdas, o logaritmo transforma produtos em somas porque multiplicar potências de uma base soma seus expoentes.',
    source: 'import math\nfor t in range(7):\n    n = 2 ** t\n    print(t, n, math.log2(n))',
    gate: [
      'Uma classificação correta recebeu chance 1/16. Quantos bits custa essa previsão, usando o negativo do logaritmo de base 2?',
      4,
      'Procure o expoente negativo que produz 1/16. Depois troque o sinal.',
      '16 = 2⁴ e 1/16 = 2⁻⁴. Logo −log₂(1/16) = −(−4) = 4.',
    ],
  },
  {
    title: 'Média e dispersão',
    tab: 'Estatística',
    intro:
      'Dois sensores podem dar a mesma leitura média e ainda assim um deles oscilar muito mais. Qual dos dois oferece medições mais consistentes?',
    controls: [
      ['Leitura A', 0, 10, 2],
      ['Leitura B', 0, 10, 4],
      ['Leitura C', 0, 10, 6],
    ],
    draw: (...xs) => {
      const m = xs.reduce((s, x) => s + x, 0) / 3;
      const v = xs.reduce((s, x) => s + (x - m) ** 2, 0) / 3;
      return [
        line(30, 175, 330, 175) +
          repeat(11, (i) => label(30 + 30 * i, 198, i)) +
          line(30 + 30 * m, 17, 30 + 30 * m, 175, '#61ead2') +
          repeat(
            3,
            (i) =>
              line(30 + 30 * xs[i], 43 + 44 * i, 30 + 30 * m, 43 + 44 * i, '#aea8ff') +
              dot(30 + 30 * xs[i], 43 + 44 * i),
          ),
        'Média ' + format(m) + ' · variância ' + format(v),
      ];
    },
    task: 'A linha verde indica a média. Partindo de 2, 4 e 6, passe para 1, 4 e 7. Observe as distâncias horizontais. O que mudou mesmo com a média no mesmo lugar?',
    example:
      'Some 2 + 4 + 6 = 12. Divida por 3 para obter a média 4. Os desvios são −2, 0 e 2. Somam zero mesmo com oscilações. Seus quadrados são 4, 0 e 4. A média dos quadrados é 8/3, cerca de 2,667. A raiz quadrada dá o desvio padrão, cerca de 1,633.',
    formula: String.raw`\mu=\frac1n\sum_{i=1}^n x_i,\quad \sigma^2=\frac1n\sum_{i=1}^n(x_i-\mu)^2`,
    key: 'Cada x com índice i é uma leitura. Σ manda somar as n leituras indicadas. μ é a média, σ² é a variância e σ é o desvio padrão. Aqui descrevemos o conjunto inteiro. Para estimar sem viés a variância de uma população com amostras independentes e mesma distribuição, usamos n − 1 no divisor com n maior que 1.',
    source:
      'from statistics import mean, pvariance, pstdev\nx = [2, 4, 6]\nprint(mean(x), pvariance(x), pstdev(x))',
    gate: [
      'Para as leituras 1 e 5, qual é a variância do conjunto inteiro?',
      4,
      'Encontre o ponto central. Eleve os dois desvios ao quadrado antes de fazer a média.',
      'A média é (1 + 5)/2 = 3. Os desvios são −2 e 2. A variância é (4 + 4)/2 = 4.',
    ],
  },
];

export function basicsMarkup(index, done) {
  const b = basics[index];
  return `<div class="hero"><div class="eyebrow">MATEMÁTICA DO ZERO · ${index + 1} DE 4</div><h1>${b.title}</h1><p>${b.intro}</p></div>
    <div class="scene-tabs">${basics.map((v, i) => `<a href="#/base-${i}" class="secondary-button" ${i === index ? 'aria-current="page"' : ''}>${done.includes(i) ? '✓ ' : ''}${v.tab}</a>`).join('')}</div>
    <section class="learning-card field-guide">
      <h2>Experimente</h2><p>${b.task}</p>
      <div class="lab-content"><div class="plot-frame"><div class="plot"></div><strong class="base-read"></strong></div>
      <div class="spatial-fields basic-fields">${b.controls.map(([name, min, max, value]) => `<label>${name}<output></output><input type="range" min="${min}" max="${max}" value="${value}" aria-label="${name}"></label>`).join('')}</div></div>
      <h2>Do exemplo à regra</h2><p>${b.example}</p>$$${b.formula}$$<p>${b.key}</p>
      ${codeEditor(b.source)}
      <form class="prep-question"><label class="gym-field">${b.gate[0]}<input name="response" inputmode="decimal" required></label>
        <button class="primary-button">Conferir resposta</button><p role="status">${done.includes(index) ? 'Etapa concluída.' : ''}</p>
        <details><summary>Gabarito</summary><p>${b.gate[3]}</p></details>
      </form>
      <a class="secondary-button" href="#/${index < 3 ? 'base-' + (index + 1) : 'preparacao'}">Continuar para ${basics[index + 1]?.tab ?? 'Python'} →</a>
    </section>`;
}

export function bindBasics(root, index, done, save, parse) {
  const b = basics[index];
  const inputs = [...root.querySelectorAll('.basic-fields input')];
  function draw() {
    if (!index) inputs[1].max = inputs[0].value;
    inputs.forEach((input) => (input.previousElementSibling.value = input.value));
    const [svg, result] = b.draw(...inputs.map((el) => el.valueAsNumber));
    root.querySelector('.plot').innerHTML = `<svg viewBox="0 0 360 220" role="img" aria-label="${result}">${svg}</svg>`;
    root.querySelector('.base-read').textContent = result;
  }
  inputs.forEach((input) => (input.oninput = draw));
  draw();
  const form = root.querySelector('form');
  form.onsubmit = (e) => {
    e.preventDefault();
    const correct = parse(form.elements.response.value) === b.gate[1];
    form.querySelector('[role=status]').textContent = correct ? 'Correto! ' + b.gate[3] : b.gate[2];
    if (correct && !done.includes(index)) {
      done.push(index);
      save();
      root.querySelector('[aria-current]').prepend('✓ ');
    }
  };
  return bindEditor(root, { source: b.source, filename: 'fundamentos-' + index + '.py' });
}
