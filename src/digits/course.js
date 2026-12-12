const t = String.raw;
export const course = [
  {
    tab: 'Geometria',
    book: 'MML',
    title: 'De 64 pixels a três dimensões',
    intro:
      'Um leitor de envelopes precisa guardar milhares de números manuscritos. Se só pudéssemos anotar três medidas de cada desenho, quais preservariam melhor a forma dos traços?',
    explore:
      'Gire a nuvem. Cada ponto é um desenho de treino. Selecione uma classe para isolá-la e mude o número de eixos na reconstrução. Compare o que volta a aparecer com 3, 12 e 32 eixos.',
    hand: 'Imagine uma câmera com só dois sensores. Depois de subtrair a média, um desenho fica em (3, 1). Conservar só a horizontal devolve (3, 0) e perde 1² = 1. Conservar só a vertical devolve (0, 1) e perde 3² = 9. Nos dois casos a energia original é 10. Aquilo que a projeção preserva deixa de contribuir para o erro.',
    proof: [
      [
        'Centralizar cada coluna',
        'Uma imagem é um vetor x de 64 intensidades divididas por 16. Para cada pixel, a média μ usa somente as n imagens de treino. As linhas de X são os desvios z transpostos. A matriz C mede como os pixels variam juntos. Dividimos por n para medir a média empírica.',
        t`\mu=\frac1n\sum_i x_i,\quad z_i=x_i-\mu,\quad C=\frac{X^\top X}{n}=\frac1n\sum_i z_i z_i^\top`,
      ],
      [
        'Encontrar o ponto mais próximo numa reta',
        'Se o eixo unitário é u, cada ponto da reta tem a forma au. Expanda a distância ao quadrado. Some e subtraia o quadrado do produto interno. Só o primeiro termo depende de a e seu menor valor é zero. A coordenada escolhida é o produto interno.',
        t`\|z-au\|^2=\|z\|^2-2au^\top z+a^2=(a-u^\top z)^2+\|z\|^2-(u^\top z)^2`,
      ],
      [
        'Transformar erro em variância',
        'Substitua a coordenada ótima e tire a média entre imagens. O produto uᵀz é um escalar. Seu quadrado é uᵀzzᵀu. A média das energias iniciais é o traço de C, a soma das variâncias dos pixels. Ela independe do eixo.',
        t`R(u)=\frac1n\sum_i\|z_i\|^2-u^\top\!\left(\frac1n\sum_i z_i z_i^\top\right)u=\operatorname{tr}C-u^\top C u`,
      ],
      [
        'Justificar por que o maior autovalor vence',
        'Como C é simétrica, há eixos ortonormais q com autovalores λ em ordem decrescente. Escreva u na base desses eixos. As coordenadas ao quadrado somam 1. A energia capturada é uma média ponderada dos autovalores, limitada pelo maior. Escolher q₁ atinge a igualdade.',
        t`u=\sum_j a_jq_j,\quad \sum_j a_j^2=1,\quad u^\top C u=\sum_j a_j^2\lambda_j\leq\lambda_1\sum_j a_j^2=\lambda_1`,
      ],
      [
        'Passar de um para muitos eixos',
        'Após guardar a primeira direção, procure outra perpendicular a ela. O primeiro coeficiente passa a zero, e o mesmo limite vale com o próximo autovalor. Para qualquer conjunto de k eixos ortonormais, o peso total de cada direção própria é no máximo 1 e a soma dos pesos é k. Alocar primeiro aos k maiores maximiza a soma. Na SVD de X, as colunas de V são esses eixos e σ são os valores singulares.',
        t`X=U\Sigma V^\top\Rightarrow C=V\frac{\Sigma^2}{n}V^\top,\quad \lambda_j=\sigma_j^2/n,\quad R_k=\sum_{j>k}\lambda_j`,
      ],
    ],
    caution:
      'Variância preservada é uma medida global de reconstrução. Um pequeno traço de baixa variância pode ser a única diferença entre duas classes. Na próxima etapa, teste se preservar mais variância sempre melhora os acertos.',
    gate: [
      'Uma câmera tem variâncias principais 6, 3 e 1. Qual é o erro quadrático médio por imagem, somando os pixels, ao preservar só o primeiro eixo?',
      4,
      'Some as energias que ficaram de fora.',
      'A energia inicial é 6 + 3 + 1 = 10. Preservar 6 deixa erro 10 − 6 = 4.',
    ],
    coding:
      'O codificador abaixo projeta uma imagem numa lista de eixos ortonormais. Ele esqueceu uma transformação indispensável. Corrija a função para devolver uma lista de coordenadas.',
    starter: `def codificar(x, media, eixos):
    saida = []
    for u in eixos:
        a = sum(v * w for v, w in zip(x, u))
        saida.append(a)
    return saida`,
    hints: [
      'Substitua a imagem pela própria média. Todas as coordenadas deveriam zerar.',
      'Construa primeiro uma lista de diferenças, uma para cada pixel. Use essa lista no produto interno.',
    ],
    solution: `def codificar(x, media, eixos):
    z = [v - m for v, m in zip(x, media)]
    return [sum(v*w for v, w in zip(z, u)) for u in eixos]`,
    reason:
      'A origem da nuvem é a média do treino. Subtraia uma vez por pixel e só então multiplique por cada vetor diretor. Nenhum rótulo participa da conta.',
    cases: [
      [
        [
          [3, 4],
          [1, 1],
          [
            [1, 0],
            [0, 1],
          ],
        ],
        [2, 3],
      ],
      [[[1, 1], [1, 1], [[0.6, 0.8]]], [0]],
      [
        [
          [2, -1, 0],
          [1, 2, 3],
          [
            [0, 0, 1],
            [1, 0, 0],
          ],
        ],
        [-3, 1],
      ],
      [[[3, 5], [1, 1], [[0.6, 0.8]]], [4.4]],
    ],
    related: ['mml-3', 'mml-4', 'mml-10', 'prml-12', 'dl-2'],
  },
  {
    tab: 'Vizinhos',
    book: 'ESL',
    title: 'Quem se parece com quem?',
    intro:
      'Um algarismo escrito às pressas pode parecer tanto um 3 quanto um 8. Um atendente compara o desenho com envelopes já lidos. Vale mais a opinião do exemplo mais parecido ou o voto de vários?',
    explore:
      'Desenhe na malha ou escolha uma leitura real. Alterne entre poucas e muitas dimensões. Depois mude a vizinhança mantendo a dimensão fixa. Na matriz de confusão, selecione uma célula fora da diagonal para investigar um erro.',
    hand: 'Na reta, a consulta vale 4. Três exemplos estão em 3, 6 e 7, com rótulos 8, 3 e 3. As distâncias são 1, 2 e 3. Um único vizinho vota em 8. Com três vizinhos, o 3 ganha por dois votos a um.',
    proof: [
      [
        'Definir o espaço de busca',
        'Guarde as d primeiras coordenadas da etapa anterior. Para comparar duas imagens x e a, a média do treino cancela na subtração. A distância quadrática é a soma das diferenças ao quadrado. Aplicar a raiz preserva a ordenação.',
        t`D_d^2(x,a)=\sum_{j=1}^{d}\left[q_j^\top(x-\mu)-q_j^\top(a-\mu)\right]^2=\sum_{j=1}^{d}\left[q_j^\top(x-a)\right]^2`,
      ],
      [
        'Descobrir o que muda ao aumentar d',
        'Cada direção extra acrescenta um quadrado não negativo. Nenhuma distância individual diminui. A ordem, porém, pode mudar. Um vizinho a distância 1 ganha uma diferença 3 no novo eixo, enquanto outro a distância 2 ganha zero. Os quadrados passam de 1 e 4 para 10 e 4.',
        t`D_{d+1}^2=D_d^2+(q_{d+1}^\top(x-a))^2\geq D_d^2`,
      ],
      [
        'Converter vizinhos em decisão',
        'No conjunto N dos k mais próximos, conte os rótulos iguais a c. O indicador vale 1 quando o evento entre colchetes ocorre. Divida por k para obter a frequência local. Sob custo 1 para erro e 0 para acerto, a perda empírica de escolher c é a fração de votos contrários. Minimizá-la equivale a maximizar os votos.',
        t`\hat R(c\mid x)=\frac1k\sum_{i\in N}[y_i\ne c]=\frac1k\sum_{i\in N}(1-[y_i=c])=1-\hat p_c`,
      ],
      [
        'Entender a instabilidade do voto',
        'Em um modelo local ideal, os indicadores de uma classe são independentes com probabilidade p constante. O quadrado do indicador é ele próprio, então sua variância é p − p². Somar k indicadores soma as variâncias, dividir por k divide a variância por k².',
        t`\operatorname{Var}(\hat p_c)=\frac{kp(1-p)}{k^2}=\frac{p(1-p)}{k}`,
      ],
      [
        'Saber quando a aproximação falha',
        'Se as probabilidades locais pᵢ mudam com a distância, a esperança condicional do voto é sua média. O erro em relação ao valor verdadeiro p no ponto é a soma de uma oscilação centrada e um deslocamento B. Ao elevar ao quadrado, a esperança do termo cruzado zera. Aumentar k pode aumentar B.',
        t`B=\frac1k\sum_{i\in N}p_i-p(x),\quad \mathbb E[(\hat p_c-p(x))^2]=\operatorname{Var}(\hat p_c)+B^2`,
      ],
    ],
    caution:
      'Os votos são frequências, sem garantia de calibração. Em empates escolhemos a menor classe. A matriz usa as 300 imagens de validação sem as edições do desenho. Escolher k repetidas vezes nessa matriz torna otimista a estimativa do melhor modelo.',
    gate: [
      'Os quadrados das distâncias eram 4 e 9. A diferença no eixo novo é 3 para o primeiro e 0 para o segundo. Qual é agora a menor distância, já com a raiz?',
      3,
      'Calcule os dois novos quadrados antes de decidir qual vizinho vence.',
      'O primeiro vira 4 + 9 = 13. O segundo fica em 9. A menor distância é a raiz de 9, ou seja, 3.',
    ],
    coding:
      'Cada par contém uma distância e um rótulo. A função deve contar os votos dos k menores, mesmo se a lista vier desordenada. Em empate devolva o menor rótulo. Há dois defeitos na seleção.',
    starter: `def votar(pares, k):
    votos = {}
    for distancia, classe in pares[:k]:
        votos[classe] = votos.get(classe, 0) + 1
    return max(votos, key=votos.get)`,
    hints: [
      'Embaralhar pares de distâncias distintas não deveria alterar a decisão.',
      'Use sorted com uma chave de distância. No desempate compare a contagem e o negativo do rótulo.',
    ],
    solution: `def votar(pares, k):
    votos = {}
    for _, c in sorted(pares, key=lambda par: par[0])[:k]:
        votos[c] = votos.get(c, 0) + 1
    return max(votos, key=lambda c: (votos[c], -c))`,
    reason:
      'A ordenação estável conserva a ordem original entre distâncias iguais. A chave final prioriza a maior contagem e, entre contagens iguais, o menor rótulo.',
    cases: [
      [
        [
          [
            [3, 8],
            [1, 3],
          ],
          1,
        ],
        3,
      ],
      [
        [
          [
            [1, 8],
            [2, 3],
            [3, 1],
          ],
          3,
        ],
        1,
      ],
      [
        [
          [
            [1, 8],
            [3, 3],
            [2, 3],
            [4, 5],
          ],
          3,
        ],
        3,
      ],
      [
        [
          [
            [1, 7],
            [1, 2],
          ],
          1,
        ],
        7,
      ],
    ],
    related: ['esl-2', 'esl-7', 'esl-13', 'esl-18', 'mml-8'],
  },
  {
    tab: 'Evidência',
    book: 'PRML',
    title: 'Qual pixel mudou o diagnóstico?',
    intro:
      'Ao fechar uma pequena abertura na parte superior de um 3, você pode transformá-lo em um 8. Como medir o quanto cada quadradinho do desenho favorece uma leitura ou outra?',
    explore:
      'Altere o limite entre pixel claro e escuro. O mapa compara as duas classes mais prováveis. Toque em um quadrado colorido para ver sua contribuição e edite o mesmo lugar no desenho.',
    hand: 'Em três desenhos da classe A, um pixel está aceso duas vezes. Em três da classe B, nunca. Acrescente uma observação imaginária acesa e outra apagada por classe. As chances passam a 3/5 e 1/5. Um pixel aceso favorece A por 3 para 1. Um apagado favorece B por 4 para 2.',
    proof: [
      [
        'Evitar certezas baseadas em poucas fotos',
        'Para pixel j e classe c, m conta as presenças em n desenhos. Com probabilidade desconhecida θ, a verossimilhança para a sequência é o produto de m sucessos e n − m ausências. Uma priori Beta simétrica de parâmetro α soma α − 1 aos dois expoentes. Leia os parâmetros da posterior e tome a média para prever o próximo pixel.',
        t`p(\theta\mid D,c)\propto\theta^{m+\alpha-1}(1-\theta)^{n-m+\alpha-1}\Rightarrow \hat\theta_{cj}=\frac{m+\alpha}{n+2\alpha}`,
      ],
      [
        'Combinar evidências sob uma hipótese explícita',
        'Cada xⱼ vale 0 ou 1 após aplicar o limiar. Se os pixels forem independentes dada a classe, a probabilidade de um desenho é o produto de 64 termos. Multiplique pela proporção π da classe no treino para obter o peso conjunto. Uma ausência também informa.',
        t`a_c=\pi_c\prod_{j=1}^{64}\hat\theta_{cj}^{x_j}(1-\hat\theta_{cj})^{1-x_j}`,
      ],
      [
        'Converter um produto pequeno numa soma',
        'O logaritmo transforma o produto em soma e traz os expoentes para a frente. Em um pixel aceso o segundo termo some, em um apagado o primeiro some. Para normalizar, subtraia o maior escore M. Multiplicar todos os pesos por exp(−M) cancela na razão.',
        t`s_c=\log\pi_c+\sum_j[x_j\log\hat\theta_{cj}+(1-x_j)\log(1-\hat\theta_{cj})],\quad p_c=\frac{e^{s_c-M}}{\sum_l e^{s_l-M}}`,
      ],
      [
        'Explicar a competição entre duas classes',
        'Dividir as duas probabilidades cancela o denominador comum. Tome o log para obter sₐ − sᵦ. Subtraia as parcelas de cada pixel. Estas são as cores do mapa em unidades de log natural. Somadas à razão anterior, recuperam a decisão completa entre A e B.',
        t`\log\frac{p_A}{p_B}=\log\frac{\pi_A}{\pi_B}+\sum_j\underbrace{\log\frac{P(x_j\mid A)}{P(x_j\mid B)}}_{\text{evidência do pixel }j}`,
      ],
      [
        'Ver o classificador linear escondido',
        'Em cada soma, distribua (1 − xⱼ) e agrupe termos constantes. A parcela de xⱼ é o log das chances de presença naquele pixel. Os parâmetros foram aprendidos modelando cada classe. Depois de treinado, o escore é uma função afim dos pixels binários.',
        t`s_c=\underbrace{\log\pi_c+\sum_j\log(1-\hat\theta_{cj})}_{b_c}+\sum_j x_j\log\frac{\hat\theta_{cj}}{1-\hat\theta_{cj}}`,
      ],
    ],
    caution:
      'Pixels de um mesmo traço são correlacionados. O produto pode contar indícios repetidos e dar probabilidades extremas. Compare a confiança da primeira classe com a frequência real de erros antes de confiar nela.',
    gate: [
      'Com 8 presenças em 10 desenhos e α = 1, qual é a chance preditiva de presença?',
      0.75,
      'Some uma presença e uma ausência antes de dividir.',
      'O numerador vira 8 + 1 = 9. O total vira 10 + 2 = 12. A razão é 9/12 = 0,75.',
    ],
    coding:
      'Repare o cálculo do log da verossimilhança para pixels binários independentes. Cada probabilidade está estritamente entre zero e um.',
    starter: `import math

def log_imagem(bits, probabilidades):
    total = 0
    for x, p in zip(bits, probabilidades):
        total += x * math.log(p)
    return total`,
    hints: [
      'Quanto vale a probabilidade de observar zero quando a chance de presença é 0,9?',
      'No ramo x = 0 some math.log1p(-p). Ele calcula log(1 − p) com precisão perto de zero.',
    ],
    solution: `import math

def log_imagem(bits, probabilidades):
    total = 0.0
    for x, p in zip(bits, probabilidades):
        total += math.log(p) if x else math.log1p(-p)
    return total`,
    reason:
      'Uma ausência improvável reduz a verossimilhança tanto quanto uma presença improvável. Para bits [1,0] e probabilidades [0,8, 0,9], o produto é 0,8 × 0,1 = 0,08.',
    cases: [
      [
        [
          [1, 0],
          [0.8, 0.9],
        ],
        Math.log(0.08),
      ],
      [
        [
          [0, 0],
          [0.2, 0.3],
        ],
        Math.log(0.56),
      ],
      [
        [
          [1, 1, 1],
          [0.5, 0.5, 0.5],
        ],
        Math.log(0.125),
      ],
      [[[0], [0.99999]], Math.log(1 - 0.99999)],
    ],
    related: ['prml-2', 'prml-4', 'prml-8', 'esl-6', 'dl-3'],
  },
  {
    tab: 'Rede',
    book: 'DL',
    title: 'Como um erro ensina a rede?',
    intro:
      'O leitor insistiu em chamar um 9 de 4. Você sabe o número correto, mas há milhares de ajustes possíveis dentro da máquina. Como repartir a correção entre eles?',
    explore:
      'Treine uma rede e volte às primeiras épocas. Selecione uma unidade para ver os pixels que a ativam. Edite o desenho e observe como a ativação muda a pontuação de cada classe.',
    hand: 'Uma unidade recebe intensidade 2 e peso 0,5. Ela produz 1. Duas saídas de pesos 0 e 1 produzem escores 0 e 1. A primeira é a correta, mas recebe apenas 1/(1 + 2,718) ≈ 0,269 da probabilidade. A segunda recebe 0,731. O erro que volta à unidade é 0 × (−0,731) + 1 × 0,731 = 0,731. O primeiro peso recebe gradiente 2 × 0,731 = 1,462. Com passo 0,1 ele cai de 0,5 para 0,3538.',
    proof: [
      [
        'Dar uma dimensão a cada operação',
        'Use H unidades ocultas. W tem H linhas e 64 colunas, b tem H entradas. A saída h mantém os valores positivos de a e zera os demais. V tem dez linhas e H colunas, c tem dez entradas. Os dez escores z ainda não são probabilidades.',
        t`a=Wx+b,\qquad h_j=\max(0,a_j),\qquad z=Vh+c,\qquad p_i=\frac{e^{z_i}}{\sum_k e^{z_k}}`,
      ],
      [
        'Derivar a perda na saída',
        'Para rótulo correto y, a perda é o negativo do log da probabilidade correta. Abra o log da divisão. Derivar o termo linear dá −1 só no índice correto. A derivada do log da soma multiplica o inverso da soma pela derivada da única exponencial que depende de zᵢ.',
        t`L=-z_y+\log\sum_k e^{z_k},\quad \delta_i=\partial_{z_i}L=-[i=y]+\frac{e^{z_i}}{\sum_k e^{z_k}}=p_i-[i=y]`,
      ],
      [
        'Distribuir a correção pela última camada',
        'A linha i do segundo peso só afeta o escore i. Alterar Vᵢⱼ por uma unidade muda esse escore por hⱼ. A ativação hⱼ afeta todas as classes, então os dez caminhos de volta se somam.',
        t`\partial_{V_{ij}}L=\delta_i h_j,\quad \partial_{c_i}L=\delta_i,\quad \partial_{h_j}L=\sum_i V_{ij}\delta_i`,
      ],
      [
        'Atravessar a unidade oculta',
        'Para aⱼ positivo a inclinação da ReLU é 1. Para aⱼ negativo é zero. No ponto de dobra escolhemos zero, a mesma convenção do PyTorch. Multiplique a soma que voltou pela inclinação e depois pela intensidade de cada pixel. O viés equivale a uma entrada fixa 1.',
        t`g_j=[a_j>0]\sum_i V_{ij}\delta_i,\qquad \partial_{W_{jk}}L=g_j x_k,\quad \partial_{b_j}L=g_j`,
      ],
      [
        'Atualizar um lote de cada vez',
        'Some os gradientes dos exemplos no lote B usando os mesmos pesos. Divida pelo tamanho efetivo do lote e subtraia a média vezes a taxa η. Uma época passa por todo o treino. São 37 lotes de 32 e um de 13. O último divide por 13. O gráfico avalia a perda sobre todo o treino no fim da época.',
        t`\theta=(W,b,V,c),\qquad\theta_{t+1}=\theta_t-\frac{\eta}{|B|}\sum_{i\in B}\nabla_\theta L_i(\theta_t)`,
      ],
      [
        'Calcular a sensibilidade da própria imagem',
        'Agora congele os pesos e imagine aumentar a tinta em um único pixel k. Cada pré-ativação aⱼ recebe a variação multiplicada pelo peso Wⱼₖ. Multiplique pelas derivadas gⱼ que já calculamos e some os caminhos. No simulador escolhemos uma classe-alvo, damos um passo de tamanho τ na imagem e limitamos cada intensidade ao intervalo permitido. A aproximação usa a mudança efetiva após esse recorte. Para passos grandes, atravessar uma dobra da ReLU ou a curvatura da perda pode afastar a previsão linear do valor medido.',
        t`\partial_{x_k} L=\sum_j W_{jk} g_j,\quad x'=\operatorname{clip}(x-\tau W^\top g,0,1),\quad L(x')\approx L(x)+(W^\top g)^\top(x'-x)`,
      ],
    ],
    caution:
      'A cor de um peso isolado indica como o pixel afeta uma pré-ativação. O efeito na previsão depende também da ReLU e dos pesos de saída. A decomposição exata de um escore usa todas as contribuições mais o viés.',
    gate: [
      'Uma saída tem probabilidade 0,2 e é a correta. A ativação ligada ao peso vale 3. Qual é a derivada da perda de um exemplo em relação a esse peso?',
      -2.4,
      'Primeiro subtraia 1 da probabilidade correta.',
      'A derivada no escore é 0,2 − 1 = −0,8. A entrada é 3, logo o gradiente é −2,4. Um passo de descida aumenta esse peso.',
    ],
    coding:
      'A função de perda recebe escores brutos e o índice correto y. Faça-a devolver o vetor de gradientes dos escores sem estourar a exponencial.',
    starter: `import math

def gradiente(z, y):
    pesos = [math.exp(t) for t in z]
    return [v / sum(pesos) for v in pesos]`,
    hints: [
      'O vetor correto soma zero. Verifique o que falta na posição y.',
      'Subtraia o maior escore antes de exponenciar. Um deslocamento comum cancela no quociente.',
    ],
    solution: `import math

def gradiente(z, y):
    maior = max(z)
    pesos = [math.exp(t-maior) for t in z]
    soma = sum(pesos)
    return [v/soma - (i == y) for i,v in enumerate(pesos)]`,
    reason:
      'O maior expoente vira zero. Dividir os pesos pela soma gera probabilidades que somam 1. A subtração do indicador na classe correta reduz essa soma a zero.',
    cases: [
      [
        [[0, 0], 0],
        [-0.5, 0.5],
      ],
      [
        [[1000, 1000, 1000], 2],
        [1 / 3, 1 / 3, -2 / 3],
      ],
      [
        [[-2000, 2000], 0],
        [-1, 1],
      ],
      [
        [[0, Math.log(3)], 1],
        [0.25, -0.25],
      ],
    ],
    related: ['dl-4', 'dl-6', 'dl-7', 'dl-8', 'prml-5'],
  },
  {
    tab: 'Pesquisa',
    book: 'Síntese',
    title: 'Um pixel pode derrubar o modelo?',
    intro:
      'Um novo scanner desloca os números um quadradinho para o lado. Você suspeita que mostrar exemplos deslocados durante o treino pode evitar erros. Como testar a ideia sem mudar várias coisas ao mesmo tempo?',
    explore:
      'Escolha o deslocamento do scanner e escreva sua previsão antes de ver o placar. Compare primeiro na validação. O teste registra uma única configuração por navegador. Depois de vê-lo, trate novos ajustes como exploração.',
    hand: 'As mesmas dez imagens passam por dois leitores. Os dois acertam cinco e erram uma. Em três, só o novo acerta. Em uma, só o antigo acerta. O novo tem 8 acertos e o antigo 6. O ganho é (3 − 1)/10 = 0,2. As seis concordâncias não dizem qual dos dois vence.',
    proof: [
      [
        'Isolar a intervenção',
        'O modelo A recebe os exemplos originais. Em B, a cada época, metade aproximada dos exemplos é substituída pela versão transladada uma coluna à direita, com recorte e zeros. Alternamos a metade por paridade. Cada imagem aparece seis vezes em cada posição ao longo das doze épocas. Mesmos pesos iniciais, ordem, lotes e orçamento.',
        t`T(x)_{ij}=\begin{cases}0&j=0\\x_{i,j-1}&1\leq j<8\end{cases},\qquad R_B(\theta)=\frac1{2n}\sum_i[L(x_i,y_i;\theta)+L(Tx_i,y_i;\theta)]`,
      ],
      [
        'Definir um contraste pareado',
        'A expressão anterior é o objetivo médio do conjunto ampliado para pesos fixos. No treino real os pesos mudam entre lotes. Na avaliação, cada imagem é a mesma para os dois leitores. Se b conta vitórias exclusivas de B e a vitórias exclusivas de A, ambos recebem os mesmos acertos compartilhados s. A diferença de acurácias cancela s.',
        t`\Delta=\frac{s+b}{N}-\frac{s+a}{N}=\frac{b-a}{N}`,
      ],
      [
        'Derivar o teste exato de McNemar',
        'Condicione no número m = a + b de discordâncias. Sob a hipótese de simetria entre os sentidos do erro, cada discordância favorece B com chance 1/2. Se os pares forem independentes, cada sequência de m resultados tem chance 2 elevado a −m. Há m escolhe j maneiras de posicionar j vitórias de B.',
        t`P(J=j\mid m,H_0)=\binom mj(1/2)^j(1/2)^{m-j}=\binom mj 2^{-m}`,
      ],
      [
        'Somar as duas caudas',
        'Com quatro discordâncias e placar 3 a 1, a cauda menor contém zero ou uma vitória. A probabilidade é (1 + 4)/16 = 5/16. Pela simetria a outra cauda também tem 5/16. O valor p bilateral é 10/16 = 0,625. Limite o dobro a 1 quando as caudas se sobrepõem. Sem discordâncias, registre 1.',
        t`p=\min\left(1,\;2\sum_{j=0}^{\min(a,b)}\binom{a+b}{j}2^{-(a+b)}\right)`,
      ],
      [
        'Separar magnitude de evidência',
        'O ganho mede uma mudança de desempenho. O valor p mede a probabilidade, sob a hipótese nula e as suposições do teste, de discordâncias pelo menos tão desequilibradas. Dobrar a contagem de todas as células preserva a diferença de acurácia, mas o teste muda se forem novos pares independentes. Duplicar imagens não gera informação nova.',
        t`\frac{2b-2a}{2N}=\frac{b-a}{N}`,
      ],
    ],
    caution:
      'As imagens podem compartilhar autores entre as partições. Dependência entre pares limita a interpretação do teste. Uma inicialização fixa não mede a variação entre treinos. O deslocamento artificial pode recortar tinta. Para investigar generalização a pessoas novas, separe por autor, repita com várias sementes e valide em outro scanner.',
    gate: [
      'Em 20 imagens, só B acerta 6 e só A acerta 2. Qual é o ganho de B em pontos percentuais?',
      20,
      'Cancele os acertos compartilhados. Divida pelo total e multiplique por 100.',
      'São quatro acertos extras em vinte. O ganho é 4/20 = 0,2, ou 20 pontos percentuais.',
    ],
    coding:
      'A função recebe as listas de acertos dos dois leitores, na mesma ordem. Corrija a contagem para devolver [só A, só B], descartando as concordâncias.',
    starter: `def discordancias(a, b):
    return [sum(a), sum(b)]`,
    hints: [
      'Se os dois acertarem tudo, a saída deve ser [0, 0].',
      'Use zip(a,b) para testar as duas condições dentro do mesmo par.',
    ],
    solution: `def discordancias(a, b):
    so_a = so_b = 0
    for x,y in zip(a,b):
        if x and not y:
            so_a += 1
        if y and not x:
            so_b += 1
    return [so_a, so_b]`,
    reason:
      'Comparar apenas os totais não recupera quantas imagens trocaram de estado. É preciso guardar o pareamento. Um erro compartilhado também é uma concordância.',
    cases: [
      [
        [
          [1, 0, 1],
          [1, 1, 1],
        ],
        [0, 1],
      ],
      [
        [
          [1, 1, 0],
          [0, 0, 1],
        ],
        [2, 1],
      ],
      [
        [
          [1, 1],
          [1, 1],
        ],
        [0, 0],
      ],
      [
        [
          [0, 0, 0],
          [0, 0, 0],
        ],
        [0, 0],
      ],
    ],
    related: ['esl-7', 'dl-7', 'dl-11', 'prml-15', 'mml-8'],
  },
];
export const pageKeys = course.map((s, i) => ['digitos-' + (i + 1), s.title]);
export const indexFor = (id) => pageKeys.findIndex(([key]) => id === key);

export const vocabulary = [
  [
    [
      'Pixel',
      'Uma célula do desenho. Zero significa ausência de tinta. Um é a intensidade máxima depois da normalização.',
    ],
    [
      'μ · média',
      'Imagem média do treino. O pixel na posição j é a soma das intensidades naquela posição dividida pela quantidade de desenhos.',
    ],
    [
      'Xᵀ · transposta',
      'A matriz com linhas e colunas trocadas. Se X tem 1.197 linhas e 64 colunas, Xᵀ tem 64 linhas e 1.197 colunas.',
    ],
    [
      'C · covariância',
      'Tabela de 64 por 64. Entradas positivas fora da diagonal indicam pares de pixels que tendem a variar no mesmo sentido.',
    ],
    [
      'q · eixo principal',
      'Uma lista de 64 pesos com soma dos quadrados igual a 1. Eixos distintos são perpendiculares. O produto interno entre eles é zero.',
    ],
    [
      'λ · autovalor',
      'Quantidade de variância capturada pelo eixo. Para esse eixo q, multiplicar por C só altera a escala. Cq = λq.',
    ],
    [
      'SVD',
      'Decomposição em valores singulares. Separa uma transformação em mudança de eixos, escalas e nova mudança de eixos.',
    ],
  ],
  [
    [
      'd · dimensão',
      'Quantidade de coordenadas usadas no cálculo das distâncias. Duas coordenadas permitem desenhar o problema em um plano.',
    ],
    [
      'k · vizinhança',
      'Número de exemplos de treino que votam em uma consulta. Um k grande pode misturar classes locais diferentes.',
    ],
    [
      '[evento]',
      'Indicador numérico. Vale 1 se o evento acontecer e 0 caso contrário. A soma dos indicadores conta ocorrências.',
    ],
    [
      'E · esperança',
      'Média teórica que se obtém ponderando cada resultado possível pela sua probabilidade.',
    ],
    [
      'Var · variância',
      'Média dos desvios quadráticos em relação à própria média. Mede a dispersão das previsões em repetições do experimento.',
    ],
    [
      'Matriz de confusão',
      'Cada linha agrupa imagens da mesma classe real. Cada coluna agrupa as que o modelo chamou pelo mesmo nome.',
    ],
  ],
  [
    [
      'θ · parâmetro',
      'Chance de um pixel estar aceso dentro de uma classe. O acento em θ̂ sinaliza uma estimativa.',
    ],
    [
      'α · suavização',
      'Massa anterior atribuída a cada resultado binário. Um α grande empurra a estimativa para 1/2.',
    ],
    [
      'Beta',
      'Distribuição para uma probabilidade desconhecida. Seus dois parâmetros positivos acumulam informação sobre sucessos e falhas.',
    ],
    [
      'π · priori de classe',
      'Frequência da classe antes de ver este desenho. Não confunda esse símbolo com a constante do círculo.',
    ],
    [
      '∏ · produto',
      'Multiplique os termos indicados, um por pixel. O log transforma esse produto em uma soma.',
    ],
    [
      'Posterior',
      'Distribuição após incorporar a observação. Aqui comparamos explicações possíveis para o mesmo conjunto de pixels.',
    ],
  ],
  [
    [
      'W e V · pesos',
      'Cada linha reúne as conexões que chegam a uma unidade. A primeira matriz lê os pixels. A segunda lê a camada oculta.',
    ],
    [
      'ReLU',
      'Uma função que mantém números positivos e troca os negativos por zero. Permite que o conjunto de caminhos ativos mude de um desenho para outro.',
    ],
    [
      'z · logit',
      'Pontuação bruta antes da normalização. A softmax converte as dez pontuações em probabilidades que somam 1.',
    ],
    [
      '∂ · derivada parcial',
      'Quanto a saída varia localmente ao alterar só uma entrada. As demais são mantidas fixas.',
    ],
    [
      '∇ · gradiente',
      'Vetor das derivadas parciais. Sua direção aponta para o aumento local mais rápido em distância euclidiana.',
    ],
    [
      'η · taxa',
      'Fator que transforma o gradiente em uma mudança de parâmetros. Um passo muito grande pode aumentar a perda.',
    ],
  ],
  [
    [
      'Ablação',
      'Compare dois treinos que diferem em uma única escolha para medir sua contribuição naquele arranjo experimental.',
    ],
    [
      'Par',
      'Dois julgamentos sobre a mesma imagem. Comparar o acerto de A e B nessa mesma entrada remove parte da variação de dificuldade.',
    ],
    [
      'Δ · efeito',
      'Acurácia de B menos acurácia de A. Uma diferença de 0,1 corresponde a dez pontos percentuais.',
    ],
    [
      'H₀ · hipótese nula',
      'Quando há discordância, as duas direções são igualmente prováveis. Essa referência permite medir o quanto o placar observado é incomum.',
    ],
    [
      'm escolhe j',
      'Número de conjuntos com j itens escolhidos entre m, sem considerar a ordem. Escolher um entre quatro dá quatro possibilidades.',
    ],
    [
      'Semente',
      'Número inicial que determina uma sequência pseudoaleatória. Repetir a semente ajuda a reproduzir um treino.',
    ],
  ],
];
