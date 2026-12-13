import { run } from './perceptron.js';
const t = String.raw;
const cases = [
  [[], [0, 0, 0]],
  [[[2, 1, 0]], [-2, -1, -1]],
  [[[-1, 3, 1]], [0, 0, 0]],
  [
    [
      [0, 0, 0],
      [2, 3, 1],
    ],
    [2, 3, 0],
  ],
  [
    [
      [2, 1, 0],
      [1, 1, 1],
      [2, 1, 0],
    ],
    [-1, 0, 0],
  ],
];
for (const task of ['centro', 'deslocada', 'xor']) {
  const frames = run({ task, noise: 0, epochs: 1 }, 19, true).slice(1, 7);
  cases.push([frames.map(({ p }) => [p.x, p.y, p.label]), frames.at(-1).w]);
}
export const practiceRows = [
  [2, 1, 0],
  [1, 1, 1],
  [2, 1, 0],
];
export const project = {
  blank: true,
  args: ['dados', 'indice'],
  task: 'Implemente uma época sem usar bibliotecas. A lista dados contém linhas [x, y, alvo], com alvo 0 ou 1. Inicie os pesos u, v e o viés b em zero. Para cada linha, use 1 se a nota for pelo menos zero e 0 caso contrário. Atualize os três parâmetros com o mesmo erro e passo unitário. Devolva o parâmetro final escolhido pelo índice 0 para u, 1 para v ou 2 para b. A lista pode estar vazia. Os testes chamam sua função separadamente para cada parâmetro.',
  hints: [
    'Calcule o erro uma vez por linha, antes de atualizar qualquer peso. Verifique o empate e a lista vazia.',
  ],
  cases: [],
  extra: cases.flatMap(([rows]) => [0, 1, 2].map((i) => [rows, i])),
  extraAnswer: cases.flatMap(([, target]) => target),
  code: [
    ['u = 0', 'Inicie o peso horizontal. A primeira nota não pode depender de treinos anteriores.', t`u_0=0`],
    ['v = 0', 'Inicie o peso vertical. Usar o mesmo nome de u confundiria as duas medidas.', t`v_0=0`],
    ['b = 0', 'Zere o deslocamento antes do laço. Zerar dentro dele apagaria o viés aprendido.', t`b_0=0`],
    [
      'for linha in dados:',
      'Visite as linhas em ordem uma única vez. Para N linhas, o número de passos cresce proporcionalmente a N.',
      t`k=0,\ldots,N-1`,
    ],
    [
      '    x = linha[0]',
      'Leia a primeira coluna. Um índice incorreto liga o peso a outra medida.',
      t`x=X_{k,0}`,
    ],
    [
      '    y = linha[1]',
      'Leia a segunda coluna. A terceira contém a resposta e não deve entrar na previsão.',
      t`y=X_{k,1}`,
    ],
    ['    nota = u * x + v * y + b', 'Some os produtos e acrescente o viés uma única vez.', t`z=ux+vy+b`],
    [
      '    palpite = 0',
      'Reinicie o palpite a cada linha. Conservar o anterior alteraria o ramo negativo.',
      t`p\gets 0`,
    ],
    ['    if nota >= 0:', 'Verifique o limiar, incluindo a igualdade para o estado inicial.', t`z\ge0`],
    ['        palpite = 1', 'O recuo extra restringe esta alteração ao caso não negativo.', t`p\gets 1`],
    [
      '    erro = linha[2] - palpite',
      'Agora consulte a etiqueta. Mantemos o mesmo erro para as três mudanças.',
      t`e=X_{k,2}-p`,
    ],
    [
      '    u = u + erro * x',
      'Atualize o peso associado à primeira medida. Trocar x e y mudaria a direção.',
      t`u\gets u+ex`,
    ],
    ['    v = v + erro * y', 'Aplique o mesmo erro à segunda medida, sem recalcular a nota.', t`v\gets v+ey`],
    [
      '    b = b + erro',
      'A entrada do viés é sempre 1. Sem o termo, a fronteira fica presa à origem quando os pesos não são ambos zero.',
      t`b\gets b+e`,
    ],
    [
      'if indice == 0:',
      'Depois de percorrer todas as linhas, consulte o parâmetro solicitado. == testa igualdade.',
      t`i=0`,
    ],
    ['    return u', 'Devolva o primeiro peso se o índice for zero.', t`u`],
    ['if indice == 1:', 'O caso zero já saiu da função. Separe o segundo peso.', t`i=1`],
    ['    return v', 'Entregue o peso vertical.', t`v`],
    [
      'return b',
      'Pelo contrato resta somente o índice 2. Um programa geral também validaria o índice recebido.',
      t`b`,
    ],
  ],
};
