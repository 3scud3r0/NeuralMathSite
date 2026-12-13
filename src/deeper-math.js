const tex = String.raw;
const chapter = (title, body, paper, url, reading) => ({ title, body, paper, url, reading });

export const deeperMath = {
  vetores: chapter('Por que normalizar muda a busca?', tex`
    <p>Uma consulta aponta para (1, 0). Dois itens são (2, 0) e (1, 1). Os produtos internos dão 2 e 1. Se o segundo vetor dobrar duas vezes e virar (4, 4), seu produto interno sobe para 4, embora seu ângulo permaneça 45°. Normalizando, a primeira direção dá 1 e a segunda dá 1/√2.</p>
    $$\|\hat u-\hat v\|_2^2=(\hat u-\hat v)^\top(\hat u-\hat v)
      =\|\hat u\|^2+\|\hat v\|^2-2\hat u^\top\hat v=2-2\cos\theta$$
    <p>O chapéu indica dividir cada vetor não nulo por sua norma L2. Em vetores unitários, ordenar pelo maior cosseno equivale a ordenar pela menor distância ao quadrado. Sem normalizar, os termos de norma variam entre itens e essa equivalência pode falhar. Se um vetor for zero, defina como excluí-lo ou trate o caso explicitamente no código.</p>`,
    'Learning Transferable Visual Models From Natural Language Supervision', 'https://arxiv.org/abs/2103.00020',
    'No método do CLIP, localize a normalização dos embeddings e a escala dos seus produtos internos. Explique por que multiplicar os logits por uma temperatura inversa pode mudar a perda sem mudar qual classe tem maior logit.'),
  matrizes: chapter('Que espaço uma camada consegue alcançar?', tex`
    <p>Multiplique (2, 1) pela matriz que troca os eixos. O ponto vira (1, 2). Em seguida, projete no eixo horizontal e obtenha (1, 0). Se projetar primeiro, (2, 1) vira (2, 0); ao trocar os eixos, chega a (0, 2). Compor na ordem errada muda a função.</p>
    $$y=BAx,\qquad B\in\mathbb R^{m\times r},\quad A\in\mathbb R^{r\times d},
      \quad y_i=\sum_{k=1}^r B_{ik}\left(\sum_{j=1}^d A_{kj}x_j\right)$$
    <p>A primeira redução produz r números. A saída é uma soma de r colunas de B multiplicadas por esses números: \(y=\sum_k B_{:,k}(Ax)_k\). Portanto, todas as saídas pertencem ao espaço gerado pelas r colunas. Se r for pequeno, uma atualização fatorada usa \(r(d+m)\) pesos em vez de \(dm\), mas tem posto no máximo r. Isso limita as direções independentes que a atualização pode representar.</p>`,
    'LoRA: Low-Rank Adaptation of Large Language Models', 'https://arxiv.org/abs/2106.09685',
    'Identifique a matriz congelada e os dois fatores treináveis. Calcule quantos parâmetros de uma atualização 1024 × 1024 passam a ser treinados com posto 8.'),
  decomposicoes: chapter('O que se perde ao truncar uma SVD?', tex`
    <p>Considere escalas 3 e 1 em direções perpendiculares. Na direção de escala 1, remover a componente muda a saída de comprimento 1 para zero. Na primeira direção a saída fica idêntica. O erro quadrático somado nas direções unitárias de entrada é 0² + 1² = 1.</p>
    $$A-A_k=\sum_{j>k}\sigma_j u_jv_j^\top,\qquad
      \|A-A_k\|_F^2=\sum_{i,j>k}\sigma_i\sigma_j(u_i^\top u_j)(v_i^\top v_j)=\sum_{j>k}\sigma_j^2$$
    <p>\(A_k\) retém k componentes e \(\|\cdot\|_F^2\) soma os quadrados dos elementos. Para expandir, use o produto interno entre matrizes: cada termo cruza um produto entre colunas de U com outro entre colunas de V. A ortogonalidade zera os termos cruzados e a norma unitária dá 1 nos termos diagonais. Na PCA dos dados centralizados, dividir esse erro por n dá a variância total descartada por observação.</p>`,
    'Finding Structure with Randomness: Probabilistic Algorithms for Constructing Approximate Matrix Decompositions', 'https://arxiv.org/abs/0909.4061',
    'Descubra que parte do espaço de colunas o método aleatório procura aproximar. Relacione a qualidade da aproximação à velocidade com que caem os valores singulares.'),
  calculo: chapter('Confira uma derivada sem confiar no backward', tex`
    <p>Para \(f(x)=x^3\) em 2, o gradiente exato vale 12. Com deslocamento 0,1, a ida de um lado dá (9,261 − 8)/0,1 = 12,61. Tomando os dois lados, (9,261 − 6,859)/0,2 = 12,01. Compare os erros 0,61 e 0,01.</p>
    $$\frac{(x+h)^3-(x-h)^3}{2h}
      =\frac{[x^3+3x^2h+3xh^2+h^3]-[x^3-3x^2h+3xh^2-h^3]}{2h}=3x^2+h^2$$
    <p>A diferença central cancela os termos pares em h. Aqui o erro de truncamento é exatamente h². Com números de ponto flutuante, h extremamente pequeno faz a subtração perder dígitos e pode aumentar o erro. Para checar um gradiente vetorial por direção \(v\), compare \((f(x+hv)-f(x-hv))/(2h)\) com \(\nabla f(x)\cdot v\). O projeto usa diferenças centrais por parâmetro.</p>`,
    'Automatic Differentiation in Machine Learning: a Survey', 'https://arxiv.org/abs/1502.05767',
    'Compare diferenciação numérica, simbólica e automática. Identifique quais erros diminuem com h e quais pertencem ao algoritmo de cálculo de derivadas.'),
  bayes: chapter('Atualize evidências em log-odds', tex`
    <p>As chances iniciais são 1 doente para 9 saudáveis. Um positivo é três vezes mais provável entre doentes. Multiplique 1/9 por 3 para obter 1/3, ou 1 contra 3. A probabilidade passou de 1/10 para 1/(1 + 3) = 1/4.</p>
    $$\frac{P(D\mid E)}{P(D^c\mid E)}=\frac{P(E\mid D)P(D)/P(E)}{P(E\mid D^c)P(D^c)/P(E)}
      =\frac{P(D)}{P(D^c)}\frac{P(E\mid D)}{P(E\mid D^c)}$$
    <p>\(E\) é a evidência e \(P(E)>0\) cancela nos dois lados. O primeiro fator é a razão inicial, o segundo é a razão de verossimilhanças. Tomar log transforma o produto em soma. Para duas evidências condicionalmente independentes em cada classe, some as duas contribuições. Se forem dependentes, use a verossimilhança conjunta ou a condição adicional e evite contar a mesma informação duas vezes.</p>`,
    'On Calibration of Modern Neural Networks', 'https://arxiv.org/abs/1706.04599',
    'Diferencie acurácia de calibração. Dê um exemplo de previsões com a mesma classe escolhida e estimativas de confiança muito diferentes.'),
  verossimilhanca: chapter('Derive a perda em relação ao logit', tex`
    <p>Dois logits empatados dão probabilidades 1/2 e 1/2. Se a segunda classe é a correta, subir o primeiro logit tende a piorar a perda e subir o segundo tende a melhorá-la. Os valores locais das derivadas são +1/2 e −1/2.</p>
    $$L=-\log p_c=-\log\frac{e^{z_c}}{\sum_j e^{z_j}}=\log\sum_j e^{z_j}-z_c$$
    $$\frac{\partial L}{\partial z_i}=\frac{1}{\sum_j e^{z_j}}e^{z_i}-\mathbf 1[i=c]=p_i-\mathbf 1[i=c]$$
    <p>\(c\) é o índice alvo e \(\mathbf 1[i=c]\) vale 1 apenas quando o índice coincide. Na cadeia do log, a derivada interna da soma retém só o termo de índice i. As derivadas somam zero porque acrescentar a mesma constante a todos os logits preserva a softmax. No Python, subtraímos o máximo para computar o log de forma estável.</p>`,
    'Accurately Computing the Log-Sum-Exp and Softmax Functions', 'https://arxiv.org/abs/1909.03469',
    'Compare as formas deslocada e ingênua. Rode os logits de magnitude 1000 no exemplo Python e identifique em qual expressão o estouro ocorreria.'),
  generalizacao: chapter('Estime risco com o protocolo que será usado', tex`
    <p>Você tem dois registros de uma mesma pessoa, A1 e A2, e um da pessoa B. Se A1 for para treino e A2 para validação, o modelo já viu a pessoa A. Quando o uso real prevê para pessoas novas, separe o grupo inteiro. Ao testar três opções de λ e escolher a menor perda de validação, essa perda já foi usada para decidir.</p>
    $$\lambda^*=\operatorname*{argmin}_{\lambda\in\Lambda}\widehat R_{\rm val}(\lambda),\qquad
      \widehat R_{\rm test}=\frac1M\sum_{i\in I_{\rm test}}\ell(f_{\lambda^*}(x_i),y_i)$$
    <p>\(\Lambda\) é a grade de hiperparâmetros, \(I_{\rm test}\) são os índices retidos e M é sua contagem. A seleção procura tanto sinal quanto variação aleatória na validação. Avaliar uma escolha fixada em dados independentes corrige esse reaproveitamento. Em validação cruzada aninhada, cada dobra externa assume o papel do teste, e a seleção ocorre apenas nas dobras internas de seu treino.</p>`,
    'Leakage and the Reproducibility Crisis in Machine-Learning-Based Science', 'https://arxiv.org/abs/2207.07048',
    'Escolha um tipo de vazamento discutido e transforme-o numa asserção para um pipeline de treino. Declare qual unidade precisa ser independente.'),
  camadas: chapter('Construa uma regra que uma camada afim não expressa', tex`
    <p>Para dois interruptores, queremos 1 se apenas um estiver ligado. Some as entradas binárias. Os resultados possíveis são 0, 1 e 2. Queremos que a saída suba de 0 para 1 e volte a 0. Uma única inclinação não faz as duas coisas.</p>
    $$h_1=\max(0,x_1+x_2),\quad h_2=\max(0,x_1+x_2-1),\quad y=h_1-2h_2$$
    <p>Para soma 0, ambos os ocultos zeram. Para 1, saem 1 e 0. Para 2, saem 2 e 1, e \(2-2(1)=0\). A construção resolve XOR nos quatro pontos. Para ver a limitação de uma função afim, imponha \(f(0,0)=0\), daí b=0. Impor \(f(1,0)=f(0,1)=1\) força os dois pesos a 1. Então \(f(1,1)=2\), embora o alvo seja 0. A rede resolve o conflito usando duas regiões lineares.</p>`,
    'Deep Learning', 'https://www.deeplearningbook.org/contents/mlp.html',
    'No capítulo de redes feedforward, compare a representação interna do XOR com a construção por duas ReLUs. Descubra onde a separação passa a ser linear.'),
  backprop: chapter('Calcule um produto Jacobiana-vetor sem montar a Jacobiana', tex`
    <p>A saída é (2x, 3x) e a perda responde às duas saídas com sensibilidades 1 e 2. Se x aumenta por h, as saídas crescem por 2h e 3h. A perda cresce, em primeira ordem, por 1·2h + 2·3h = 8h. Os caminhos se somam.</p>
    $$dL=\sum_i \delta_i\,dy_i=\sum_i\delta_i\sum_j J_{ij}\,dx_j
       =\sum_j\left(\sum_i J_{ij}\delta_i\right)dx_j,\qquad \nabla_x L=J^\top\delta$$
    <p>\(J\) é a Jacobiana da operação, \(\delta\) é a sensibilidade coluna que chega do passo seguinte. O backward implementa esse produto local sem materializar a matriz inteira. Num produto afim \(y=Wx+b\), a operação custa uma multiplicação por \(W^\top\). Se a mesma entrada alimenta dois nós, acumule as sensibilidades incidentes antes de retropropagar. Veja o projeto e mude um fator para disparar o teste numérico.</p>`,
    'Automatic Differentiation in Machine Learning: a Survey', 'https://arxiv.org/abs/1502.05767',
    'Identifique o modo reverso. Compare quantas passagens são necessárias para uma saída escalar com milhares de parâmetros no modo direto e no reverso.'),
  otimizadores: chapter('A curvatura limita o passo estável', tex`
    <p>Num eixo com perda \(2w^2\), comece em 1. O gradiente é 4. Com taxa 0,1, o próximo ponto é 0,6. Com taxa 0,6, é −1,4: cruzou o mínimo, aumentou a magnitude e elevou a perda de 2 para 3,92.</p>
    $$L(w)=\tfrac12\lambda w^2,\quad w_{t+1}=(1-\eta\lambda)w_t,\quad
       |1-\eta\lambda|<1\ \Longleftrightarrow\ 0<\eta<2/\lambda\quad(\lambda>0)$$
    <p>\(\lambda\) é a curvatura positiva. Expandir a desigualdade dá \(-1<1-\eta\lambda<1\), que vira \(-2<-\eta\lambda<0\). Numa quadrática multidimensional, mude para a base dos autovetores da Hessiana. Cada coordenada recebe seu próprio fator. A maior curvatura limita a taxa global e a menor pode produzir passos muito lentos. Esse cálculo vale para gradiente exato e para uma quadrática. Momentum, ruído e curvaturas que mudam alteram a análise.</p>`,
    'Adam: A Method for Stochastic Optimization', 'https://arxiv.org/abs/1412.6980',
    'Encontre o algoritmo e justifique onde fica ε. Compare o primeiro passo com e sem correção de viés para um único gradiente não nulo.'),
  cnns: chapter('Preveja a forma e o custo do mapa', tex`
    <p>Em uma dimensão de tamanho 5, uma janela de 3 com passo 2 começa em 0 e 2. A próxima começaria em 4 e sairia da imagem. Temos duas posições. Acrescente uma borda de um pixel em cada lado: o tamanho vira 7, e agora cabem inícios 0, 2 e 4.</p>
    $$N_{\text{saída}}=1+\left\lfloor\frac{N+2P-K}{S}\right\rfloor,\quad
       \#\text{pesos}=C_{\rm out}(C_{\rm in}K_hK_w+1)$$
    <p>N é a dimensão, P é o preenchimento em cada lado, K o tamanho efetivo da janela e S o passo positivo. O início é \(jS\); caber implica \(jS+K\le N+2P\). O maior índice é o piso da divisão, e contar desde zero soma 1 quando há janela válida. Na segunda equação, cada canal de saída tem um tensor de pesos por canal de entrada e um viés. A contagem de parâmetros independe da quantidade de janelas. Com passo 2, uma translação de 1 pixel pode mudar quais janelas são avaliadas.</p>`,
    'A Guide to Convolution Arithmetic for Deep Learning', 'https://arxiv.org/abs/1603.07285',
    'Preveja a forma de saída de uma imagem 7×7 com kernel 3×3, borda 1 e passo 2. Depois confira o diagrama de convolução com o mesmo passo.'),
  sequencias: chapter('Um único peso aparece em vários passos', tex`
    <p>Com estado inicial 2, peso 3 e duas multiplicações, o estado final é 18. Aumentar o mesmo peso em h dá \(2(3+h)^2=18+12h+2h^2\). A derivada é 12. Se cada ocorrência fosse tratada como uma cópia independente, cada uma contribuiria com 6.</p>
    $$h_2=w_2 w_1h_0,\quad
      \frac{dh_2}{dw}=\frac{\partial h_2}{\partial w_1}\frac{dw_1}{dw}
                     +\frac{\partial h_2}{\partial w_2}\frac{dw_2}{dw}
                     =w_2h_0+w_1h_0=2wh_0$$
    <p>As cópias \(w_1,w_2\) são o mesmo parâmetro w, então suas derivadas em w valem 1. BPTT soma os caminhos de todos os usos do peso. Com ativação tanh, cada passo também multiplica pelo fator \(1-h_t^2\), obtido pela derivada da tanh em sua pré-ativação. Perto de saturação esse fator se aproxima de zero. O caminho direto da célula LSTM pode preservar mais sinal se seus portões de esquecimento estiverem próximos de 1.</p>`,
    'Understanding the difficulty of training deep feedforward neural networks', 'https://proceedings.mlr.press/v9/glorot10a.html',
    'Localize a análise de saturação em redes profundas. Distinga a profundidade de camadas nesse estudo da profundidade temporal que aparece ao desenrolar uma RNN.'),
  atencao: chapter('Por que subir um escore redistribui todos os pesos?', tex`
    <p>Duas posições empatam em 1/2. Um aumento no primeiro escore deve elevar o primeiro peso e baixar o segundo, pois os dois ainda somam 1. A derivada do peso em relação ao primeiro escore é +1/4 para o primeiro e −1/4 para o segundo.</p>
    $$\frac{\partial a_i}{\partial s_j}
     =\frac{\mathbf 1[i=j]e^{s_i} Z-e^{s_i}e^{s_j}}{Z^2}
     =a_i(\mathbf 1[i=j]-a_j),\qquad Z=\sum_k e^{s_k}$$
    <p>Na regra do quociente, a derivada de Z em \(s_j\) é \(e^{s_j}\). Dividir os produtos por Z dá os pesos. A sensibilidade do contexto escalar então soma \(\sum_i v_i a_i(\mathbf 1[i=j]-a_j)=a_j(v_j-o)\). Se um valor \(v_j\) coincide com o contexto \(o\), redistribuir massa para ele não muda o resultado em primeira ordem. Máscaras removem posições antes de normalizar, de modo que elas não recebem massa.</p>`,
    'Attention Is All You Need', 'https://arxiv.org/abs/1706.03762',
    'Reconstrua as dimensões de Q, K, V e do mapa QKᵀ para quatro tokens. Depois explique por que a máscara causal atua antes da softmax.'),
  latentes: chapter('Calcule o custo de afastar um código da priori', tex`
    <p>Uma normal de média 2 e desvio 1 tem a mesma dispersão da normal padrão, mas se desloca. A penalidade KL vale 2 nats pela contribuição 2²/2. Se voltar a média para 0 e manter desvio 1, ela zera.</p>
    $$\log\frac{q(z)}{p(z)}
      =-\log\sigma-\frac{(z-\mu)^2}{2\sigma^2}+\frac{z^2}{2}$$
    $$\mathbb E_q\!\left[\log\frac{q(z)}{p(z)}\right]=
      -\log\sigma-\frac{\sigma^2}{2\sigma^2}+\frac{\sigma^2+\mu^2}{2}
      =\tfrac12(\mu^2+\sigma^2-1-\log \sigma^2)$$
    <p>\(q\) é a normal do codificador e \(p\) a normal padrão. A razão cancela o fator \(\sqrt{2\pi}\). Como \(\mathbb E_q(z-\mu)^2=\sigma^2\) e expandir \(z=(z-\mu)+\mu\) dá \(\mathbb E_q z^2=\sigma^2+\mu^2\), as duas médias entram na segunda passagem. Para componentes com covariância diagonal, o produto de densidades vira soma de log-razões e as penalidades se somam. A perda do VAE contrapõe esse custo à reconstrução esperada.</p>`,
    'Auto-Encoding Variational Bayes', 'https://arxiv.org/abs/1312.6114',
    'Identifique os termos de reconstrução e KL do limite variacional. Aponte onde o ruído deixa de depender dos parâmetros do codificador.'),
  pesquisa: chapter('Transforme o resultado em uma afirmação verificável', tex`
    <p>Dois pares dão diferenças −2 e +1. A média é −0,5. Se você reportar apenas o primeiro, omite o cenário que contradiz a hipótese. Se reportar só a média, o leitor não consegue ver que os sinais discordam.</p>
    $$\widehat{\mathrm{SE}}(\overline\Delta)=\frac{s_\Delta}{\sqrt S}\qquad
      \text{para pares independentes e protocolo fixado}$$
    <p>\(\widehat{\mathrm{SE}}\) estima a variabilidade da média entre repetições. A fórmula decorre de \(\operatorname{Var}(\sum_s\Delta_s/S)=S\operatorname{Var}(\Delta)/S^2\) se as diferenças têm a mesma variância e são independentes. Sementes que só mudam a inicialização de um único conjunto de dados não medem incerteza sobre novos conjuntos. Com três sementes, reporte diferenças individuais e trate o resultado como exploratório. Para evidência mais forte, planeje mais repetições, outras condições e um teste retido.</p>`,
    'A Recipe for Training Neural Networks', 'https://karpathy.github.io/2019/04/25/recipe/',
    'Escreva uma ficha do experimento: previsão falsificável, controle simples, métrica primária, divisão, orçamento, sementes e um resultado que enfraqueceria sua hipótese. Use essa ficha no projeto Python.'),
};
