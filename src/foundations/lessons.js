import { start } from './index.js';
const t = String.raw;
const nat = [
  'Lean 4 · definição recursiva dos naturais e operações',
  'https://github.com/leanprover/lean4/blob/v4.15.0/src/Init/Prelude.lean#L1538-L1578',
];
const py = [
  'Python 3.12 · números, atribuições e listas',
  'https://github.com/python/cpython/blob/3.12/Doc/tutorial/introduction.rst',
];
const exp = [
  'Mathlib · propriedades da exponencial',
  'https://github.com/leanprover-community/mathlib4/blob/v4.15.0/Mathlib/Analysis/SpecialFunctions/Exp.lean',
];
const torch = [
  'PyTorch 2.8 · softmax e atenção escalonada',
  'https://github.com/pytorch/pytorch/blob/v2.8.0/torch/nn/functional.py#L2100',
];
import { programming } from './programming.js';
const units = {
  ...programming,
  contar: {
    requires: [],
    reference: nat,
    question: 'Como saber se o detector encontrou todas as estrelas?',
    intro:
      'Uma câmera procura pontos de luz. Cada luz recebe uma ficha quando é vista pela primeira vez. Se uma luz receber duas fichas, a contagem ficará errada.',
    aim: 'Contar cada objeto uma vez e distinguir uma coleção vazia de uma coleção com um objeto.',
    controls: [['Luzes', 0, 10, 4]],
    args: ['luzes'],
    input: (a) => [Array(a).fill(1)],
    calc: (a) => a,
    try: 'Mova o controle até não sobrar nenhuma luz. Volte devagar e leia o número de cada ficha. Se mudar a ordem de leitura, muda a quantidade?',
    hand: 'Numa foto vazia dizemos zero. Ao marcar a primeira luz dizemos um, depois dois e depois três. O último número dito conta o grupo inteiro. Os sinais 0, 1, 2 e 3 registram essas quantidades.',
    proof: [
      [
        'Distinguir objeto de quantidade',
        'Chamamos a coleção de A. O sinal |A| indica quantos objetos distintos marcamos. O sinal = diz que os dois lados têm o mesmo valor. A coleção vazia é escrita ∅.',
        t`|\varnothing|=0`,
      ],
      [
        'Construir o próximo número',
        'Se há n fichas e entra uma luz ainda sem ficha, conservamos os números antigos e damos o número seguinte à nova. Chamamos esse sucessor de S(n). Os naturais começam em zero nesta trilha.',
        t`S(0)=1,\quad S(1)=2,\quad S(2)=3`,
      ],
      [
        'Justificar por pareamento',
        'Se as fichas chegam a 3 e cada luz tem uma ficha distinta, trocar duas fichas mantém exatamente as três luzes cobertas. Qualquer reordenação finita pode ser feita por trocas, colocando a primeira ficha no lugar, depois a segunda e assim por diante.',
        t`A=\{a,b,c\}\quad\Longrightarrow\quad |A|=3`,
      ],
    ],
    limit:
      'Uma nova foto da mesma estrela aumenta o número de fotos. A quantidade de estrelas distintas pode continuar igual.',
    application:
      'Em uma base de imagens, conte separadamente fotos e objetos únicos antes de dividir os dados.',
    task: 'Receba uma lista de fichas. Devolva o número de posições, mesmo quando duas fichas tiverem o mesmo valor.',
    hints: [
      'Uma lista vazia é escrita []. Uma com duas fichas é [1, 1].',
      'len(lista) conta posições. A soma dos valores pode dar outro resultado.',
    ],
    code: [
      ['total = len(luzes)', 'Conte as posições. Sem essa atribuição, total ainda não tem valor.', t`n=|A|`],
      ['return total', 'Entregue a contagem. Trocar por 1 só funcionaria para uma ficha.', t`n`],
    ],
    cases: [[0], [1], [3], [7]],
    extra: [[[0, 0, 1]], [[8]]],
    extraAnswer: [3, 1],
    exercise: (n) => [
      'Uma caixa começa vazia. Você coloca ' + n + ' cartões, todos com a mesma cor. Quantos cartões há?',
      n,
      'Cada cartão ocupa um lugar. A cor repetida não apaga nenhum cartão.',
    ],
    transfer: (n) => [
      'Há ' + n + ' fotos da mesma pessoa. Quantas pessoas distintas aparecem se só ela estiver nas fotos?',
      1,
      'Associe todas as fotos à única pessoa retratada.',
    ],
  },
  somar: {
    requires: ['contar'],
    reference: nat,
    question: 'Quantos exemplos chegaram ao todo?',
    intro:
      'Duas pessoas fotografaram frutas em caixas diferentes. Vamos guardar uma ficha por foto. Como juntar as fichas sem perder nenhuma?',
    aim: 'Calcular um total de duas coleções sem sobreposição e explicar o papel de zero.',
    controls: [
      ['Primeira caixa', 0, 8, 3],
      ['Segunda caixa', 0, 8, 2],
    ],
    args: ['a', 'b'],
    calc: (a, b) => a + b,
    try: 'Comece com três fichas. Aumente a segunda caixa de zero até dois. Agora troque as quantidades das caixas e compare os totais.',
    hand: 'Começamos com três fichas. A quarta vem da segunda caixa, e depois vem a quinta. Dizemos três mais dois igual a cinco. Em símbolos, 3 + 2 = 5. Leia o sinal + como juntar quantidades.',
    proof: [
      [
        'Nomear as duas quantidades',
        'A letra a guarda a quantidade inicial. A letra b representa quantas vezes avançar. São números naturais. Ao juntar zero fichas, nenhuma posição muda.',
        t`a+0=a`,
      ],
      [
        'Adicionar uma de cada vez',
        'S significa próximo número. Para juntar o sucessor de b, junte primeiro b e dê mais um passo. Esse procedimento termina porque retiramos uma ficha por vez até chegar a zero.',
        t`a+S(b)=S(a+b)`,
      ],
      [
        'Conferir a construção',
        'Dois é o sucessor de um. Um é o sucessor de zero. Substitua cada um e aplique a regra inicial. Trocar as caixas preserva o conjunto de fichas, o que explica por que a ordem não muda a soma.',
        t`3+2=S(3+1)=S(S(3+0))=S(S(3))=5`,
      ],
    ],
    limit:
      'Juntar listas de pessoas e contar pessoas distintas exige conferir duplicatas. Se Ana está nas duas listas, dois registros representam uma pessoa.',
    application: 'Lotes separados de treino podem ser reunidos contando as linhas de cada lote.',
    task: 'Devolva o número total de fotos em duas caixas separadas.',
    hints: ['Comece com a e avance b vezes.', 'Em Python o sinal + entre inteiros efetua a soma.'],
    code: [
      [
        'total = a + b',
        'Some os dois inteiros. Se usar apenas a, desaparecerão as fichas da segunda caixa.',
        t`s=a+b`,
      ],
      [
        'return total',
        'Devolva o valor de s. Sem return, a chamada entrega None, que indica ausência de resultado.',
        t`s`,
      ],
    ],
    cases: [
      [0, 0],
      [5, 0],
      [0, 3],
      [3, 8],
      [8, 3],
    ],
    exercise: (n) => [
      'Você tem ' + n + ' fichas e recebe duas. Quantas ficam?',
      n + 2,
      'Avance de ' + n + ' para ' + (n + 1) + ' e depois para ' + (n + 2) + '.',
    ],
    transfer: (n) => [
      'Dois grupos de ' +
        n +
        ' imagens cada têm exatamente uma imagem em comum. Quantas imagens distintas existem?',
      2 * n - 1,
      'Conte ' + n + ' da primeira lista. Na outra, uma já foi contada. Acrescente só ' + (n - 1) + '.',
    ],
  },
  subtrair: {
    requires: ['somar'],
    reference: py,
    question: 'Quanto faltou para alcançar a meta?',
    intro:
      'Uma câmera deveria registrar cinco cenas, mas registrou três. Queremos distinguir a falta de duas imagens de um excesso de duas. Uma escala com o zero no centro resolve isso.',
    aim: 'Interpretar a diferença orientada e desfazer uma soma.',
    controls: [
      ['Fotos obtidas', 0, 9, 3],
      ['Meta', 0, 9, 5],
    ],
    args: ['obtidas', 'meta'],
    calc: (a, b) => a - b,
    try: 'Iguale a contagem à meta. Agora mantenha a meta em cinco e compare três e sete fotos. Qual lado do zero representa uma falta?',
    hand: 'Parta da marca 3 e dê cinco passos para a esquerda. Você visita 2, 1, 0, −1 e −2. A escrita 3 − 5 = −2 registra a operação e seu resultado negativo. A distância até a meta é dois nos dois sentidos.',
    proof: [
      [
        'Completar a reta',
        'Números inteiros incluem os naturais e os seus opostos. Um número e seu oposto somados dão zero. A expressão −b indica andar b lugares à esquerda para b natural.',
        t`b+(-b)=0`,
      ],
      [
        'Verificar pela volta',
        'Defina d como obtidas menos meta. Somar a meta depois cancela o deslocamento para a esquerda. Reagrupar passos consecutivos na reta mantém o ponto de chegada.',
        t`d=a-b=a+(-b),\quad d+b=a+((-b)+b)=a+0=a`,
      ],
      [
        'Conferir o sinal',
        'Para voltar de −2 até 3 ande cinco posições à direita. Se inverter a ordem da subtração, o sentido da viagem também se inverte.',
        t`-2+5=3,\qquad 5-3=2`,
      ],
    ],
    limit: 'Diferenças com sinais opostos podem somar zero mesmo com duas previsões erradas.',
    application: 'Definir o erro como previsão menos alvo indica se uma previsão passou do valor desejado.',
    task: 'Devolva o erro com sinal, respeitando a ordem obtidas menos meta.',
    hints: [
      'Menos fotos que a meta deve produzir um número negativo.',
      'Use o hífen simples do teclado para subtrair.',
    ],
    code: [
      [
        'erro = obtidas - meta',
        'Registre o deslocamento relativo à meta. Inverter os termos troca o sentido.',
        t`d=a-b`,
      ],
      ['return erro', 'Mantenha o sinal. Devolver apenas a distância perderia a direção.', t`d`],
    ],
    cases: [
      [3, 5],
      [0, 0],
      [5, 3],
      [4, 4],
      [0, 9],
    ],
    exercise: (n) => [
      'A meta é ' + (n + 2) + ' e você obteve ' + n + '. Qual é o erro com sinal?',
      -2,
      'Faltam duas fotos. Parta de ' + n + ' e recue ' + (n + 2) + ' passos.',
    ],
    transfer: (n) => [
      'Um sensor registrou ' + (n + 3) + ' e o erro foi +3. Qual era o alvo?',
      n,
      'O alvo mais 3 produz ' + (n + 3) + '. Volte três marcas.',
    ],
  },
  grupos: {
    requires: ['somar'],
    reference: nat,
    question: 'É preciso contar cada pixel?',
    intro:
      'Uma câmera produz imagens em linhas com o mesmo número de pontos. Você conhece a quantidade de linhas e o número de pontos por linha. Como prever o tamanho da imagem?',
    aim: 'Transformar uma soma repetida em produto e justificar a troca dos fatores.',
    controls: [
      ['Pontos por linha', 0, 8, 4],
      ['Linhas', 0, 6, 3],
    ],
    args: ['largura', 'linhas'],
    calc: (a, b) => a * b,
    try: 'Faça três linhas de quatro. Inverta os controles. Depois faça zero linhas e observe o que acontece.',
    hand: 'A primeira linha tem quatro pontos. Outra traz mais quatro, dando oito. A terceira leva o total a doze. Escrevemos 4 + 4 + 4 = 4 × 3 = 12. O sinal × comprime a repetição.',
    proof: [
      [
        'Fixar a largura',
        'Chame a largura de a e o número de linhas de b, ambos naturais. Com zero linhas o total é zero. Cada linha nova acrescenta exatamente a pontos.',
        t`a\times 0=0,\qquad a\times(b+1)=(a\times b)+a`,
      ],
      [
        'Separar os grupos',
        'Divida três linhas em duas e uma. Os parênteses indicam o que calcular em conjunto. As partes não se sobrepõem e cobrem a imagem inteira.',
        t`4\times(2+1)=(4\times2)+(4\times1)=8+4=12`,
      ],
      [
        'Trocar os fatores',
        'Em cada ponto, troque o número da linha pelo da coluna e vice-versa. Fazer a troca de novo recupera cada ponto. Assim temos uma correspondência sem perda nem duplicação.',
        t`a\times b=b\times a`,
      ],
    ],
    limit:
      'Se as linhas têm 2 e 5 pontos, o produto 2 × 2 conta apenas quatro dos sete pontos. Uma largura fixa exige grupos iguais.',
    application:
      'Uma matriz de três entradas para quatro saídas tem doze ligações se cada entrada se conecta a cada saída.',
    task: 'Receba uma largura e um número de linhas e devolva o total de pontos.',
    hints: ['Uma linha vazia deve dar zero.', 'Python escreve * para o produto. ** tem outro sentido.'],
    code: [
      [
        'pontos = largura * linhas',
        'Multiplique o tamanho de cada grupo pela quantidade de grupos. Somar largura e linhas daria sete em vez de doze para quatro pontos em três linhas.',
        t`p=a\times b`,
      ],
      ['return pontos', 'Entregue o total. Retornar largura excluiria as repetições.', t`p`],
    ],
    cases: [
      [4, 3],
      [1, 8],
      [8, 0],
      [0, 4],
      [5, 5],
    ],
    exercise: (n) => [
      'Cada uma de três linhas tem ' + n + ' pontos. Quantos pontos há?',
      3 * n,
      'Some uma vez por linha. ' + n + ' + ' + n + ' + ' + n + ' = ' + 3 * n + '.',
    ],
    transfer: (n) => [
      'Há ' +
        n +
        ' caixas com quatro fotos em cada uma. Uma foto de cada caixa foi descartada. Quantas sobraram?',
      3 * n,
      'Restam três em cada caixa. Três vezes ' + n + ' resulta em ' + 3 * n + '.',
    ],
  },
  programa: {
    requires: ['grupos'],
    reference: py,
    question: 'Como duas lâmpadas guardam um número?',
    intro:
      'Uma bancada tem duas luzes que só podem ficar acesas ou apagadas. Combinamos que a luz esquerda vale dois e a direita vale um. Um computador também pode representar dados por escolhas entre dois estados.',
    aim: 'Distinguir entrada, instrução, variável e saída ao decodificar dois bits.',
    controls: [
      ['Bit esquerdo', 0, 1, 1],
      ['Bit direito', 0, 1, 1],
    ],
    args: ['alto', 'baixo'],
    calc: (a, b) => 2 * a + b,
    try: 'Ligue e desligue os dois bits. Procure quatro resultados distintos. O que acontece ao mover a única luz acesa para a outra posição?',
    hand: 'Apagada significa 0, acesa significa 1. Com ambas acesas contamos dois mais um, ou três. Com só a esquerda contamos dois. Um bit é uma escolha entre 0 e 1. A posição dá o peso.',
    proof: [
      [
        'Enumerar todas as entradas',
        'Chame o bit esquerdo de a e o direito de b. Um par ordenado escreve primeiro a e depois b. Para cada uma das duas escolhas de a há duas escolhas de b.',
        t`(0,0),\ (0,1),\ (1,0),\ (1,1)`,
      ],
      [
        'Executar instruções',
        'Um programa é uma sequência de instruções. Uma variável associa um nome a um valor que pode mudar. Primeiro calcule duas vezes a e guarde em p. Depois some b a p e guarde em n. O número dois é uma constante.',
        t`p=2a,\quad n=p+b=2a+b`,
      ],
      [
        'Provar por exaustão',
        'Com a igual a zero, os resultados são 0 e 1. Com a igual a um, são 2 e 3. Cobrimos todos os pares e cada saída aparece uma vez. Essa prova depende de cada entrada ser um bit.',
        t`0+0=0,\quad0+1=1,\quad2+0=2,\quad2+1=3`,
      ],
    ],
    limit:
      'Se o bit direito pudesse valer 2, as entradas (0,2) e (1,0) dariam a mesma saída. O contrato das entradas importa.',
    application:
      'Uma imagem com dois bits por pixel pode distinguir quatro níveis de cinza antes de ser fornecida à rede.',
    task: 'Escreva a função que transforma os bits alto e baixo em um inteiro. A ordem é da esquerda para a direita.',
    hints: ['O bit esquerdo vale duas unidades.', 'Calcule 2 * alto antes de somar baixo.'],
    code: [
      [
        'peso = 2 * alto',
        'Atribua o dobro do bit alto. Sem o fator 2, os pares 10 e 01 seriam indistinguíveis.',
        t`p=2a`,
      ],
      [
        'numero = peso + baixo',
        'Some a contribuição da direita. Ignorar baixo juntaria as saídas 2 e 3.',
        t`n=p+b`,
      ],
      [
        'return numero',
        'Entregue o inteiro à instrução que chamou a função. Sem retorno explícito, o resultado seria None.',
        t`n`,
      ],
    ],
    cases: [
      [0, 0],
      [0, 1],
      [1, 0],
      [1, 1],
    ],
    exercise: (n) => [
      'O bit alto vale 1 e o baixo vale ' + (n % 2) + '. Qual número os dois representam?',
      2 + (n % 2),
      'O primeiro contribui com 2, o outro com ' + (n % 2) + '.',
    ],
    transfer: (n) => [
      'Um sensor usa três bits com pesos 4, 2 e 1. O padrão é 1, ' + (n % 2) + ', 1. Qual o valor?',
      5 + 2 * (n % 2),
      'Some 4, ' + 2 * (n % 2) + ' e 1. Cada bit controla apenas seu próprio peso.',
    ],
  },
  dividir: {
    requires: ['grupos', 'subtrair'],
    reference: py,
    question: 'Quantos lotes completos cabem no treino?',
    intro:
      'Você tem onze imagens. A máquina aceita quatro imagens por vez. Descubra quantos lotes completos podem ser enviados e o que sobra.',
    aim: 'Distinguir quociente inteiro, resto e divisão com partes fracionárias.',
    controls: [
      ['Imagens', 0, 24, 11],
      ['Capacidade', 1, 6, 4],
    ],
    args: ['total', 'tamanho'],
    calc: (a, b) => Math.floor(a / b),
    try: 'Mantenha a capacidade em quatro. Acompanhe o que muda ao passar de onze imagens para doze e depois treze.',
    hand: 'Separe quatro das onze e sobram sete. Retire outras quatro e sobram três. Um terceiro lote precisa de quatro. Temos dois lotes completos e três imagens soltas.',
    proof: [
      [
        'Desfazer o agrupamento',
        'Para n imagens e capacidade inteira b positiva, chame o número de lotes completos de q e o resto de r. Reunir tudo devolve n. Lemos < como menor que e ≤ como menor ou igual.',
        t`n=bq+r,\quad 0\le r<b,\qquad 11=4\times2+3`,
      ],
      [
        'Justificar o limite',
        'Se ainda sobrassem b imagens ou mais, caberia outro lote. Cada retirada diminui n em pelo menos uma unidade. Partindo de um natural, chegamos a um resto menor que b em um número finito de retiradas.',
        t`bq\le n<bq+b=b(q+1)`,
      ],
      [
        'Mostrar unicidade',
        'Suponha que outra resposta forneça um lote a mais ou até mais lotes. Ela exigiria pelo menos b vezes (q + 1) imagens, acima das disponíveis. Uma resposta menor deixaria um lote inteiro no resto. Fixado q, a subtração também fixa r.',
        t`r=n-bq=11-4\times2=3`,
      ],
    ],
    limit: 'Com capacidade zero, nenhuma retirada faz o total diminuir. Não se divide por zero.',
    application:
      'Um carregador de dados decide se preserva um último lote incompleto. Removê-lo pode sempre excluir os mesmos exemplos.',
    task: 'Retorne quantos lotes inteiros cabem. total é natural e tamanho é inteiro positivo.',
    hints: [
      'O resto por si só não é o número de lotes.',
      'O operador // dá o quociente arredondado para baixo. % dá o resto.',
    ],
    code: [
      [
        'lotes = total // tamanho',
        'Divida e conserve apenas lotes completos. / incluiria uma fração. Um divisor zero causa ZeroDivisionError.',
        t`q=\lfloor n/b\rfloor`,
      ],
      [
        'return lotes',
        'Devolva q. Se usar o resto, 8 dividido em grupos de 4 daria zero em vez de dois.',
        t`q`,
      ],
    ],
    cases: [
      [0, 1],
      [11, 4],
      [8, 4],
      [1, 5],
      [15, 2],
    ],
    exercise: (n) => [
      'Há ' + (3 * n + 1) + ' exemplos, em lotes de três. Quantos lotes completos?',
      n,
      'Separe ' + 3 * n + ' exemplos em ' + n + ' grupos de três. Sobra um.',
    ],
    transfer: (n) => [
      'Arquive ' +
        (3 * n + 1) +
        ' fotos em páginas com três lugares, incluindo a página incompleta. Quantas páginas?',
      n + 1,
      'Depois de ' + n + ' páginas completas ainda sobra uma foto. Abra uma página adicional.',
    ],
  },
  fracao: {
    requires: ['dividir'],
    reference: py,
    question: 'Quem acertou uma parte maior?',
    intro:
      'Um leitor de imagens acertou três de quatro fotos. Outro acertou seis de oito. É justo decidir pelo maior número de acertos?',
    aim: 'Construir uma fração usando partes iguais e provar por que subdividi-las conserva a proporção.',
    controls: [
      ['Fotos', 1, 10, 4],
      ['Acertos', 0, 10, 3],
    ],
    args: ['fotos', 'acertos'],
    calc: (a, b) => b / a,
    try: 'Marque três acertos em quatro. Guarde a leitura e compare com seis em oito. Teste também o caso em que todas as fotos foram reconhecidas.',
    hand: 'Divida uma faixa em quatro partes iguais. Uma parte vale um quarto, escrito 1/4. Pinte três partes e terá 3/4. Divida cada parte em duas. Agora seis das oito partes estão pintadas, sem mudar a área colorida.',
    proof: [
      [
        'Ler uma fração',
        'O denominador n, embaixo, conta partes iguais do inteiro e deve ser positivo. O numerador a, em cima, conta as escolhidas. A divisão procura a quantidade p que repetida n vezes resulta em a. Para acertos, a fica entre zero e n.',
        t`p=\frac{a}{n}\quad\Longleftrightarrow\quad n p=a`,
      ],
      [
        'Passar à escrita decimal',
        'Cada quarto equivale a 25 centésimos porque cada uma das quatro partes pode ser dividida em 25. Três quartos dão 75 centésimos. O primeiro algarismo depois da vírgula conta décimos e o segundo centésimos. Por cento significa por cem.',
        t`\frac34=\frac{3\times25}{4\times25}=\frac{75}{100}=0{,}75=75\%`,
      ],
      [
        'Provar a equivalência',
        'Para k inteiro positivo, cada parte é substituída por k menores. Algebricamente, multiplique os dois lados de np = a por k e reagrupe. Dividir por kn desfaz a multiplicação, pois kn é diferente de zero.',
        t`np=a\Rightarrow k(np)=ka\Rightarrow(kn)p=ka\Rightarrow p=\frac{ka}{kn}`,
      ],
    ],
    limit:
      'Três acertos em quatro e seis em oito têm a mesma proporção. A quantidade de evidência disponível é diferente. Um acerto adicional altera mais a taxa no grupo pequeno.',
    application:
      'Acurácia é a fração de previsões corretas em uma classificação. Ela pode esconder erros numa categoria rara.',
    task: 'Devolva a proporção de acertos entre zero e um, usando a divisão com partes fracionárias.',
    hints: [
      'A quantidade total fica embaixo.',
      'Use acertos / fotos. Em Python a barra simples produz um número de ponto flutuante, que pode ser aproximado.',
    ],
    code: [
      [
        'parte = acertos / fotos',
        'Divida acertos pelo total. // descartaria a parte fracionária. Zero fotos tornaria a medida indefinida.',
        t`p=a/n`,
      ],
      ['return parte', 'Entregue a proporção. Multiplicar por cem mudaria a escala solicitada.', t`p`],
    ],
    cases: [
      [4, 3],
      [3, 1],
      [7, 0],
      [9, 9],
      [8, 6],
    ],
    exercise: (n) => [
      'Foram ' + n + ' acertos em ' + 2 * n + ' fotos. Qual a fração em decimal?',
      0.5,
      'Divida ambas as quantidades por ' + n + '. Sobra 1/2, ou 0,5.',
    ],
    transfer: (n) => [
      'Um sistema acerta ' +
        n +
        ' de ' +
        n +
        ' exemplos fáceis e zero de ' +
        3 * n +
        ' difíceis. Qual a taxa global em porcentagem?',
      25,
      'Some os totais antes de dividir. Há ' +
        n +
        ' acertos em ' +
        4 * n +
        ' exemplos. Um quarto de cem é 25.',
    ],
  },
  potencia: {
    requires: ['fracao', 'subtrair'],
    reference: nat,
    question: 'Quantos códigos podemos guardar?',
    intro:
      'Cada posição de um código admite duas opções. Acrescentar uma posição permite duas cópias diferentes de cada código anterior. Quantas opções temos depois de três posições?',
    aim: 'Construir potências inteiras positivas, nulas e negativas para bases positivas.',
    controls: [
      ['Base', 1, 4, 2],
      ['Expoente', -3, 4, 3],
    ],
    args: ['base', 'expoente'],
    calc: (a, b) => a ** b,
    try: 'Avance de zero até três. Inverta o sentido e atravesse o zero. Qual operação desfaz um passo? Compare a base dois com a base um.',
    hand: 'Um código vazio pode ser escrito de um jeito. Uma posição permite duas escolhas. Duas posições permitem 2 × 2 = 4 e três permitem 4 × 2 = 8. O pequeno 3 em 2³ conta fatores iguais a 2.',
    proof: [
      [
        'Acumular fatores',
        'Para a positivo e m, n naturais, juntar um bloco de m fatores com um bloco de n fatores dá m + n fatores. Usamos a justaposição para multiplicar. Um bloco vazio precisa preservar o produto.',
        t`a^m a^n=a^{m+n},\quad a^1a^0=a^{1+0}=a^1\Rightarrow a^0=1`,
      ],
      [
        'Estender para trás',
        'Para manter a regra com expoentes negativos, o fator de índice −n precisa desfazer o de índice n. Seu produto deve ser a potência zero. Divida ambos os lados por a elevado a n.',
        t`a^na^{-n}=a^{n-n}=a^0=1\Rightarrow a^{-n}=\frac1{a^n}`,
      ],
      [
        'Voltar por divisões',
        'Na base dois, um passo para trás divide por dois. Aplicar isso três vezes ao valor inicial 1 dá um oitavo. Expoentes negativos aqui descrevem razões, não quantidades de códigos.',
        t`2^{-3}=\frac1{2^3}=\frac1{2\times2\times2}=\frac18=0{,}125`,
      ],
    ],
    limit: 'A base zero não tem inverso multiplicativo. Não estenda a regra dos expoentes negativos a ela.',
    application:
      'Com n bits existem duas escolhas em cada posição. Um código de oito bits admite 256 padrões.',
    task: 'Calcule a potência de uma base positiva e um expoente inteiro, incluindo índices negativos.',
    hints: [
      'Uma multiplicação comum não repete o fator.',
      'Use **. Em Python ^ representa outra operação, o ou exclusivo entre bits de inteiros.',
    ],
    code: [
      [
        'valor = base ** expoente',
        'Eleve a base ao expoente. Com expoente negativo, Python produz um float. Usar * daria zero para o expoente zero.',
        t`y=a^n`,
      ],
      ['return valor', 'Devolva a potência, sem arredondar frações a inteiros.', t`y`],
    ],
    cases: [
      [2, 0],
      [3, 2],
      [2, -3],
      [1, -1],
      [4, 3],
    ],
    exercise: (n) => [
      'Quantos códigos de ' + n + ' bits existem?',
      2 ** n,
      'Parta de 1 e dobre ' + n + ' vezes. O produto é ' + 2 ** n + '.',
    ],
    transfer: (n) => [
      'Uma chance é dividida por dois ' +
        n +
        ' vezes a partir de 1. Que denominador terá a fração de numerador 1?',
      2 ** n,
      'O expoente é −' + n + '. Inverta a potência positiva de dois, cujo valor é ' + 2 ** n + '.',
    ],
  },
  exponencial: {
    requires: ['potencia'],
    recommended: ['base-1'],
    reference: exp,
    question: 'Como dar peso positivo até a uma nota negativa?',
    intro:
      'Um leitor compara pistas que recebem notas positivas ou negativas. Para dividir a atenção, cada pista precisa de um peso positivo. Queremos também que somar uma unidade à nota sempre multiplique o peso pelo mesmo fator.',
    aim: 'Relacionar incrementos aditivos a fatores multiplicativos e distinguir valor exato de aproximação.',
    controls: [
      ['Nota inteira', -4, 4, 1],
      ['Incremento', -3, 3, 1],
    ],
    args: ['nota', 'salto'],
    calc: (a, b) => Math.exp(a + b),
    try: 'Guarde o fator de mudança para um salto de uma unidade. Troque apenas a nota inicial. Compare a razão e a diferença entre os pesos.',
    hand: 'Use primeiro o fator dois. A nota −1 corresponde a 1/2, zero a 1 e um a 2. De −1 a zero o peso cresce meio, de zero a um cresce um. A razão é dois em ambos os passos. Uma função é uma regra que associa a cada entrada permitida exatamente uma saída.',
    proof: [
      [
        'Escolher a base',
        'Para trabalhar com redes usamos com frequência a constante positiva e, aproximadamente 2,71828. Cada inteiro x produz o peso e elevado a x. O símbolo ≈ indica aproximação. A escrita exp(x) representa a mesma função.',
        t`\exp(0)=1,\qquad \exp(1)=e\approx2{,}71828,\quad \exp(-1)=1/e\approx0{,}36788`,
      ],
      [
        'Aplicar uma mudança comum',
        'Some um inteiro c a x. A lei dos expoentes reúne os fatores, usando recíprocos nos passos para trás. Divida pelo primeiro peso, que é positivo. O fator restante independe de x.',
        t`\exp(x+c)=e^x e^c\Rightarrow\frac{\exp(x+c)}{\exp(x)}=e^c`,
      ],
      [
        'Justificar a ordem',
        'Se y é maior que x, o número de passos y − x é positivo. Como e é maior que 1, multiplicá-lo por si mesmo um número positivo de vezes produz um fator maior que 1. Multiplicar por um peso positivo preserva a desigualdade.',
        t`y>x\Rightarrow e^{y-x}>1\Rightarrow e^y=e^x e^{y-x}>e^x`,
      ],
    ],
    limit:
      'Aqui demonstramos as propriedades para índices inteiros. A construção de e e a extensão contínua a todos os reais requerem limites, tomados como resultado externo. No computador exp(1000) pode ultrapassar o maior valor representável.',
    application:
      'Subtrair a mesma nota de todos os escores muda cada peso pelo mesmo fator. Na próxima etapa esse fator se cancela.',
    task: 'Devolva o peso exponencial após somar salto à nota. A função exp da biblioteca math está disponível no exercício.',
    hints: [
      'A soma entra inteira no expoente.',
      'Use exp(nota + salto). A soma de exponenciais em geral dá outro valor.',
    ],
    code: [
      [
        'nova = nota + salto',
        'Desloque a nota antes de exponenciar. Remover salto impede comparar condições.',
        t`y=x+c`,
      ],
      [
        'return exp(nova)',
        'Calcule uma aproximação de e elevado à nova nota. Sem exp a saída pode ser negativa.',
        t`e^y`,
      ],
    ],
    cases: [
      [0, 0],
      [-3, 2],
      [2, 1],
      [1, -2],
      [0, 3],
    ],
    exercise: (n) => [
      'Somamos ' + n + ' à nota. O peso foi multiplicado por e elevado a qual expoente?',
      n,
      'Ao dividir o novo peso pelo anterior, os fatores antigos se cancelam. Resta e elevado a ' + n + '.',
    ],
    transfer: (n) => [
      'Uma nota aumenta ' + n + ' e depois diminui ' + n + '. Qual a razão entre peso final e inicial?',
      1,
      'A mudança total é zero. O fator e elevado a zero vale 1.',
    ],
  },
  softmax: {
    requires: ['exponencial', 'fracao'],
    reference: torch,
    question: 'Como repartir toda a atenção entre duas pistas?',
    intro:
      'Duas palavras ajudam a completar uma frase. Cada uma recebeu uma nota. Queremos que suas partes somem um inteiro e que a maior nota receba a maior parte.',
    aim: 'Normalizar pesos exponenciais, justificar a subtração do máximo e reconhecer limites da aritmética de máquina.',
    controls: [
      ['Nota A', -4, 4, 2],
      ['Nota B', -4, 4, 1],
      ['Deslocamento comum', -1000, 1000, 0, 100],
    ],
    args: ['a', 'b'],
    input: (a, b, c = 0) => [a + c, b + c],
    calc: (a, b) => {
      const m = Math.max(a, b),
        x = Math.exp(a - m);
      return x / (x + Math.exp(b - m));
    },
    try: 'Iguale as notas, depois mantenha uma unidade de diferença. Aumente o deslocamento comum até mil. Compare o cálculo direto e o estável.',
    hand: 'Com pesos brutos 2 e 1, há três partes. A primeira recebe 2/3 e a segunda 1/3. Se as notas forem 1 e 0, os pesos exponenciais são aproximadamente 2,718 e 1. A primeira parte é aproximadamente 2,718 dividido por 3,718, ou 0,731.',
    proof: [
      [
        'Dividir pelo mesmo total',
        'Para duas notas a e b, os pesos são positivos. Chame a soma de Z. As frações recebem os nomes p e q. Somando frações de denominador comum, recuperamos o inteiro.',
        t`Z=e^a+e^b>0,\quad p=\frac{e^a}{Z},\quad q=\frac{e^b}{Z},\quad p+q=\frac{Z}{Z}=1`,
      ],
      [
        'Remover o deslocamento',
        'Escolha m como a maior das notas. Multiplique numerador e denominador por e elevado a −m, que é positivo. Distribua pelo denominador e reúna os expoentes.',
        t`p=\frac{e^ae^{-m}}{(e^a+e^b)e^{-m}}=\frac{e^ae^{-m}}{e^ae^{-m}+e^be^{-m}}=\frac{e^{a-m}}{e^{a-m}+e^{b-m}}`,
      ],
      [
        'Verificar os limites',
        'Uma nota ajustada é zero e a outra é no máximo zero. O primeiro desses pesos vale um e o outro fica entre zero e um. Logo não há divisão por zero e nenhum peso excede um.',
        t`m=\max(a,b)\Rightarrow 1\le e^{a-m}+e^{b-m}\le2`,
      ],
    ],
    limit:
      'Em matemática exata cada peso é positivo para notas finitas. Uma diferença muito negativa pode ser arredondada a peso zero na máquina. Pesos normalizados sozinhos não garantem previsões bem calibradas.',
    application:
      'A softmax transforma compatibilidades de uma consulta com suas chaves em frações de leitura.',
    task: 'Devolva a parte de A mesmo com notas próximas de 1000 ou −1000. max escolhe o maior argumento e exp calcula a exponencial.',
    hints: [
      'Antes de usar exp, subtraia a maior das duas notas de ambas.',
      'Guarde os dois pesos ajustados. Divida o primeiro pela soma entre parênteses.',
    ],
    code: [
      [
        'm = max(a, b)',
        'Encontre o maior escore. Com o mínimo, o expoente maior poderia transbordar.',
        t`m=\max(a,b)`,
      ],
      [
        'x = exp(a - m)',
        'Forme o peso ajustado de A. Sem a subtração, exp(1000) excede a faixa do float.',
        t`x=e^{a-m}`,
      ],
      ['y = exp(b - m)', 'Ajuste B pelo mesmo valor. Mudar só A distorceria a razão.', t`y=e^{b-m}`],
      [
        'return x / (x + y)',
        'Divida pelo total. Sem parênteses Python faria primeiro x dividido por x e depois somaria y.',
        t`p=x/(x+y)`,
      ],
    ],
    cases: [
      [0, 0],
      [1000, 999],
      [-1000, -1000],
      [-4, 2],
      [2, 4],
      [1000, -1000],
    ],
    exercise: (n) => [
      'As duas notas valem ' + n + '. Qual é a parte de A como número decimal?',
      0.5,
      'As duas notas ajustadas ficam em zero. Um dividido por dois dá 0,5.',
    ],
    transfer: (n) => [
      'Notas ' +
        n +
        ' e ' +
        (n - 2) +
        ' recebem ambas +1000. Qual é a diferença entre a nova parte de A e a original?',
      0,
      'O fator comum cancela. A diferença entre as duas partes de A, antes e depois, é zero.',
    ],
  },
  mistura: {
    requires: ['softmax', 'grupos'],
    recommended: ['programa'],
    reference: torch,
    question: 'Quanto cada pista acrescenta à resposta?',
    intro:
      'Um sensor reporta 2 graus e outro reporta 8 graus. A máquina decide quanto confiar em cada um. Uma pista que recebe mais atenção sempre acrescenta mais graus?',
    aim: 'Produzir uma leitura escalar de atenção e justificar por que o resultado permanece entre os valores.',
    controls: [
      ['Nota A', -3, 3, 1],
      ['Nota B', -3, 3, 0],
      ['Valor A', 0, 10, 2],
      ['Valor B', 0, 10, 8],
    ],
    args: ['a', 'b', 'u', 'v'],
    calc: (a, b, u, v) => {
      const p = units.softmax.calc(a, b);
      return p * u + (1 - p) * v;
    },
    try: 'Mantenha uma nota maior para A. Zere o valor de A e observe a contribuição das duas pistas. Depois iguale os dois valores e altere apenas as notas.',
    hand: 'Se damos três de quatro partes ao valor 2 e uma ao valor 8, obtemos 3 × 2/4 = 1,5 e 1 × 8/4 = 2. A soma é 3,5 graus. A pista com menor peso acrescentou mais. As notas escolhem pesos e os valores fornecem conteúdo.',
    proof: [
      [
        'Distinguir endereço e conteúdo',
        'As notas a e b são compatibilidades já calculadas. A softmax fornece a fração p de A. Como as duas frações somam 1, a de B é 1 − p. Os valores lidos são u e v, na mesma unidade.',
        t`p=\frac{e^a}{e^a+e^b},\qquad y=pu+(1-p)v`,
      ],
      [
        'Reagrupar as parcelas',
        'Distribua o produto por v. Reúna os dois termos multiplicados por p. A leitura parte de v e percorre uma fração p do deslocamento até u.',
        t`y=pu+v-pv=v+pu-pv=v+p(u-v)`,
      ],
      [
        'Provar que a resposta não ultrapassa as pistas',
        'Suponha u maior ou igual a v. O deslocamento é não negativo. Multiplicar 0 ≤ p ≤ 1 por ele preserva a ordem. Adicione v a cada termo. Se u for menor, troque os papéis das duas pistas e use o peso complementar.',
        t`0\le p(u-v)\le u-v\Rightarrow v\le v+p(u-v)\le v+u-v=u`,
      ],
    ],
    limit:
      'O limite vale para esta média com pesos não negativos de soma um. Uma projeção posterior pode mudar a escala e ultrapassar os extremos. A leitura aqui já recebe as notas, sem treinar os vetores que as produzem.',
    application:
      'Uma cabeça de atenção faz essa combinação em cada coordenada. No Transformer de bolso investigue a diferença entre peso de atenção e contribuição para uma margem.',
    task: 'Implemente uma leitura estável. Receba as notas a e b, depois os valores u e v. Devolva a média ponderada.',
    hints: [
      'Recupere o peso p de A pela softmax estável.',
      'O segundo peso é 1 - p. Use os valores u e v na média, sem confundi-los com as notas.',
    ],
    code: [
      [
        'm = max(a, b)',
        'Escolha o maior escore para estabilizar as exponenciais. Sem esse passo as notas altas podem transbordar.',
        t`m=\max(a,b)`,
      ],
      [
        'x = exp(a - m)',
        'Calcule o peso bruto de A. Usar u aqui confundiria o endereço com o conteúdo.',
        t`x=e^{a-m}`,
      ],
      ['y = exp(b - m)', 'Calcule o peso bruto de B. Sem ele não há comparação.', t`y=e^{b-m}`],
      [
        'p = x / (x + y)',
        'Normalize os dois pesos. Usar só x não garantiria uma soma unitária.',
        t`p=x/(x+y)`,
      ],
      [
        'return p * u + (1 - p) * v',
        'Pondere os valores. Se usar p nos dois, a soma dos pesos deixa de ser um quando p difere de meio.',
        t`pu+(1-p)v`,
      ],
    ],
    cases: [
      [1, 1, 2, 8],
      [1000, 999, 2, 8],
      [-1000, -999, 4, 2],
      [2, 3, 7, 7],
      [1, 0, 0, 5],
    ],
    exercise: (n) => [
      'Notas iguais para valores ' + n + ' e ' + (n + 4) + '. Qual é a leitura?',
      n + 2,
      'Cada peso vale meio. Divida a soma ' + (2 * n + 4) + ' por dois.',
    ],
    transfer: (n) => [
      'Um terceiro sensor é acrescentado. Todos os três medem ' +
        n +
        ' graus. Qual é a saída se os pesos somam um?',
      n,
      'Coloque o valor comum em evidência. Ele multiplica a soma dos pesos, que vale 1.',
    ],
  },
};
export const courses = start.map(([id, title]) => ({ ...units[id], id, title, version: 1 }));
export const inputs = (unit, values) => (unit.input ? unit.input(...values) : values);
export function casesFor(u) {
  return [
    ...u.cases.map((args) => [inputs(u, args), u.calc(...args)]),
    ...(u.extra ?? []).map((args, i) => [args, u.extraAnswer[i]]),
  ];
}
export const signature = (u) => 'def resolver(' + u.args.join(', ') + '):';
export const solution = (u) => [signature(u), ...u.code.map(([line]) => '    ' + line)].join('\n');
