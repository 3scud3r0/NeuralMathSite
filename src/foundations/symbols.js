import katex from 'katex';
const t = String.raw;
const i = [
  'i',
  'O índice identifica a posição, começando em zero. O último endereço válido é o comprimento menos um.',
  'indices',
];
const x = [t`x_i`, 'A medida na posição i da lista x. A medida pode ter sinal negativo.', 'indices'];
const total = [
  t`\sum_{i=0}^{n-1}`,
  'Acumule uma parcela para cada índice do zero ao anterior a n. Se n for zero, a soma vazia vale zero.',
  'acumular',
];
const add = ['+', 'Adicione a parcela seguinte ao total anterior.', 'somar'];
const multiply = [
  t`\cdot`,
  'Multiplique os dois números vizinhos. Um peso de zero elimina a contribuição correspondente.',
  'grupos',
];
const equal = [
  '=',
  'Os dois lados representam o mesmo número. Em código, a atribuição e o teste de igualdade são operações diferentes.',
  'nomes',
];
const bias = ['b', 'Uma parcela fixa por linha, mesmo quando todas as entradas são nulas.', 'linhas'];
const weight = [
  'w_i',
  'O peso que corresponde à medida i. Inverter apenas os pesos pode mudar a nota.',
  'pares',
];
const z = [
  'z',
  'A nota antes de aplicar a regra de decisão. Na aula de correção, há uma só medida.',
  'linhas',
];
const definitions = {
  decimos: [
    [t`\frac{d}{10}`, 'O primeiro algarismo representa d partes de tamanho um décimo.', 'fracao'],
    add,
    [t`\frac{c}{100}`, 'O segundo representa c partes de tamanho um centésimo.', 'dividir'],
    equal,
    [t`\frac{10d+c}{100}`, 'Uma coluna inteira ocupa dez dos cem espaços.', 'grupos'],
  ],
  nomes: [
    ['s_2', 'Saldo no segundo instante. O número pequeno indica tempo, e não uma multiplicação.', 'programa'],
    equal,
    ['s_1', 'Saldo no fim da primeira mudança.', 'somar'],
    ['-', 'Retroceda na reta numérica.', 'subtrair'],
    ['f', 'Quantidade de caixas enviadas.', 'contar'],
  ],
  decisao: [
    ['x', 'Leitura que entra na comparação.', 'nomes'],
    [t`\ge`, 'Maior ou igual inclui o empate.', 'decisao'],
    ['l', 'Limite escolhido antes de testar a leitura.', 'nomes'],
    [
      t`\iff`,
      'A regra vale nos dois sentidos. Subtraia o mesmo limite dos dois lados ou some-o de volta.',
      'subtrair',
    ],
    [t`x-l\ge0`, 'A diferença tem sinal positivo ou é zero.', 'subtrair'],
  ],
  indices: [
    ['0', 'Primeiro endereço do recorte estudado.', 'contar'],
    [t`\le`, 'O extremo da esquerda é permitido.', 'decisao'],
    i,
    ['<', 'O extremo direito fica de fora.', 'decisao'],
    [
      'n',
      'Quantidade de itens. Quando n vale zero não existe índice que satisfaça as duas condições.',
      'contar',
    ],
  ],
  acumular: [
    ['S_n', 'Saldo após n adições. A posição inferior marca quantos itens já entraram.', 'nomes'],
    equal,
    total,
    x,
  ],
  pares: [
    ['x', 'Lista de n entradas reais.', 'indices'],
    [
      t`\cdot`,
      'Entre dois vetores reais, forme pares e some os produtos. O resultado é um escalar.',
      'pares',
    ],
    ['w', 'Lista de n pesos, na mesma ordem das medidas.', 'indices'],
    equal,
    total,
    x,
    multiply,
    weight,
  ],
  linhas: [
    ['z_r', 'Nota da linha r. Cada linha produz uma única nota.', 'linhas'],
    equal,
    total,
    ['X_{r,i}', 'Leia primeiro a linha r e depois a coluna i. A tabela tem m linhas e n colunas.', 'indices'],
    multiply,
    weight,
    add,
    bias,
  ],
  correcao: [
    ["w'", 'Peso após uma única observação. A marca distingue o novo valor do antigo.', 'nomes'],
    equal,
    ['w', 'Peso antes da atualização.', 'pares'],
    add,
    ['(y-', 'Comece pelo alvo y e subtraia o palpite.', 'subtrair'],
    ['H_0(', 'Função que devolve 1 quando a nota é pelo menos zero e 0 no outro caso.', 'decisao'],
    z,
    ['))', 'Feche a decisão e o cálculo do erro antes da multiplicação.', 'nomes'],
    multiply,
    [
      'x',
      'A medida observada. Multiplicar o erro por ela determina a direção e o tamanho da correção.',
      'grupos',
    ],
  ],
};
export function parts(id) {
  return definitions[id] ?? [];
}
export function bindSymbols(host, unit, graph) {
  const atoms = parts(unit.id);
  if (!atoms.length) return;
  host.innerHTML =
    '<h3>Leia a expressão por partes</h3><div class="nm-atoms">' +
    atoms
      .map(
        ([tex, meaning], j) =>
          '<button type="button" aria-label="' +
          meaning +
          '" data-atom="' +
          j +
          '">' +
          katex.renderToString(tex) +
          '</button>',
      )
      .join('') +
    '</div><div class="nm-tip" aria-live="polite"></div>';
  const buttons = host.querySelectorAll('button');
  for (const b of buttons)
    b.onclick = () => {
      const [, meaning, id] = atoms[Number(b.dataset.atom)];
      for (const key of buttons) key.setAttribute('aria-pressed', String(b === key));
      host.lastElementChild.innerHTML =
        '<p>' + meaning + '</p><a href="#/mapa/' + id + '">Explorar · ' + graph.get(id).title + ' →</a>';
    };
  buttons[0].click();
}
