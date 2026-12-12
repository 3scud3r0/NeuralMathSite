const t = String.raw;
export const study = [
  {
    book: 'mml',
    tab: 'Ajuste',
    title: 'Uma reta dá conta?',
    lead: 'Uma estufa consome 3 kWh no frio, 1 em clima ameno e 5 no calor. Você precisa prever o consumo entre essas medições. Se uma régua passar perto dos extremos, o que acontece no meio?',
    action:
      'Arraste o ponto do meio para cima até os três se alinharem. Observe qual dos dois números da reta fica parado.',
    example:
      'Chame as temperaturas de −1, 0 e 1. A média dos consumos é (3 + 1 + 5)/3 = 3. Dos 3 aos 5 há uma subida de 2 em duas unidades de temperatura. Com subida 1 por unidade e centro 3, a reta prevê 2, 3 e 4. Sobram 1, −2 e 1. O erro quadrático médio é (1 + 4 + 1)/3 = 2.',
    steps: [
      [
        'Escrever o que a régua consegue representar',
        'O centro b é a previsão em x = 0. A inclinação w soma w à direita e subtrai w à esquerda. Cada linha de X contém 1 para o centro e a temperatura x para a inclinação. Os três consumos formam o vetor y.',
        t`X=\begin{bmatrix}1&-1\\1&0\\1&1\end{bmatrix},\quad \theta=\binom bw,\quad X\theta=\begin{bmatrix}b-w\\b\\b+w\end{bmatrix}`,
      ],
      [
        'Fazer os erros competirem',
        'Chame de r o consumo observado menos o previsto. Ajustar a régua significa minimizar a soma S dos quadrados dos três resíduos. Dividir por três só muda a escala.',
        t`r=y-X\theta,\quad S=(y_1-b+w)^2+(y_2-b)^2+(y_3-b-w)^2`,
      ],
      [
        'Mover o centro',
        'Cada resíduo muda a uma taxa de −1 em b. Multiplique cada um por −2 e some. Os termos com w se cancelam. Para parar de descer, a soma dos resíduos deve zerar.',
        t`\partial_b S=-2(r_1+r_2+r_3)=-2(y_1+y_2+y_3-3b)=0\Rightarrow b=\frac{y_1+y_2+y_3}3`,
      ],
      [
        'Girar a reta',
        'Para w as taxas são +1, 0 e −1. A diferença entre os resíduos extremos precisa desaparecer. O ponto central não entra na inclinação porque está exatamente na origem.',
        t`\partial_w S=2(r_1-r_3)=2(y_1-y_3+2w)=0\Rightarrow w=\frac{y_3-y_1}2`,
      ],
      [
        'Provar o mínimo global',
        'As duas condições dizem que r é perpendicular às colunas de X no espaço das três respostas. Mude os pesos por um vetor d. O termo cruzado desaparece porque X transposta vezes r é zero. A soma só aumenta, pois as colunas são independentes.',
        t`\|r-Xd\|^2=\|r\|^2-2d^\top X^\top r+\|Xd\|^2=\|r\|^2+3d_b^2+2d_w^2`,
      ],
    ],
    gate: [
      'Mantenha os extremos em 3 e 5. Que leitura central leva o erro a zero?',
      4,
      'A previsão no meio precisa ficar à mesma distância vertical dos dois extremos.',
      'A subida total é 5 − 3 = 2. Metade da subida é 1. Some 1 ao valor esquerdo e obtenha 4.',
    ],
    links: ['mml-2', 'mml-3', 'mml-9'],
  },
  {
    book: 'esl',
    tab: 'Estabilidade',
    title: 'Quando vale a pena errar de propósito?',
    lead: 'Um par de termômetros às vezes exagera a diferença entre os extremos e às vezes a diminui. Você precisa escolher uma regra antes de saber qual das duas leituras vai receber. Até que ponto compensa reduzir a inclinação para depender menos dos aparelhos?',
    action:
      'Compare as duas retas tracejadas. Aumente a penalidade até que elas se aproximem. Depois zere a perturbação e descubra qual é o custo dessa escolha.',
    example:
      'Com a reta original de inclinação 1, a perturbação de uma unidade gera duas alternativas igualmente prováveis, de inclinações 0 e 2. O erro quadrático médio das inclinações em relação a 1 é (1 + 1)/2 = 1. Se cortarmos ambas pela metade, teremos 0 e 1. O erro cai para (1 + 0)/2 = 0,5.',
    steps: [
      [
        'Definir o que é conhecido',
        'Neste experimento controlado o alvo é a inclinação w₀ da reta ajustada aos dados sem perturbação. A moeda s vale −1 ou 1 com chances iguais. O ruído de amplitude d altera as duas pontas em sentidos opostos. A média das leituras fica intacta.',
        t`\tilde y=(y_1-sd,y_2,y_3+sd),\quad \tilde y_3-\tilde y_1=2w_0+2sd`,
      ],
      [
        'Cobrar por inclinações grandes',
        'Some λw² ao custo de ajuste, com λ não negativo. Só a derivada na direção w muda. Divida por dois, agrupe os termos em w e isole a inclinação regularizada.',
        t`0=2(\tilde y_1-\tilde y_3+2w)+2\lambda w\Rightarrow (2+\lambda)w=2(w_0+sd)\Rightarrow w_s=\underbrace{\frac2{2+\lambda}}_{k}(w_0+sd)`,
      ],
      [
        'Separar deslocamento e oscilação',
        'O encolhimento k multiplica a inclinação e a perturbação. As duas inclinações estão à mesma distância kd de sua média. O viés B é a diferença entre a média e o alvo. A variância V mede o quadrado da oscilação.',
        t`\bar w=\tfrac{w_++w_-}2=kw_0,\quad B=(k-1)w_0,\quad V=\tfrac{(kd)^2+(-kd)^2}2=k^2d^2`,
      ],
      [
        'Descobrir a melhor penalidade neste mundo',
        'A média de (B + kd)² e (B − kd)² elimina ±2Bkd. Derive o risco R em k. Para w₀ não nulo a curvatura é positiva. Substitua k = 2/(2 + λ) e multiplique em cruz. Esta escolha usa um alvo conhecido no simulador. Com dados reais estime o risco fora do treino.',
        t`R=B^2+V,\quad R'=2(k-1)w_0^2+2kd^2=0\Rightarrow k=\frac{w_0^2}{w_0^2+d^2}\Rightarrow 2d^2=\lambda w_0^2`,
      ],
    ],
    gate: [
      'Para inclinação de referência 2 e perturbação 1, que penalidade minimiza o risco da inclinação?',
      0.5,
      'Faça o quadrado da inclinação antes de dividir.',
      'A equação é 2 × 1² = λ × 2². Divida 2 por 4. Com λ = 0,5 o encolhimento é 0,8.',
    ],
    links: ['esl-3', 'esl-7', 'esl-15'],
  },
  {
    book: 'prml',
    tab: 'Incerteza',
    title: 'Quanta confiança cabe na previsão?',
    lead: 'Chegou uma frente fria mais intensa que todas as registradas. Duas previsões podem ter o mesmo valor e graus de confiança diferentes. Qual faixa de consumo faz sentido comunicar para a próxima medição?',
    action:
      'Desloque a consulta do centro para uma região sem dados. Compare a faixa da média com a de uma nova leitura. Aumente a confiança prévia em inclinações pequenas.',
    example:
      'Com as três leituras originais e penalidade 2, o centro continua 3 e a inclinação é (5 − 3)/4 = 0,5. Em 1 a previsão é 3,5. A variância do centro é 1/3 e a da inclinação 1/4. Somam 7/12 para a média. Um novo erro de medição com variância 1 eleva o total a 19/12.',
    steps: [
      [
        'Declarar as hipóteses',
        'Agora suponha erros gaussianos independentes de variância 1 e uma relação realmente linear. O centro b tem priori plana. A inclinação w tem priori normal centrada em zero com precisão λ. Para λ = 0 usamos o limite plano. O posterior é próprio porque X tem posto completo.',
        t`p(b,w\mid y)\propto\underbrace{\exp(-\|y-X\theta\|^2/2)}_{\text{dados}}\underbrace{\exp(-\lambda w^2/2)}_{\text{priori}}`,
      ],
      [
        'Abrir o expoente',
        'Multiplique o log por −2 e ignore constantes nos pesos. Em cada quadrado aparece 2bwx. A soma dos x é zero, então os termos mistos cancelam. A soma dos x² é 2. Defina A como soma das respostas e D como última menos primeira.',
        t`-2\log p=3b^2-2Ab+(2+\lambda)w^2-2Dw+C`,
      ],
      [
        'Ler duas normais independentes',
        'Complete o quadrado adicionando e retirando A²/3 e D²/(2 + λ). Absorva as constantes em C′. Cada quadrado está multiplicado pelo inverso da variância da normal correspondente. Os centros coincidem com o ajuste regularizado.',
        t`3(b-A/3)^2+(2+\lambda)\left(w-\frac D{2+\lambda}\right)^2+C'`,
      ],
      [
        'Separar conhecer a média de prever a próxima leitura',
        'A média latente f em x é b + wx. A independência elimina a covariância e multiplicar w por x multiplica sua variância por x². Uma nova medição inclui ainda o ruído independente. As duas faixas centrais de 95% usam 1,96 desvios para cada lado.',
        t`V_f=\frac13+\frac{x^2}{2+\lambda},\quad V_y=V_f+1,\quad I_y=\mathbb E[f]\pm1{,}96\sqrt{V_y}`,
      ],
    ],
    gate: [
      'Na consulta x = 2 com precisão 4, qual a variância de uma nova medição?',
      2,
      'Some a incerteza no centro, a da inclinação escalada e a do novo ruído.',
      'A média tem variância 1/3 + 4/(2 + 4) = 1/3 + 2/3 = 1. A nova leitura acrescenta 1. Total de 2.',
    ],
    links: ['prml-3', 'prml-6', 'prml-12'],
  },
  {
    book: 'dl',
    tab: 'Rede neural',
    title: 'E se a reta pudesse dobrar?',
    lead: 'O aquecedor trabalha no frio e o ar-condicionado trabalha no calor. Uma única inclinação tenta descrever os dois comportamentos. Vamos deixar o modelo mudar de direção no meio e medir o efeito em duas temperaturas que ele não viu no treino.',
    action:
      'Avance o treino e observe os dois erros. Desligue o neurônio para repetir o treino sem a dobra. Depois arraste a leitura central para 5 e repita. Os dois pontos de validação ficam fixos.',
    example:
      'Parta da reta que prevê 2, 3 e 4 para os alvos 3, 1 e 5. Use agora previsão menos alvo, isto é, −1, 2 e −1. A nova unidade emite 0, 0 e 1. Só a última amostra afeta diretamente seu peso. O gradiente desse peso é −1/3 e um passo de tamanho 0,6 aumenta o peso de 0 para 0,2.',
    steps: [
      [
        'Acrescentar um caminho não linear',
        'Uma conexão linear traz b + wx. Um neurônio com entrada fixa x, viés zero e ativação ReLU fornece h. Somamos sua contribuição v vezes h. Treinamos b, w, v e mantemos a posição da dobra fixa. O modelo é não linear em x e linear nos pesos treinados.',
        t`h(x)=\max(0,x),\qquad \hat y=b+wx+vh(x)=\begin{cases}b+wx & x\le0\\b+(w+v)x & x>0\end{cases}`,
      ],
      [
        'Voltar da perda à saída',
        'A perda L é metade do erro quadrático médio. O erro e agora é a previsão menos a observação. Diferencie o quadrado e cancele o fator 2. Os índices i representam as três temperaturas.',
        t`e_i=\hat y_i-y_i,\quad L=\tfrac16\sum_i e_i^2,\quad \frac{\partial L}{\partial\hat y_i}=\tfrac16\cdot 2e_i\cdot 1=e_i/3`,
      ],
      [
        'Somar as contribuições de cada uso do peso',
        'Cada saída depende de b, w e v com derivadas 1, x e h. Multiplique pelo erro que voltou de cada amostra e some por parâmetro. Para as entradas −1, 0, 1 a última coluna vale 0, 0, 1.',
        t`\nabla L=\frac13\sum_i e_i(1,x_i,h_i)=\tfrac13(e_1+e_2+e_3,\ e_3-e_1,\ e_3)`,
      ],
      [
        'Atualizar simultaneamente',
        'Subtraia a taxa η vezes o gradiente de cada peso, calculando todas as derivadas antes de alterar os pesos. Depois do primeiro passo do exemplo, as saídas são 2, 3 e 4,2. O gradiente do centro agora é (−1 + 2 − 0,8)/3 e o da inclinação é (−0,8 + 1)/3. O novo caminho altera também os antigos.',
        t`(b,w,v)_{t+1}=(b,w,v)_t-\eta\nabla L_t`,
      ],
      [
        'Encontrar o limite e testar uma ablação',
        'Para interpolar os três alvos, a equação do meio exige b = 1. À esquerda 1 − w = 3 implica w = −2. À direita 1 − 2 + v = 5 exige v = 6. Sem o neurônio, v fica em zero e a reta já começa no mínimo. Os pares de validação (−0,5, 2) e (0,5, 3) são sintéticos e fixos. Acertá-los não prova que a rede generaliza para outras estufas.',
        t`\hat y(-0{,}5)=1+1=2,\qquad\hat y(0{,}5)=1-1+3=3`,
      ],
    ],
    gate: [
      'Se os alvos passarem a 4, 2 e 3, qual peso v permite interpolar os três com a dobra ligada?',
      3,
      'Comece pelo centro, depois use a equação da esquerda para isolar w.',
      'O centro fixa b = 2. À esquerda, 2 − w = 4 dá w = −2. À direita, 2 − 2 + v = 3 exige v = 3.',
    ],
    links: ['dl-6', 'dl-8', 'dl-11'],
  },
];
