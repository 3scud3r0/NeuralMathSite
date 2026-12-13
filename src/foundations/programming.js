const t = String.raw;
const intro = [
  'Python 3.12 · números, atribuição e listas',
  'https://github.com/python/cpython/blob/3.12/Doc/tutorial/introduction.rst',
];
const flow = [
  'Python 3.12 · condições, laços e range',
  'https://github.com/python/cpython/blob/3.12/Doc/tutorial/controlflow.rst',
];
const dotRef = [
  'NumPy 2.2 · produto entre vetores',
  'https://github.com/numpy/numpy/blob/v2.2.0/numpy/_core/multiarray.py#L762-L800',
];
const digit = (name, value) => [name, 0, 9, value];
const signed = (name, value) => [name, -5, 5, value];
const serial = (a, b, c, n) => [a, b, c].slice(0, n);
export const programming = {
  decimos: {
    requires: ['fracao', 'programa'],
    reference: intro,
    question: 'Quanto vale a segunda casa depois da vírgula?',
    intro:
      'Um sensor grava partes de um litro. A barra inteira representa um litro, cada coluna um décimo e cada quadradinho um centésimo. Quanto líquido aparece na leitura?',
    aim: 'Relacionar fração, escrita decimal e porcentagem, distinguindo o valor exato da representação em máquina.',
    controls: [digit('Décimos', 3), digit('Centésimos adicionais', 5)],
    args: ['d', 'c'],
    calc: (d, c) => (10 * d + c) / 100,
    try: 'Troque 3 décimos e 5 centésimos por 5 décimos e 3 centésimos. Qual algarismo vale dez vezes mais por unidade?',
    hand: 'Três colunas têm 3 × 10 = 30 quadrados. Com mais 5 são 35 de 100. Escrevemos 0,35 litro. Isso equivale a 35% de um litro.',
    proof: [
      [
        'Usar a mesma parte',
        'Dividir cada décimo em dez pedaços iguais multiplica por dez as contagens de cima e de baixo. A quantidade original não muda.',
        t`\frac{3}{10}=\frac{3\cdot10}{10\cdot10}=\frac{30}{100}`,
      ],
      [
        'Ler as posições',
        'd conta décimos e c conta centésimos adicionais. Ambos são algarismos de zero a nove. Agora as parcelas têm a mesma unidade.',
        t`\frac d{10}+\frac c{100}=\frac{10d}{100}+\frac c{100}=\frac{10d+c}{100}`,
      ],
      [
        'Interpretar o símbolo %',
        'Por cento significa por cem. Se p é a quantidade de quadradinhos, multiplicar a fração por cem recupera o número a escrever antes de %. A unidade de referência importa.',
        t`p\%=\frac{p}{100},\qquad 100\cdot\frac{35}{100}=35`,
      ],
    ],
    limit:
      'Na escrita decimal, 0,10 e 0,1 representam o mesmo número. Em Python, 0.1 usa ponto. Com k casas em base dois só representamos frações com denominador 2 elevado a k antes da simplificação. Um décimo tem o fator cinco no denominador e exige aproximação.',
    application:
      'Uma taxa de acertos de 0,35 corresponde a 35%. Mudar de 35% para 40% acrescenta cinco pontos percentuais.',
    task: 'Receba dois algarismos d e c e devolva a fração do litro, em litros. Use / para dividir.',
    hints: ['Conte primeiro os quadradinhos, depois divida por cem.'],
    code: [
      [
        'partes = 10 * d + c',
        'Cada coluna vale dez quadrados. Sem o fator dez, as duas posições teriam o mesmo peso.',
        t`p=10d+c`,
      ],
      ['return partes / 100', 'Converta para litros. // descartaria a parte fracionária.', t`p/100`],
    ],
    cases: [
      [0, 0],
      [0, 5],
      [5, 0],
      [9, 9],
      [3, 5],
    ],
    exercise: (n) => [
      'Com ' + n + ' décimos e 2 centésimos, quantos centésimos há?',
      10 * n + 2,
      'Multiplique ' + n + ' por dez e acrescente duas unidades.',
    ],
    transfer: (n) => [
      'Em 100 imagens, ' + (10 * n + 1) + ' foram aceitas. Qual é a fração em escrita decimal?',
      (10 * n + 1) / 100,
      'Divida o número aceito por cem. Escreva dois algarismos depois da vírgula.',
    ],
  },
  nomes: {
    requires: ['programa', 'subtrair'],
    reference: intro,
    question: 'Por que o saldo antigo continua disponível?',
    intro:
      'Um robô começa o turno com algumas caixas. Ele recebe mais caixas e depois despacha parte delas. Guarde o saldo inicial para poder conferir a mudança.',
    aim: 'Distinguir variável, constante, expressão, igualdade e atribuição em uma sequência de instruções.',
    controls: [digit('Início', 3), digit('Entrada', 4), digit('Saída', 2)],
    args: ['inicio', 'entrada', 'saida'],
    calc: (a, b, c) => a + b - c,
    try: 'Aumente a entrada e a saída em uma unidade cada. Compare o saldo intermediário e o final.',
    hand: 'Com 3 caixas e 4 recebidas chegamos a 7. Ao enviar 2 restam 5. Se enviarmos mais do que há, o saldo negativo representa uma dívida de caixas.',
    proof: [
      [
        'Nomear um valor',
        'A variável s acompanha o saldo. O índice embaixo marca o momento. O número 3 é uma constante neste exemplo. A expressão a + e pede uma soma dos valores inicial e recebido.',
        t`s_0=a=3,\quad s_1=s_0+e=3+4=7`,
      ],
      [
        'Substituir preservando a igualdade',
        'Como s₁ e a + e valem o mesmo, qualquer um pode ocupar o lugar do outro nesta subtração. f indica a saída.',
        t`s_2=s_1-f=(a+e)-f=(3+4)-2=5`,
      ],
      [
        'Distinguir o instante',
        'Na matemática escrever s = s + 1 exigiria, subtraindo s dos dois lados, que 0 = 1. No Python a direita usa o valor anterior e = associa o nome ao novo valor. == compara dois valores.',
        t`s_{\rm novo}=s_{\rm antigo}+1`,
      ],
    ],
    limit:
      'Um nome usado antes de receber um valor local pode gerar UnboundLocalError. Atribuir outro inteiro a um nome preserva os demais nomes. Listas mutáveis compartilhadas exigem cuidado adicional.',
    application:
      'Durante o treino, o mesmo nome pode apontar para o peso atualizado. Para medir uma mudança, registre também o valor anterior.',
    task: 'Receba três inteiros. Use o nome saldo para acompanhar as duas mudanças e devolva o saldo final.',
    hints: ['Execute na ordem de leitura. O lado direito usa o saldo anterior.'],
    code: [
      [
        'saldo = inicio',
        'Associe saldo ao inteiro inicial. Sem essa linha a primeira soma usa um nome indefinido.',
        t`s_0=a`,
      ],
      [
        'saldo = saldo + entrada',
        'Leia a associação anterior e grave o total. inicio continua disponível.',
        t`s_1=s_0+e`,
      ],
      [
        'saldo = saldo - saida',
        'Desconte o envio. Inverter a subtração inverteria o sinal do saldo.',
        t`s_2=s_1-f`,
      ],
      ['return saldo', 'Devolva o resultado. Retornar inicio descartaria as duas mudanças.', t`s_2`],
    ],
    cases: [
      [0, 0, 0],
      [3, 4, 2],
      [1, 1, 7],
      [8, 0, 2],
      [0, 5, 0],
    ],
    exercise: (n) => [
      'Um saldo ' + n + ' recebe 2 e perde 5. Quanto fica?',
      n - 3,
      'Depois da entrada há ' + (n + 2) + '. Desconte cinco.',
    ],
    transfer: (n) => [
      'Um peso termina em ' + n + ' após receber 3 e perder 1. Qual era o peso inicial?',
      n - 2,
      'Desfaça a última mudança somando um. Desfaça a primeira subtraindo três.',
    ],
  },
  decisao: {
    requires: ['nomes'],
    reference: flow,
    question: 'O que acontece exatamente no limite?',
    intro:
      'Um alarme dispara quando a leitura atinge um limite. Envie um sinal de um quando disparar e zero quando ficar em silêncio. Precisamos decidir também o que fazer no empate.',
    aim: 'Traduzir uma desigualdade em dois caminhos de execução e testar a fronteira.',
    controls: [signed('Leitura', 2), signed('Limite', 2)],
    args: ['x', 'limite'],
    calc: (x, l) => Number(x >= l),
    try: 'Fixe o limite em 2. Teste as leituras 1, 2 e 3. Qual delas distingue maior de maior ou igual?',
    hand: 'Para o limite 2, a leitura 1 fica abaixo, então enviamos 0. A leitura 2 empata e envia 1. A leitura 3 também envia 1.',
    proof: [
      [
        'Ordenar',
        'Na reta, x ≥ l significa x à direita do limite l ou exatamente sobre ele. Tirar l dos dois lados desloca os dois pontos igualmente.',
        t`x\ge l\iff x-l\ge l-l\iff x-l\ge0`,
      ],
      [
        'Definir a função por partes',
        'Uma função dá uma saída para cada entrada admitida. Com limite fixo, H recebe um número real e entrega um dos sinais 0 ou 1. A chave separa os casos.',
        t`H_l(x)=\begin{cases}1& x\ge l\\0&x<l\end{cases}`,
      ],
      [
        'Verificar cobertura',
        'Dois números reais admitem exatamente uma das relações menor, igual ou maior. Juntar igual a maior deixa dois casos disjuntos que cobrem toda a entrada.',
        t`x<l\quad\text{ou}\quad x\ge l`,
      ],
    ],
    limit:
      'Trocar >= por > altera o empate. Os sinais são decisões discretas. Um sinal 1 sozinho não informa a probabilidade de acerto.',
    application:
      'O perceptron compara uma soma com um limite. O treinamento precisa usar a mesma regra de empate adotada na avaliação.',
    task: 'Use if para executar o bloco recuado só quando a comparação for verdadeira. Devolva o inteiro 1 ou 0, conforme a regra do alarme.',
    hints: ['Teste o empate. Use uma linha return para cada saída.'],
    code: [
      [
        'if x >= limite:',
        'A comparação produz True ou False, valores do tipo bool. A primeira opção entra no bloco. Com > perderíamos o empate.',
        t`x\ge l`,
      ],
      [
        '    return 1',
        'Os quatro espaços extras colocam esta saída dentro do if. return encerra a função imediatamente.',
        t`H=1`,
      ],
      [
        'return 0',
        'Esta linha só é alcançada se o teste falhar. Sem ela a chamada poderia terminar sem número.',
        t`H=0`,
      ],
    ],
    cases: [
      [-1, 0],
      [0, 0],
      [3, 2],
      [-3, -3],
      [-4, -2],
    ],
    exercise: (n) => [
      'Limite ' + n + ' e leitura ' + n + '. Qual sinal sai?',
      1,
      'A igualdade está incluída na condição.',
    ],
    transfer: (n) => [
      'Usando valores inteiros, qual é a maior leitura silenciosa com limite ' + n + '?',
      n - 1,
      'Precisamos ficar estritamente abaixo do limite. Volte uma unidade na reta.',
    ],
  },

  indices: {
    requires: ['nomes'],
    reference: intro,
    question: 'Onde está a medida que você quer ler?',
    intro:
      'Uma estação registra três temperaturas em sequência. A primeira fica a zero passos do início. Escolha uma posição e separe seu endereço do valor guardado ali.',
    aim: 'Ler sequências ordenadas, interpretar índices e delimitar o domínio da consulta.',
    controls: [signed('Primeira', 2), signed('Segunda', -1), signed('Terceira', 4), ['Índice', 0, 2, 1]],
    args: ['x', 'i'],
    input: (a, b, c, i) => [[a, b, c], i],
    calc: (a, b, c, i) => [a, b, c][i],
    try: 'Coloque 4 nas duas primeiras posições. Troque o índice de 0 para 1. O endereço muda. A saída também muda?',
    hand: 'Escreva [2, −1, 4]. Sem avançar lemos 2. Um passo nos leva a −1 e dois a 4. Três passos já ultrapassam a última posição.',
    proof: [
      [
        'Da lista ao índice',
        'x é a lista. O número i identifica a posição, contando do zero. Em Python x[i] devolve o valor. Na fórmula usamos o índice embaixo.',
        t`x_0=2,\quad x_1=-1,\quad x_2=4`,
      ],
      [
        'Encontrar o último endereço',
        'Se há n posições e começamos em zero, precisamos de n menos um avanços até a última, desde que haja pelo menos uma. A condição descreve todos os índices naturais válidos.',
        t`0\le i<n\iff 0\le i\le n-1\quad(i\text{ inteiro})`,
      ],
      [
        'Separar domínio e imagem',
        'Os endereços formam o domínio da consulta. Admitimos inteiros como contradomínio, o conjunto de saídas permitido. A imagem reúne os valores realmente alcançados. Repetições não criam novos valores na imagem.',
        t`[4,4,2]\quad\Longrightarrow\quad\{0,1,2\}\to\{4,2\}\subset\mathbb Z`,
      ],
    ],
    limit:
      'Uma lista vazia tem comprimento zero e nenhum índice válido. Python também aceita índices negativos relativos ao fim. Aqui usamos apenas posições a partir do início.',
    application:
      'Trocar duas colunas de uma base pode mudar as previsões mesmo que todas as medidas continuem presentes.',
    task: 'Receba uma lista não vazia x e um índice válido i contado do zero. Devolva o item correspondente.',
    hints: ['Os colchetes recebem o endereço. O conteúdo pode ser negativo.'],
    code: [
      [
        'valor = x[i]',
        'Acesse a posição em tempo constante para uma lista Python. x[i+1] poderia causar IndexError na última posição.',
        t`v=x_i`,
      ],
      ['return valor', 'Entregue o conteúdo. Retornar i entregaria o endereço.', t`v`],
    ],
    cases: [
      [2, -1, 4, 1],
      [3, 3, 0, 0],
      [1, 2, 4, 2],
    ],
    extra: [
      [[7], 0],
      [[2, -3, 0, -8], 3],
    ],
    extraAnswer: [7, -8],
    exercise: (n) => [
      'Em [' + n + ', 0, −2], qual é o valor no índice 0?',
      n,
      'Leia a primeira posição, sem avançar.',
    ],
    transfer: (n) => [
      'Há ' + n + ' colunas numeradas a partir de zero. Qual índice lê a última?',
      n - 1,
      'A primeira consome um lugar antes de qualquer avanço.',
    ],
  },
  acumular: {
    requires: ['indices'],
    reference: flow,
    question: 'Como somar uma fila que pode chegar vazia?',
    intro:
      'Uma estação registra ganhos e perdas de energia. Um mostrador mantém somente o saldo das leituras já processadas. Observe a sequência crescer e confira cada atualização.',
    aim: 'Programar um laço for e provar, por indução, o que o acumulador representa.',
    controls: [
      signed('Leitura 1', 3),
      signed('Leitura 2', -2),
      signed('Leitura 3', 4),
      ['Leituras recebidas', 0, 3, 3],
    ],
    args: ['x'],
    input: (...v) => [serial(...v)],
    calc: (...v) => serial(...v).reduce((s, x) => s + x, 0),
    try: 'Comece com zero leituras recebidas. Aumente uma por vez e compare a mudança do saldo com a leitura recém-incluída.',
    hand: 'Com [3, −2, 4] o mostrador parte de zero. Primeiro 0 + 3 = 3. Depois 3 + (−2) = 1. Finalmente 1 + 4 = 5.',
    proof: [
      [
        'Base da indução',
        'Queremos provar que depois de k leituras s guarda a soma das primeiras k. Para zero leituras definimos a soma vazia como zero, o valor de partida.',
        t`S_0=0`,
      ],
      [
        'Passo',
        'Admita a afirmação para k menor que n, o comprimento. O próximo valor é x de índice k. Atualizar s acrescenta exatamente esse valor. A letra grega sigma indica somar os termos com índice i do limite inferior ao superior.',
        t`S_{k+1}=S_k+x_k=\sum_{i=0}^{k-1}x_i+x_k=\sum_{i=0}^{k}x_i`,
      ],
      [
        'Conclusão',
        'A base vale e cada passo válido preserva a afirmação. Aplicando o passo até k chegar a n, temos a soma completa. Esta é uma demonstração por indução finita.',
        t`S_n=\sum_{i=0}^{n-1}x_i`,
      ],
    ],
    limit:
      'Reiniciar s dentro do laço perde a história. Para n entradas fazemos n adições e guardamos um saldo. Essa análise conta operações em escalares de tamanho limitado. Arredondamentos podem tornar a ordem importante.',
    application:
      'A perda total acumula a contribuição de cada exemplo. Uma média ainda exige dividir pela quantidade positiva de exemplos.',
    task: 'Some uma lista de inteiros de comprimento variável com for. A cada volta, for valor in x atribui a valor o próximo item. Use quatro espaços a mais para a atualização.',
    hints: ['Inicie o saldo fora do laço. Devolva o resultado depois da última repetição.'],
    code: [
      [
        's = 0',
        'A soma começa neutra. Sem um valor inicial não há saldo disponível para a lista vazia.',
        t`S_0=0`,
      ],
      [
        'for valor in x:',
        'Visite cada elemento em ordem. Ao esgotar a lista, siga para a linha sem recuo adicional.',
        t`v=x_k`,
      ],
      [
        '    s = s + valor',
        'Substitua o saldo pela soma com a leitura. Usar apenas valor apaga as anteriores.',
        t`S_{k+1}=S_k+v`,
      ],
      ['return s', 'Retorne a soma final. Recuar esta linha interromperia o laço cedo demais.', t`S_n`],
    ],
    cases: [
      [3, -2, 4, 0],
      [2, 4, 3, 1],
      [3, -5, 4, 2],
      [-1, 2, 5, 3],
    ],
    extra: [[[1, 2, 3, 4, 5]]],
    extraAnswer: [15],
    exercise: (n) => [
      'Qual o saldo de [' + n + ', −2, 1]?',
      n - 1,
      'Comece em zero, some ' + n + ', tire dois e devolva um.',
    ],
    transfer: (n) => [
      'Após ' + n + ' leituras, o saldo é 4. A próxima vale −' + n + '. Qual o novo saldo?',
      4 - n,
      'O saldo já resume o passado. Acrescente apenas a leitura nova.',
    ],
  },
  pares: {
    requires: ['acumular', 'decisao', 'grupos'],
    reference: dotRef,
    question: 'Como duas pistas podem se anular?',
    intro:
      'Uma loja estima a demanda. Cada visitante acrescenta pontos e cada devolução retira pontos. Para não trocar os efeitos, precisamos emparelhar cada contagem com o peso certo.',
    aim: 'Calcular um produto interno real com índices, explicar a hipótese de dimensão e rejeitar entradas incompatíveis.',
    controls: [signed('Entrada A', 3), signed('Entrada B', 2), signed('Peso A', 2), signed('Peso B', -3)],
    args: ['x', 'w'],
    input: (a, b, c, d) => [
      [a, b],
      [c, d],
    ],
    calc: (a, b, c, d) => a * c + b * d,
    try: 'Deixe as contribuições opostas e de mesmo tamanho. Depois troque apenas os pesos. Qual operação mantém o total, trocar uma lista ou as duas?',
    hand: 'Com medidas [3, 2] e pesos [2, −3], o primeiro par dá 3 × 2 = 6. O segundo dá 2 × (−3) = −6. A soma 6 + (−6) vale zero. Um produto com um fator negativo troca o sinal do produto das magnitudes.',
    proof: [
      [
        'Construir os pares',
        'Um vetor aqui é uma lista ordenada de números reais. x e w têm o mesmo comprimento n. O ponto no meio dos vetores pede um único número, obtido somando os produtos com o mesmo índice.',
        t`x\cdot w=\sum_{i=0}^{n-1}x_iw_i=x_0w_0+x_1w_1\quad(n=2)`,
      ],
      [
        'Conferir a simetria',
        'Em cada posição, trocar a ordem de dois números reais preserva o produto. Somar termos iguais preserva a igualdade. É permitido trocar os dois vetores inteiros.',
        t`\sum_i x_iw_i=\sum_i w_ix_i=w\cdot x`,
      ],
      [
        'Isolar uma mudança',
        'Aumente apenas a primeira entrada em h. A distributividade separa a parte antiga e a nova. Os demais termos são idênticos nas duas somas e se cancelam na subtração.',
        t`[(x_0+h)w_0+x_1w_1]-[x_0w_0+x_1w_1]=x_0w_0+hw_0-x_0w_0=hw_0`,
      ],
    ],
    limit:
      'Para [2,3] e [4] falta o segundo peso. zip sem strict=True descartaria o 3 e devolveria um par aparentemente válido. Listas vazias de mesmo tamanho produzem zero pela soma vazia. Para n pares usamos n produtos, n adições e espaço auxiliar constante em escalares.',
    application:
      'Uma camada densa repete a conta com pesos diferentes por saída. Na atenção, uma consulta e uma chave produzem uma nota de compatibilidade.',
    task: 'Implemente o produto de duas listas de mesmo comprimento, inclusive zero. Se len(x) != len(w), execute raise ValueError() dentro de um if. range(n) fornece os índices de 0 até n menos um.',
    hints: ['Confira o comprimento antes de começar. Multiplique itens do mesmo índice antes de somar.'],
    code: [
      [
        'if len(x) != len(w):',
        'Compare os comprimentos. != significa diferente. Sem a guarda um peso extra poderia ser ignorado.',
        t`|x|\ne|w|`,
      ],
      [
        '    raise ValueError()',
        'Interrompa a chamada sinalizando erro de valor. Retornar zero confundiria entrada inválida com cancelamento.',
        t`x\cdot w\text{ indefinido}`,
      ],
      [
        's = 0',
        'Antes do primeiro par a soma vazia vale zero. Outro início deslocaria as respostas.',
        t`S_0=0`,
      ],
      [
        'for i in range(len(x)):',
        'Visite apenas índices válidos. Somar um ao limite tentaria ler um par inexistente.',
        t`0\le i<n`,
      ],
      [
        '    termo = x[i] * w[i]',
        'Leia dois escalares do mesmo índice. Trocar um índice pode preservar as dimensões e corromper o pareamento.',
        t`p_i=x_iw_i`,
      ],
      [
        '    s = s + termo',
        'Incorpore o produto uma vez. Fora do laço só o último termo seria aproveitado quando houver pares.',
        t`S_{i+1}=S_i+p_i`,
      ],
      [
        'return s',
        'Saia após percorrer todos os pares. Retornar no laço entregaria apenas o primeiro produto.',
        t`S_n`,
      ],
    ],
    cases: [
      [3, 2, 2, -3],
      [1, 2, 3, 4],
      [-2, 3, -4, -2],
    ],
    extra: [
      [[], []],
      [[2], [3]],
      [
        [1, 2, 3],
        [3, -1, 4],
      ],
      [[1, 2], [4]],
      [[1], [2, 3]],
    ],
    extraAnswer: [0, 6, 13, 'ValueError', 'ValueError'],
    exercise: (n) => [
      'Qual a nota de [' + n + ', 2] com pesos [2, −1]?',
      2 * n - 2,
      'Dobre a primeira medida e retire dois.',
    ],
    transfer: (n) => [
      'Só a segunda entrada cresce ' + n + ' unidades. Seu peso é −3. Qual a variação com sinal?',
      -3 * n,
      'Os termos antigos se cancelam. Multiplique a mudança pelo peso da segunda entrada.',
    ],
  },

  linhas: {
    requires: ['pares', 'decimos'],
    reference: dotRef,
    question: 'Como usar a mesma regra para duas lojas?',
    intro:
      'Cada loja envia duas contagens. Uma tabela guarda as lojas em linhas e os tipos de contagem em colunas. Escolha a linha que precisa de uma previsão.',
    aim: 'Ler uma lista de listas, usar pesos compartilhados e distinguir o viés da contribuição de uma medida.',
    controls: [['Loja · índice', 0, 1, 0], signed('Peso A', 2), signed('Peso B', -1), signed('Viés', 1)],
    args: ['X', 'r', 'w', 'b'],
    input: (r, a, c, b) => [
      [
        [2, 1],
        [4, 3],
      ],
      r,
      [a, c],
      b,
    ],
    calc: (r, a, c, b) => (2 + 2 * r) * a + (1 + 2 * r) * c + b,
    try: 'Zere os pesos e alterne entre as lojas. Varie o viés. Depois volte a ligar apenas um peso e observe a diferença entre as notas.',
    hand: 'A primeira loja tem [2, 1]. Com pesos [2, −1] obtemos 2 × 2 = 4 e 1 × (−1) = −1. Junte 4 − 1 = 3. Some a parcela fixa de 1 e chega a 4. A segunda loja dá 4 × 2 − 3 + 1 = 6.',
    proof: [
      [
        'Ler uma matriz',
        'X possui m linhas, cada uma com n medidas. Chamamos isso de forma m por n. X[r] escolhe a lista da linha r. O segundo índice i identifica a coluna. Uma tabela pode ter números de linhas e colunas diferentes.',
        t`X=\begin{pmatrix}2&1\\4&3\end{pmatrix},\quad X_{1,0}=4`,
      ],
      [
        'Reutilizar pesos',
        'Para cada r, multiplique X da linha r e coluna i pelo peso i e acumule em i. O viés b é uma parcela fixa somada uma vez por linha. A nota z tem m posições.',
        t`z_r=\sum_{i=0}^{n-1} X_{r,i}w_i+b,\qquad 0\le r<m`,
      ],
      [
        'Comparar duas linhas',
        'Subtraia as notas. A diferença entre os vieses iguais é zero. Reunindo os termos que multiplicam cada peso, sobra apenas a diferença das medidas.',
        t`z_1-z_0=(4w_0+3w_1+b)-(2w_0+w_1+b)=(4-2)w_0+(3-1)w_1=2w_0+2w_1`,
      ],
    ],
    limit:
      'As colunas precisam manter a mesma ordem e o mesmo significado. Somar b dentro do laço acrescentaria n cópias. Uma linha com dimensão incompatível deve ser recusada.',
    application:
      'A operação Xw + b com b repetido nas linhas é a parte afim de um neurônio. Para m linhas de n entradas, são m vezes n produtos.',
    task: 'Receba uma tabela X, índice válido r, pesos w e viés b. Devolva a nota da linha escolhida. Rejeite uma linha com comprimento diferente do número de pesos usando raise ValueError().',
    hints: ['Guarde X[r]. Percorra as colunas da linha e some o viés uma única vez.'],
    code: [
      ['x = X[r]', 'Leia a linha escolhida. X[i][r] inverteria linha e coluna.', t`x=X_{r,:}`],
      [
        'if len(x) != len(w):',
        'Confira os pares da linha antes de calcular. len(X) contaria lojas.',
        t`|x|\ne|w|`,
      ],
      [
        '    raise ValueError()',
        'Pare com erro de dimensão. Um valor numérico ocultaria o problema.',
        t`z_r\text{ indefinido}`,
      ],
      ['s = b', 'Comece pela parcela fixa. Começar por zero excluiria o viés.', t`S_0=b`],
      [
        'for i in range(len(x)):',
        'Percorra as colunas uma vez. Percorrer as linhas usaria o limite errado.',
        t`0\le i<n`,
      ],
      [
        '    s = s + x[i] * w[i]',
        'Adicione somente a contribuição da coluna atual. Não repita b.',
        t`S_{i+1}=S_i+x_iw_i`,
      ],
      ['return s', 'Entregue um escalar depois de ler todas as colunas.', t`z_r=S_n`],
    ],
    cases: [
      [0, 2, -1, 1],
      [1, 2, -1, 1],
      [1, 0, 0, -2],
    ],
    extra: [
      [[[2, 1, 3]], 0, [1, 2, -1], 4],
      [[[1], [3]], 1, [0.5], 0.25],
      [[[2, 1]], 0, [3], 0],
    ],
    extraAnswer: [5, 1.75, 'ValueError'],
    exercise: (n) => [
      'Linha [2,1], pesos [' + n + ',−1], viés 1. Qual a nota?',
      2 * n,
      'O segundo termo e o viés se anulam. Restam duas vezes o primeiro peso.',
    ],
    transfer: (n) => [
      'Aumente apenas o viés em ' + n + '. Quanto muda a diferença entre duas notas?',
      0,
      'Ambas crescem igualmente. Ao subtrair, as mudanças se cancelam.',
    ],
  },
  correcao: {
    requires: ['linhas', 'decisao'],
    reference: [
      'scikit-learn 1.6.1 · outra implementação da família dos perceptrons',
      'https://github.com/scikit-learn/scikit-learn/blob/1.6.1/sklearn/linear_model/_perceptron.py',
    ],
    question: 'Como uma etiqueta errada pode ensinar o modelo?',
    intro:
      'Uma máquina separa frutas usando uma medida. Você conhece a etiqueta correta e vê o palpite. Experimente mudar a importância dessa medida quando a máquina erra.',
    aim: 'Derivar a atualização de um peso do perceptron e verificar o efeito sobre o exemplo atual.',
    controls: [
      signed('Medida x', 2),
      signed('Peso w', -1),
      signed('Viés b', 0),
      ['Etiqueta correta', 0, 1, 1],
    ],
    args: ['x', 'w', 'b', 'alvo'],
    calc: (x, w, b, y) => w + (y - Number(x * w + b >= 0)) * x,
    try: 'Use uma medida negativa, peso positivo e alvo 1. Para elevar a nota, o peso deve aumentar ou diminuir? Experimente também medida zero.',
    hand: 'Com x igual a 2, peso −1 e viés zero, a nota é −2. Abaixo de zero o palpite é 0. Queríamos 1. A diferença 1 − 0 vale 1. Somando 1 × 2 ao peso −1 chegamos a 1. A nova nota é 1 × 2 + 0 = 2.',
    proof: [
      [
        'Medir o sentido do erro',
        'A nota z usa o peso w e o viés b. O palpite recebe um chapéu para distingui-lo de y, o alvo real da tarefa. Se acertamos, e é zero. Se falta chegar a 1, e é positivo. No erro inverso vale −1.',
        t`z=wx+b,\qquad\hat y=H_0(z),\qquad e=y-\hat y`,
      ],
      [
        'Escolher e conferir a regra',
        'Proponha acrescentar e vezes x ao peso mantendo b fixo. Uma linha acima da letra marca o valor novo. Multiplicar x por si mesmo dá um quadrado, sempre não negativo. Assim o deslocamento tem o sentido pedido para x diferente de zero.',
        t`w'=w+ex,\quad z'=(w+ex)x+b=wx+ex^2+b=z+ex^2`,
      ],
      [
        'Incluir o viés',
        'Se também acrescentarmos e ao viés, a mudança da nota ganha mais e. Para várias medidas, aplique a regra a cada peso com o mesmo erro original. A soma dos quadrados mais um é positiva, mesmo com medidas todas nulas.',
        t`z'-z=\sum_i ex_i^2+e=e\left(\sum_i x_i^2+1\right)`,
      ],
    ],
    limit:
      'A regra é uma proposta de aprendizagem com passo unitário. Mover a nota no sentido correto pode não bastar para cruzar zero e pode prejudicar outros exemplos. O laboratório desta aula mantém o viés fixo. O projeto permite treiná-lo também.',
    application:
      'Uma época percorre todos os exemplos de treino uma vez. O projeto compara esta atualização em duas entradas com um classificador que sempre escolhe a classe mais comum.',
    task: 'Devolva só o peso após um exemplo. O palpite vale 1 quando a nota é pelo menos zero. Mantenha o viés fixo nesta atividade.',
    hints: [
      'Calcule o palpite antes do erro. Multiplique o erro pela medida, inclusive se ela for negativa.',
    ],
    code: [
      ['nota = w * x + b', 'Aplique o modelo atual. O sinal do viés pode determinar a decisão.', t`z=wx+b`],
      [
        'palpite = 0',
        'Assuma a classe zero até verificar o limite. Sem a atribuição faltaria o valor no ramo negativo.',
        t`\hat y\gets 0`,
      ],
      ['if nota >= 0:', 'Compare com o limite zero. O empate pertence à classe um.', t`z\ge0`],
      [
        '    palpite = 1',
        'Corrija o palpite no ramo positivo. Ignorar o recuo o tornaria constante.',
        t`\hat y\gets 1`,
      ],
      [
        'erro = alvo - palpite',
        'Obtenha a direção. Inverter os termos moveria a nota no sentido contrário.',
        t`e=y-\hat y`,
      ],
      [
        'return w + erro * x',
        'Atualize o peso uma vez. Sem x, uma medida negativa receberia a correção no sentido errado.',
        t`w'=w+ex`,
      ],
    ],
    cases: [
      [2, -1, 0, 1],
      [-2, 1, 0, 1],
      [0, 2, -1, 1],
      [3, 0, 0, 0],
      [1, 2, 1, 1],
      [2, -2, 1, 0],
    ],
    exercise: (n) => [
      'Medida ' + n + ', peso 0, viés 0 e alvo 0. Qual o novo peso?',
      -n,
      'O empate dá palpite 1. O erro vale −1. Subtraia a medida do peso inicial.',
    ],
    transfer: (n) => [
      'Duas medidas [1,' + n + '], erro 1, viés também treinado. Quanto cresce a nota deste exemplo?',
      n * n + 2,
      'Some o quadrado de cada medida e um pela mudança do viés.',
    ],
  },
};
