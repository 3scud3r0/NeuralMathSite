const math = String.raw;
const term = name => `<button type="button" class="term" data-term="${name}">${name}</button>`;
const part = (title, html) => ({ title, html });
const code = (text, sample) => ({ text, sample });
const gate = (prompt, fields, success) => ({ prompt, fields, success });

export const advancedGlossary = {
  Priori: 'Probabilidade inicial, antes de observar a evidência.',
  Posteriori: 'Probabilidade atualizada depois de observar a evidência.',
  Verossimilhança: 'Como a plausibilidade dos dados observados varia ao escolher parâmetros diferentes.',
  MLE: 'Estimação por máxima verossimilhança. Escolhe os parâmetros que dão maior verossimilhança aos dados.',
  'Entropia cruzada': 'Média do custo de prever uma distribuição quando os resultados vêm de outra.',
  'Divergência KL': 'Custo adicional de usar a distribuição proposta em vez da distribuição que gerou os dados.',
  'Validação cruzada': 'Repete treino e validação com partes diferentes do conjunto de desenvolvimento.',
  Regularização: 'Pressão durante o treino para restringir a complexidade do ajuste.',
  'Viés-variância': 'Decomposição que separa erro sistemático de sensibilidade às amostras de treino.',
  Linear: 'Neste laboratório, a ativação identidade devolve a pontuação da parte afim sem mudar sua forma.',
  Logit: 'Pontuação bruta antes da conversão em probabilidade.',
  ReLU: 'Ativação que zera entradas negativas e preserva entradas positivas.',
  Sigmoide: 'Curva que transforma números reais em valores entre zero e um.',
  Softmax: 'Transforma pontuações em uma distribuição sobre classes exclusivas.',
  Backpropagation: 'Propaga derivadas da perda para trás, reutilizando derivadas intermediárias.',
  SGD: 'Descida que usa um subconjunto de exemplos para estimar o gradiente.',
  Momentum: 'Acumula gradientes sucessivos para reforçar contribuições de direções persistentes.',
  RMSProp: 'Ajusta o passo de cada parâmetro pela escala recente de seus gradientes.',
  Adam: 'Combina média de gradientes e média de seus quadrados, corrigindo o início em zero.',
  'Ponto de sela': 'Ponto estacionário com direções locais de aumento e de redução da perda.',
  'Batch Norm': 'Centraliza e redimensiona ativações com estatísticas do lote no treino.',
  'Conexão residual': 'Soma a entrada do bloco à saída de uma transformação aprendida.',
  Convolução: 'Aplica o mesmo conjunto de pesos em várias janelas. Em CNNs costuma ser correlação cruzada.',
  Equivariância: 'Transformar a entrada transforma a saída de maneira previsível.',
  Pooling: 'Resume um bloco de posições, por exemplo tomando o maior valor.',
  RNN: 'Rede que atualiza um estado com a entrada atual e o estado anterior.',
  BPTT: 'Aplica backpropagation ao grafo obtido ao desenrolar a recorrência no tempo.',
  LSTM: 'Célula recorrente com portões para escrever, preservar e expor a memória.',
  Atenção: 'Combinação de valores com pesos calculados para a consulta atual.',
  'Variável latente': 'Variável interna que representa aspectos dos dados sem observação direta.',
  Reconstrução: 'Tentativa de recuperar a entrada a partir de sua representação interna.',
  Ablação: 'Compara versões que diferem em um componente para medir sua contribuição.',
};

export const advancedLessons = {
  bayes: {
    title: 'Probabilidade e Bayes',
    description: 'Distinga a precisão de um teste da chance de um positivo indicar doença.',
    intuition: 'Uma clínica recebe um exame que acerta quase sempre quando alguém está doente. A doença é rara, e muitas pessoas saudáveis fazem o exame. Se o seu resultado sair positivo, o que ele diz sobre você?',
    labTitle: 'O custo dos falsos positivos',
    labIntro: 'Mude a frequência da doença, a taxa de detecção e a taxa de alarme falso. Compare de onde vêm os positivos.',
    worked: [
      part('Multiplique dentro de cada grupo', math`
        <p>Imagine 100 pessoas. Uma está doente. Se 100% das pessoas doentes testam positivo, espere 1 × 1 = 1 positivo verdadeiro. Se 10% das 99 saudáveis testam positivo, espere 99 × 0,1 = 9,9 falsos positivos. É uma contagem esperada, que pode ser fracionária.</p>
        $$P(D\cap +)=P(D)P(+\mid D),\qquad P(D^c\cap +)=P(D^c)P(+\mid D^c)$$
        <p>\(P\) indica probabilidade, \(D\) representa doença, \(D^c\) seu complemento e \(+\) o teste positivo. \(\cap\) exige os dois eventos. A condição à direita de \(\mid\) limita o grupo contado. Multiplicar pela fração que pertence ao grupo dá a fração na população inteira.</p>`),
      part('Some os caminhos e isole o que interessa', math`
        <p>Os grupos são disjuntos. Some 1 + 9,9 = 10,9 positivos esperados. A fração de doentes entre os positivos é 1 ÷ 10,9 ≈ 9,17%. A conta troca o denominador, que passa de doentes para todos os positivos.</p>
        $$P(+)=P(D\cap+)+P(D^c\cap+),\qquad P(D\mid +)=\frac{P(D\cap+)}{P(+)}=\frac{P(+\mid D)P(D)}{P(+\mid D)P(D)+P(+\mid D^c)P(D^c)}$$
        <p>\(P(D)\) é a ${term('Priori')} e \(P(+\mid D)\) é a ${term('Verossimilhança')} do positivo sob a condição de doença. A ${term('Posteriori')} \(P(D\mid +)\) existe se \(P(+)>0\). Para somar probabilidades de eventos que podem coincidir, subtraia a interseção contada duas vezes.</p>`),
    ],
    code: code('Para uma classificação bayesiana, calcule a contribuição de cada classe e normalize pelo total.', 'const positiveD = prior * sensitivity;\nconst positiveH = (1 - prior) * falsePositiveRate;\nconst posterior = positiveD / (positiveD + positiveH);'),
    gate: gate('Em 1.000 pessoas, 20 têm a condição. O teste detecta metade delas e dá positivo em 10% das demais. Quantos positivos vêm de cada grupo, em média?', [
      ['Positivos verdadeiros', 10, 'Calcule metade de 20.'], ['Falsos positivos', 98, 'Tire 20 de 1.000 e multiplique por 0,10.'],
      ['Total de positivos', 108, 'Some positivos verdadeiros e falsos.'],
    ], 'Entre 108 positivos, apenas 10 vêm do grupo doente, embora o teste detecte metade dos doentes.'),
  },
  verossimilhanca: {
    title: 'Verossimilhança e funções de perda',
    description: 'Derive MSE e entropia cruzada a partir de modelos de observação.',
    intuition: 'Uma previsão de temperatura erra por alguns graus, enquanto um detector prevê se chove ou não. Você quer medir quão surpreendentes foram os resultados para cada modelo. O tipo de dado muda a maneira de cobrar pelo erro.',
    labTitle: 'Qual modelo explica melhor os dados?',
    labIntro: 'Troque entre medições contínuas e lançamentos de moeda. Ajuste uma previsão e procure o mínimo da perda.',
    worked: [
      part('Erros contínuos com dispersão fixa', math`
        <p>Duas medições deram 1 e 3. Se a previsão for 1, os erros são 0 e 2. Os quadrados somam 0² + 2² = 4 e a média é 2. Com previsão 2, os erros são −1 e 1, os quadrados somam 2 e a média é 1.</p>
        <p>Suponha erros gaussianos independentes com desvio 1. As densidades contêm os fatores \(e^{-0/2}e^{-4/2}=e^{-2}\) na primeira previsão e \(e^{-1/2}e^{-1/2}=e^{-1}\) na segunda. O fator comum de normalização é igual. A segunda previsão tem verossimilhança maior.</p>
        $$\mathcal L(\theta)=\prod_{i=1}^{N}\frac{1}{\sigma\sqrt{2\pi}}e^{-(y_i-f_\theta(x_i))^2/(2\sigma^2)}$$
        $$-\frac{1}{N}\log\mathcal L(\theta)=\log(\sigma\sqrt{2\pi})+\frac{1}{2\sigma^2}\underbrace{\frac{1}{N}\sum_i (y_i-f_\theta(x_i))^2}_{\mathrm{MSE}}$$
        <p>\(\mathcal L\) é a verossimilhança, \(\theta\) são os pesos, \(N\) conta observações, \(x_i\) é a entrada, \(y_i\) a medição, \(f_\theta(x_i)\) a previsão e \(\sigma>0\) o desvio. \(\prod\) multiplica densidades. O logaritmo passa o produto a soma, elimina a exponencial e traz a normalização multiplicativa para um termo aditivo. O sinal negativo inverte a maximização. Com \(\sigma\) fixo, o termo aditivo e o multiplicador positivo preservam o minimizador do MSE. Isso implementa ${term('MLE')}.</p>`),
      part('Resultados discretos e informação', math`
        <p>Saíram cara e coroa. Uma moeda que prevê cara com 0,8 dá 0,8 × 0,2 = 0,16 para a sequência. Com 0,5, dá 0,5 × 0,5 = 0,25. Os custos médios são −ln(0,16)/2 ≈ 0,916 e −ln(0,25)/2 ≈ 0,693.</p>
        $$\mathcal L(q)=\prod_{i=1}^{N}q^{y_i}(1-q)^{1-y_i},\qquad -\frac{\log\mathcal L}{N}=-\frac{\sum_i[y_i\log q+(1-y_i)\log(1-q)]}{N}=-p\log q-(1-p)\log(1-q)$$
        <p>\(y_i\in\{0,1\}\) marca o resultado, \(q\) é a previsão de cara e \(p=\sum_i y_i/N\) a frequência observada. Assim, o custo por lançamento vira a ${term('Entropia cruzada')} \(H(P,Q)\), em que \(P\) é a distribuição observada e \(Q\) a prevista. Com mais classes, cada evento observado contribui com \(-\log q_{y_i}\).</p>
        <p>Para obter a previsão ótima da moeda, diferencie o custo em relação a \(q\). Ponha as frações no mesmo denominador:</p>
        $$-\frac{p}{q}+\frac{1-p}{1-q}=\frac{-p(1-q)+q(1-p)}{q(1-q)}=\frac{q-p}{q(1-q)}$$
        <p>Com \(0&lt;q&lt;1\), o denominador é positivo. O custo decresce antes de \(p\) e cresce depois. Assim, a frequência \(p\) minimiza a perda, inclusive pela extensão à borda quando a frequência é zero ou um.</p>
        $$D_{\mathrm{KL}}(P\|Q)=\sum_j p_j\log\frac{p_j}{q_j}=\sum_j p_j\log p_j-\sum_j p_j\log q_j=H(P,Q)-H(P)$$
        <p>\(j\) percorre classes, \(H(P)=-\sum_j p_j\log p_j\) e a ${term('Divergência KL')} mede o custo extra. Use zero para termos com \(p_j=0\). Para \(p_j>0\) e \(q_j=0\), o custo diverge. No exemplo, 0,916 − 0,693 ≈ 0,223 nats. Para dados fixos, minimizar a entropia cruzada minimiza KL.</p>`),
    ],
    code: code('Calcule a perda diretamente em logits. Subtrair o máximo antes de exponenciar preserva a distribuição e evita exponenciais positivas enormes.', 'const max = Math.max(...logits);\nconst sumExp = logits.reduce((s, z) => s + Math.exp(z - max), 0);\nconst nll = Math.log(sumExp) + (max - logits[classeCorreta]);'),
    gate: gate('As medições são 1 e 5 e o desvio gaussiano é fixo. Em outro experimento, obtivemos duas caras e uma coroa. Informe a probabilidade MLE em porcentagem, arredondada ao inteiro mais próximo.', [
      ['Média MLE das medições', 3, 'A média aritmética minimiza a soma dos quadrados.'], ['MSE na média MLE', 4, 'Tire a média dos quadrados dos erros −2 e 2.'],
      ['Probabilidade MLE de cara (%)', 67, 'Divida 2 por 3, multiplique por 100 e arredonde.'],
    ], 'A média 3 minimiza o MSE, e a frequência 2/3 maximiza a verossimilhança da moeda.'),
  },
  generalizacao: {
    title: 'Generalização e regularização',
    description: 'Investigue a diferença entre ajustar o treino e prever dados novos.',
    intuition: 'Você está estudando com provas antigas. Decorar as respostas ajuda se a mesma prova voltar, enquanto entender as regras permite responder a perguntas novas. Como distinguir os dois tipos de aprendizado?',
    labTitle: 'Treinar, validar e comparar',
    labIntro: 'Aumente o grau, mude a semente e compare o erro de treino com a validação. Experimente L1 e L2.',
    worked: [
      part('Meça em dados separados', math`
        <p>Um modelo rígido erra 4 no treino e 5 na validação. Um flexível cai para 1 no treino e sobe para 9 na validação. Se ambos os erros do primeiro seguirem altos, pode haver subajuste. O segundo dá sinal de sobreajuste porque o ganho no treino não se repete fora dele.</p>
        <p>Em três dobras, suponha erros 2, 3 e 4 com dobras de mesmo tamanho. A média é (2 + 3 + 4)/3 = 3. Em cada rodada, reinicie e treine com as outras duas. Ajuste transformações como normalização dentro dos dados de treino de cada rodada.</p>
        $$\widehat R_{\rm CV}=\frac1K\sum_{k=1}^{K}\widehat R_k$$
        <p>Na ${term('Validação cruzada')}, \(K\) é o número de dobras e \(\widehat R_k\) a perda na dobra retida. Se os tamanhos diferirem e cada exemplo precisar contar igualmente, faça média ponderada pelos tamanhos. Separe por grupo ou por tempo se amostras vizinhas forem dependentes. Reserve o teste final para depois da seleção.</p>`),
      part('Separe desvio sistemático e dispersão', math`
        <p>Em uma entrada cujo valor limpo é 4, dois treinos dão 1 e 5. A previsão média é 3. O viés quadrático vale (3 − 4)² = 1. A variância vale ((1 − 3)² + (5 − 3)²)/2 = 4. O erro médio para o alvo limpo é ((1 − 4)² + (5 − 4)²)/2 = 5.</p>
        $$\mathbb E[(\hat f-f)^2]=\mathbb E[((\hat f-m)+(m-f))^2]=\mathbb E[(\hat f-m)^2]+2(m-f)\mathbb E[\hat f-m]+(m-f)^2$$
        <p>\(\hat f\) é a previsão de um treino aleatório, \(f\) a resposta média verdadeira, e \(m=\mathbb E[\hat f]\) é a média sobre os treinos. O termo cruzado é zero por \(\mathbb E[\hat f-m]=m-m=0\). A decomposição de ${term('Viés-variância')} soma variância e viés². Com ruído de média zero e independente, acrescenta-se a variância do ruído.</p>`),
      part('Cobre pela complexidade', math`
        <p>Para pesos −2 e 1, as magnitudes somam 3 e os quadrados somam 5. Com força 0,1 e perda de dados 2, cobrar pelas magnitudes dá 2 + 0,1 × 3 = 2,3. Cobrar pelos quadrados dá 2 + 0,1 × 5 = 2,5.</p>
        $$J_1=\widehat R+\lambda\sum_j|w_j|,\qquad J_2=\widehat R+\lambda\sum_jw_j^2$$
        <p>\(J\) é o objetivo, \(\widehat R\) é a perda nos dados e \(w_j\) é o peso de índice \(j\). Para L2, a derivada \(2\lambda w_j\) puxa cada peso para zero. Em L1, as inclinações ao redor de zero são \(-\lambda\) e \(+\lambda\). Se a derivada da perda em zero estiver entre esses valores, aumentar ou reduzir esse peso a partir de zero não reduz o objetivo localmente. A ${term('Regularização')} usa \(\lambda\ge0\) como força e pode melhorar a generalização.</p>`),
    ],
    code: code('A validação escolhe a força. O gradiente da penalidade L2 soma uma contribuição proporcional ao peso.', 'const objective = dataLoss + lambda * w.reduce((s, x) => s + x * x, 0);\nconst gradient = dataGradient.map((g, j) => g + 2 * lambda * w[j]);'),
    gate: gate('As perdas de três dobras iguais são 1, 3 e 5. Os pesos são −2 e 2 e o objetivo usa L2 com λ = 0,5. Calcule a média e a penalidade.', [
      ['Média de validação', 3, 'Some as perdas e divida por 3.'], ['Penalidade L2', 4, 'Some 4 + 4 e multiplique por 0,5.'],
    ], 'A validação mede desempenho em dados retidos. A penalidade muda o objetivo otimizado.'),
  },
  camadas: {
    title: 'Camadas e ativações',
    description: 'Combine neurônios e veja quando surge uma resposta não linear.',
    intuition: 'Você quer acender uma luz se o quarto ficar muito escuro e desligá-la à medida que clareia. Dobrar o brilho recebido nem sempre deveria dobrar o comando da lâmpada. A resposta precisa mudar de comportamento em regiões diferentes.',
    labTitle: 'Da pontuação à resposta',
    labIntro: 'Compare a resposta linear, a ReLU e a sigmoide. No modo Softmax, altere os logits das classes.',
    worked: [
      part('Agrupe neurônios em uma transformação', math`
        <p>Use entrada (2, 1). Com pesos (1, −1) e viés 1, o primeiro neurônio dá 2 × 1 + 1 × (−1) + 1 = 2. Com pesos (0, 2) e viés 0, o segundo dá 2 × 0 + 1 × 2 + 0 = 2.</p>
        $$z=Wx+b=\begin{bmatrix}1&-1\\0&2\end{bmatrix}\begin{bmatrix}2\\1\end{bmatrix}+\begin{bmatrix}1\\0\end{bmatrix}=\begin{bmatrix}1\\2\end{bmatrix}+\begin{bmatrix}1\\0\end{bmatrix}=\begin{bmatrix}2\\2\end{bmatrix}$$
        <p>\(x\) é a coluna de entradas, \(W\) tem uma linha de pesos por neurônio, \(b\) guarda vieses e \(z\) as pré-ativações. Ao empilhar duas transformações afins, distribua o segundo produto: \(W_2(W_1x+b_1)+b_2=W_2W_1x+W_2b_1+b_2=(W_2W_1)x+(W_2b_1+b_2)\). Ainda temos uma única transformação afim.</p>`),
      part('Mude a forma da função', math`
        <p>Com pontuações −1 e 2, retificar dá 0 e 2. Para a entrada 0, a sigmoide dá 1/(1 + 1) = 0,5. Para 2, a exponencial negativa é aproximadamente 0,135 e a saída é 1/(1 + 0,135) ≈ 0,881.</p>
        $$a=\phi(z),\qquad \operatorname{ReLU}(z)=\max(0,z),\qquad \sigma(z)=\frac1{1+e^{-z}}$$
        <p>\(\phi\) é a ativação, \(a\) a saída, e \(e\) a base do logaritmo natural. A ${term('ReLU')} cria uma dobra em zero e a ${term('Sigmoide')} uma transição suave. Alguma etapa não linear é necessária para representar relações que ultrapassam a forma afim.</p>
        <p>Para duas classes exclusivas, use pontuações 0 e ln 2. As exponenciais são 1 e 2. Divida pela soma 3 para obter 1/3 e 2/3.</p>
        $$p_j=\operatorname{softmax}(z)_j=\frac{e^{z_j}}{\sum_k e^{z_k}}$$
        <p>\(z_j\) é o ${term('Logit')} da classe \(j\), \(k\) percorre classes e \(p_j\) é a probabilidade. A ${term('Softmax')} acopla as saídas pelo denominador. Subtrair o mesmo valor dos logits multiplica numerador e denominador pelo mesmo fator, preservando a distribuição.</p>`),
    ],
    code: code('Aplique a ativação depois da parte afim. Na saída multiclasse, retenha os logits para calcular a perda de forma estável.', 'const z = W.map((row, j) => row.reduce((s, w, k) => s + w * x[k], b[j]));\nconst hidden = z.map(v => Math.max(0, v));'),
    gate: gate('Entrada (2, 1), pesos (−2, 3) e viés zero. Calcule a pontuação e sua ReLU. Para duas classes com logits iguais, informe a porcentagem da primeira.', [
      ['Pontuação', -1, 'Some (−2)×2 + 3×1.'], ['Saída da ReLU', 0, 'A ReLU zera valores negativos.'], ['Primeira classe (%)', 50, 'Exponenciais iguais dividem a massa ao meio.'],
    ], 'O neurônio retifica uma pontuação negativa e a softmax divide a massa entre logits iguais.'),
  },
  backprop: {
    title: 'Backpropagation por dentro',
    description: 'Siga os valores na ida e multiplique sensibilidades na volta.',
    intuition: 'Dois botões em série controlam o volume, e a música ficou alta demais. Você consegue medir o erro final, mas quer saber quanto cada botão contribuiu. Acompanhe o efeito de um pequeno giro em cada etapa.',
    labTitle: 'Grafo de treinamento',
    labIntro: 'Altere a entrada, os pesos e o alvo. Confira valores intermediários e as derivadas que voltam da perda.',
    worked: [
      part('Faça a passagem direta', math`
        <p>Coloque entrada 2 e pesos 1 e 3. O primeiro produto é 2 × 1 = 2. O segundo é 2 × 3 = 6. Para alvo 4, o erro assinado é 6 − 4 = 2 e a meia perda quadrática é 2²/2 = 2.</p>
        $$a=wx,\qquad \hat y=va,\qquad L=\tfrac12(\hat y-t)^2$$
        <p>\(x\) é a entrada, \(w,v\) os pesos, \(a\) a ativação intermediária, \(\hat y\) a previsão, \(t\) o alvo e \(L\) a perda. A identidade na camada oculta deixa os produtos visíveis.</p>`),
      part('Reutilize a derivada que chega', math`
        <p>Mudar a previsão por \(h\) altera a perda em \(((2+h)^2-4)/2=(4+4h+h^2-4)/2=2h+h^2/2\). Divida por \(h\) e tome o limite para obter 2. A previsão muda três vezes mais que a ativação, então a taxa em \(a\) vale 2 × 3 = 6. A ativação muda duas vezes mais que \(w\), então a taxa em \(w\) vale 6 × 2 = 12. Mudar \(v\) por \(h\) muda a previsão por \(2h\), então sua taxa vale 2 × 2 = 4.</p>
        $$\delta_y=\frac{\partial L}{\partial\hat y}=\hat y-t,\quad \delta_a=\delta_y v,\quad \frac{\partial L}{\partial w}=\delta_a x,\quad \frac{\partial L}{\partial v}=\delta_y a$$
        <p>\(\delta_y\) e \(\delta_a\) guardam sensibilidades. Para ReLU após uma pré-ativação \(z\), multiplique a sensibilidade que chega por 1 se \(z>0\) e por 0 se \(z<0\). Em zero, implementações costumam escolher 0. Se um valor alimentar múltiplos caminhos, some as contribuições. O ${term('Backpropagation')} percorre o grafo ao contrário e reaproveita as derivadas já calculadas.</p>`),
      part('Da derivada escalar à camada', math`
        <p>Para entradas 2 e 1, se a sensibilidade à pontuação vale 3, aumentar o primeiro peso em \(h\) muda a pontuação em \(2h\). O segundo peso muda a pontuação em \(h\). Os gradientes são 3 × 2 = 6 e 3 × 1 = 3.</p>
        $$z_i=\sum_j W_{ij}x_j+b_i,\quad \frac{\partial L}{\partial W_{ij}}=\frac{\partial L}{\partial z_i}x_j,\quad \frac{\partial L}{\partial b_i}=\frac{\partial L}{\partial z_i},\quad \frac{\partial L}{\partial x_j}=\sum_i\frac{\partial L}{\partial z_i}W_{ij}$$
        <p>\(i\) aponta para um neurônio de saída e \(j\) para uma entrada. A última soma acumula os neurônios que leem \(x_j\). A média dos gradientes dos exemplos corresponde ao gradiente da perda média por lote.</p>`),
    ],
    code: code('Guarde a ativação na ida e volte usando os pesos daquela passagem, antes de qualquer atualização.', 'const a = w * x;\nconst y = v * a;\nconst dy = y - target;\nconst dw = dy * v * x;\nconst dv = dy * a;'),
    gate: gate('Use x = 1, w = 2, v = 3 e alvo 4. Calcule a previsão e os dois gradientes da meia perda quadrática.', [
      ['Previsão', 6, 'Multiplique 1 × 2 e depois 2 × 3.'], ['∂L/∂w', 6, 'O erro 2 volta por v = 3 e x = 1.'], ['∂L/∂v', 4, 'O erro 2 multiplica a ativação a = 2.'],
    ], 'A sensibilidade da perda é reutilizada com um fator local diferente em cada ramo.'),
  },
  otimizadores: {
    title: 'Paisagens e otimizadores',
    description: 'Inspecione selas e vales estreitos e compare estratégias de atualização.',
    intuition: 'Imagine descer num terreno com vales profundos e passagens estreitas. Um passo grande pode jogar você de um lado ao outro, embora o fundo esteja longe na direção do vale. O jeito de acumular os passos muda a rota.',
    labTitle: 'Trajetórias de treino',
    labIntro: 'Compare otimizadores com o mesmo ponto inicial. Explore também normalização de lote e atalhos.',
    worked: [
      part('Identifique direções de curvaturas diferentes', math`
        <p>No terreno dado pela diferença entre os quadrados de duas coordenadas, a origem tem altura 0. Ir a (1, 0) sobe para 1. Ir a (0, 1) desce para −1. Essas direções opostas continuam existindo com passos menores. Uma inclinação zero, por si só, não distingue esse ponto de um mínimo.</p>
        $$L(x,y)=x^2-y^2,\qquad \nabla L=(2x,-2y),\qquad \nabla L(0,0)=(0,0)$$
        <p>\(L\) é a altura e \(\nabla L\) sua inclinação. Em um mínimo local, todos os movimentos suficientemente pequenos preservam ou aumentam a perda. Um ${term('Ponto de sela')} admite subida e descida. Um mínimo local pode ficar acima do mínimo global. O laboratório mostra dois poços de profundidades diferentes separados por uma sela.</p>
        <p>No vale quadrático do laboratório, um incremento de 1 no eixo horizontal muda o gradiente em 0,3. Na vertical, muda em 4. A razão de curvaturas \(4/0{,}3\approx13{,}3\) quantifica o mau condicionamento. Uma taxa adequada para a direção rasa pode causar oscilações na direção íngreme.</p>`),
      part('Estime, acumule e normalize o passo', math`
        <p>Dois exemplos dão gradientes 2 e 4. A média é (2 + 4)/2 = 3. Para peso 1 e taxa 0,1, o novo peso é 1 − 0,1 × 3 = 0,7. Um minilote com só o primeiro exemplo dá 1 − 0,1 × 2 = 0,8.</p>
        $$g_t=\frac{1}{|B_t|}\sum_{i\in B_t}\nabla_w\ell_i,\qquad w_t=w_{t-1}-\eta g_t$$
        <p>\(B_t\) é o lote no passo \(t\), \(|B_t|\) seu tamanho, \(g_t\) o gradiente estimado, \(\ell_i\) a perda do exemplo \(i\) e \(\eta\) a taxa. No ${term('SGD')}, a amostragem introduz variação. O laboratório usa gradientes com perturbações de média zero, simulando a variação de um minilote.</p>
        <p>Com gradientes sucessivos 2 e 4, ${term('Momentum')} com fator 0,9 acumula 0,9 × 0 + 2 = 2 e depois 0,9 × 2 + 4 = 5,8. Para ${term('RMSProp')}, use 0,99: a média móvel dos quadrados começa em 0,01 × 4 = 0,04 e vira 0,99 × 0,04 + 0,01 × 16 = 0,1996. O segundo passo divide 4 por √0,1996 + ε.</p>
        $$u_t=\beta_1u_{t-1}+g_t,\quad s_t=\beta_2s_{t-1}+(1-\beta_2)g_t^2$$
        $$\Delta w_{\rm Mom}=-\eta u_t,\qquad \Delta w_{\rm RMS}=-\eta\frac{g_t}{\sqrt{s_t}+\epsilon}$$
        <p>\(u_t\) é a velocidade acumulada e \(s_t\) a média móvel de quadrados. Os fatores \(\beta_1,\beta_2\) controlam quanto do passado fica e \(\epsilon>0\) evita divisão por zero. As operações sobre vetores ocorrem coordenada a coordenada.</p>
        <p>No primeiro passo de ${term('Adam')}, com gradiente 2, \(m_1=0,1\times2=0,2\) e \(s_1=0,01\times4=0,04\). Dividir por 0,1 e 0,01 recupera 2 e 4. Para taxa 0,1 e ε = 0,01, o passo é −0,1 × 2 ÷ (2 + 0,01) ≈ −0,0995.</p>
        $$m_t=\beta_1m_{t-1}+(1-\beta_1)g_t,\quad \widehat m_t=\frac{m_t}{1-\beta_1^t},\quad \widehat s_t=\frac{s_t}{1-\beta_2^t},\quad \Delta w_{\rm Adam}=-\eta\frac{\widehat m_t}{\sqrt{\widehat s_t}+\epsilon}$$
        <p>\(m_t\) é a média móvel de gradientes. Os chapéus indicam correção do início em zero: a soma dos pesos incorporados até o passo \(t\) é \((1-\beta)(1+\beta+\cdots+\beta^{t-1})=1-\beta^t\), pois multiplicar por \(1-\beta\) cancela os termos intermediários.</p>`),
      part('Altere a propagação pela arquitetura', math`
        <p>No lote (1, 3), a média é 2 e os desvios são −1 e 1. A variância é (1 + 1)/2 = 1. Centrando e dividindo pelo desvio, os valores ficam próximos de −1 e 1. Com ganho 2 e viés 1, saem aproximadamente −1 e 3.</p>
        $$\operatorname{BN}(x)=\gamma\frac{x-\mu_B}{\sqrt{\sigma_B^2+\epsilon}}+\beta$$
        <p>\(\mu_B\) e \(\sigma_B^2\) são média e variância da característica no lote. O ganho \(\gamma\) e o viés \(\beta\) são parâmetros treináveis. ${term('Batch Norm')} usa estatísticas do lote no treino e, usualmente, estimativas acumuladas na inferência.</p>
        <p>Se um bloco transforma x em 0,1x, dois blocos simples multiplicam por 0,1 × 0,1 = 0,01. Somar a entrada a cada bloco dá x + 0,1x = 1,1x. Dois blocos dão 1,1 × 1,1 = 1,21.</p>
        $$h_{k+1}=h_k+F_k(h_k),\qquad \frac{\partial h_{k+1}}{\partial h_k}=I+J_{F_k}(h_k)$$
        <p>\(h_k\) é o estado do bloco \(k\), \(F_k\) a transformação aprendida, \(I\) a identidade e \(J\) a Jacobiana. A ${term('Conexão residual')} acrescenta um caminho com derivada identidade. A dinâmica total ainda depende das derivadas dos blocos.</p>`),
    ],
    code: code('Adam guarda dois estados por peso. Normalização e atalhos entram na rede e mudam as derivadas recebidas pelo otimizador.', 'm = beta1 * m + (1 - beta1) * g;\ns = beta2 * s + (1 - beta2) * g ** 2;\nconst mHat = m / (1 - beta1 ** t);\nconst sHat = s / (1 - beta2 ** t);\nw -= eta * mHat / (Math.sqrt(sHat) + eps);'),
    gate: gate('O peso vale 2. Os gradientes do lote são 2 e 4, com taxa 0,5. Calcule o peso após um SGD. Em dois blocos residuais com F(x) = x, calcule a derivada total.', [
      ['Peso após SGD', .5, 'Média 3. Subtraia 0,5 × 3 de 2.'], ['Derivada residual', 4, 'Cada bloco soma x + x e tem derivada 2. Multiplique 2 × 2.'],
    ], 'O lote determina o passo. Os atalhos mudam a derivada local antes do otimizador.'),
  },
  cnns: {
    title: 'Convoluções e pooling',
    description: 'Deslize pesos sobre pixels e acompanhe como a saída responde ao deslocamento.',
    intuition: 'Um leitor de placas precisa detectar o traço de uma letra mesmo quando ela aparece em outro canto da foto. Imagine percorrer a imagem com uma pequena janela que procura o mesmo traço em cada lugar. A resposta muda de posição junto com a letra.',
    labTitle: 'Kernel sobre a imagem',
    labIntro: 'Deslize a janela selecionada por linha e coluna, troque o filtro e desloque os pixels. O modo Max pooling inspeciona um bloco da saída.',
    worked: [
      part('Faça a soma em uma janela', math`
        <p>Em uma linha de três pixels (0, 1, 1), aplique os pesos (−1, 0, 1). Os produtos são 0 × (−1) = 0, 1 × 0 = 0 e 1 × 1 = 1. A resposta vale 0 + 0 + 1 = 1. Na janela seguinte, reaproveite os mesmos três pesos. Em duas dimensões, repita a soma pelas linhas da janela.</p>
        $$Y_{r,c}=b+\sum_{i=0}^{H-1}\sum_{j=0}^{W-1}K_{i,j}X_{r+i,c+j}$$
        <p>\(X\) é a imagem, \(K\) o kernel de \(H\) linhas e \(W\) colunas, \(b\) o viés e \(Y\) o mapa de respostas. \((r,c)\) é a posição da janela e \((i,j)\) é a posição dentro dela. A ${term('Convolução')} de camadas CNN geralmente é implementada como correlação cruzada, sem inverter o kernel. Com vários canais de entrada, some também ao longo dos canais. Cada filtro produz um canal de saída.</p>`),
      part('Separe a posição da evidência', math`
        <p>Se uma janela com pixels (0, 1, 1) se desloca uma coluna dentro da imagem, a soma continua 1 na nova posição. Com respostas 1 e 3 no mesmo bloco, o máximo do bloco permanece 3 depois que as duas trocam de lugar.</p>
        $$Y[T_\Delta X]_{r,c}=\sum_{i,j}K_{i,j}X_{r+i-\Delta_r,c+j-\Delta_c}=Y[X]_{r-\Delta_r,c-\Delta_c}$$
        <p>\(T_\Delta\) desloca a entrada por \((\Delta_r,\Delta_c)\). A igualdade vale com passo unitário e onde as janelas e o tratamento da borda são compatíveis. É ${term('Equivariância')}: a resposta também se desloca. O ${term('Pooling')} reduz a resolução tomando, por exemplo, \(P_{r,c}=\max_{i,j\in\{0,1\}}Y_{2r+i,2c+j}\), em blocos de 2 por 2. Movimentos que cruzam blocos ou bordas ainda podem mudar \(P\).</p>`),
    ],
    code: code('A mesma matriz de pesos é lida por cada posição. Uma camada densa com pesos próprios em cada janela perderia esse compartilhamento.', 'let y = bias;\nfor (let i = 0; i < kernel.length; i++) {\n  for (let j = 0; j < kernel[i].length; j++) y += kernel[i][j] * pixels[r+i][c+j];\n}'),
    gate: gate('Deslize o filtro (−1, 1) sobre (1, 3, 2) com passo 1 e sem preenchimento. Calcule as duas saídas e depois o máximo.', [
      ['Primeira janela', 2, 'Calcule −1×1 + 1×3.'], ['Segunda janela', -1, 'Reaplique −1 e 1 a 3 e 2.'], ['Max pooling', 2, 'Escolha o maior entre as duas respostas.'],
    ], 'As janelas compartilham os pesos, e o pooling resume a resposta mais forte.'),
  },
  sequencias: {
    title: 'Sequências e memória',
    description: 'Desenrole uma recorrência e acompanhe o sinal e sua derivada ao longo do tempo.',
    intuition: 'Ao ouvir uma frase longa, a primeira palavra pode voltar a importar perto do final. Você pode repetir um lembrete a cada trecho, mas ele vai enfraquecer se cada passagem conservar só uma parte dele. Uma memória controlada ajuda a decidir o que guardar.',
    labTitle: 'Quanto sobra do primeiro pulso?',
    labIntro: 'Aumente o comprimento da sequência e varie o peso da RNN. Na célula LSTM, controle quanto a memória retém.',
    worked: [
      part('Repita a mesma regra em vários passos', math`
        <p>O estado começa em 2. Sem novas entradas, multiplicar por 0,5 dá 1 e depois 0,5. Se o estado inicial aumentar em 0,1, o primeiro estado aumenta em 0,05 e o último em 0,025. A taxa de mudança do último em relação ao primeiro é 0,025/0,1 = 0,25.</p>
        $$h_t=\phi(Wh_{t-1}+Ux_t+b),\qquad \frac{\partial h_T}{\partial h_0}=J_TJ_{T-1}\cdots J_1$$
        <p>\(h_t\) é o estado da ${term('RNN')} no tempo \(t\), \(x_t\) a entrada, \(W\) a matriz recorrente, \(U\) os pesos de entrada, \(b\) o viés e \(\phi\) a ativação. \(T\) é o último passo e \(J_t=\partial h_t/\partial h_{t-1}\). O mesmo \(W\) é usado a cada passo. No caso linear escalar, cada \(J_t\) vale o peso. Dois fatores 0,5 dão 0,25; dois fatores 2 dão 4. Produtos longos podem desaparecer ou explodir.</p>
        <p>Em ${term('BPTT')}, desenrolamos a recorrência e usamos a regra da cadeia na ordem inversa. Se a perda é \(L=\sum_t\ell_t(h_t)\), a sensibilidade coluna em \(h_t\) é a derivada local de \(\ell_t\) somada a \(J_{t+1}^\top\delta_{t+1}\), que vem dos passos seguintes. O gradiente de \(W\) soma contribuições de todos os usos de \(W\).</p>`),
      part('Crie um caminho de memória controlado', math`
        <p>Guarde 2 na célula. Se ela retém 0,9 e não recebe novidade, fica 0,9 × 2 = 1,8 e depois 0,9 × 1,8 = 1,62. O caminho direto tem derivada 0,9 × 0,9 = 0,81. Se a próxima entrada precisar escrever 0,5, multiplique esse candidato pela abertura do portão de entrada e some ao que foi retido.</p>
        $$c_t=f_t\odot c_{t-1}+i_t\odot\tilde c_t,\qquad h_t=o_t\odot\tanh(c_t)$$
        <p>Na ${term('LSTM')}, \(c_t\) é a célula, \(\tilde c_t\) o candidato, \(f_t\) o portão de esquecimento, \(i_t\) o de entrada e \(o_t\) o de saída. Portões são sigmoides de combinações aprendidas de entrada e estado anterior. O candidato costuma usar tangente hiperbólica, \(\tanh\). \(\odot\) multiplica por coordenada. Mantendo portões fixos, o caminho direto multiplica os fatores de esquecimento. A derivada total inclui também caminhos pelos próprios portões.</p>`),
    ],
    code: code('Um laço no tempo reutiliza parâmetros. A cadeia de estados salvos permite BPTT e a soma dos gradientes de pesos compartilhados.', 'for (const x of sequence) {\n  const gates = computeGates(x, h);\n  c = c.map((v, j) => gates.f[j] * v + gates.i[j] * gates.candidate[j]);\n  h = c.map((v, j) => gates.o[j] * Math.tanh(v));\n}'),
    gate: gate('Depois de um pulso que deixa h₀ = 2, uma RNN linear usa peso 0,5 em três passos sem entrada. Informe o estado final e sua taxa em relação a h₀.', [
      ['Estado final', .25, 'Multiplique 2 por 0,5 três vezes.'], ['Derivada em h₀', .125, 'O fator total é 0,5 × 0,5 × 0,5.'],
    ], 'O valor transportado e a derivada recebem o mesmo multiplicador em cada passo desta RNN linear.'),
  },
  atencao: {
    title: 'Mecanismo de atenção',
    description: 'Aprenda a consultar posições da sequência com pesos que mudam a cada pedido.',
    intuition: 'Alguém pergunta o nome citado no começo de uma história. Você pode lembrar apenas do resumo final ou voltar às frases em que o nome provavelmente aparece. A segunda estratégia permite buscar um detalhe sem carregá-lo inteiro na memória.',
    labTitle: 'Consulta dinâmica da sequência',
    labIntro: 'Mude a posição do token relevante, o comprimento e a força da evidência. Compare a busca com um estado que perde informação a cada passo.',
    worked: [
      part('Consulte o que é relevante agora', math`
        <p>Suponha que um resumo retenha metade da informação por passo. Um detalhe de intensidade 1 no primeiro passo chega após dois passos com 1 × 0,5 × 0,5 = 0,25. Se o decodificador puder consultar posições individuais, ele pode ler diretamente o detalhe anterior.</p>
        <p>Use uma consulta escalar 1. Duas chaves são 0 e ln 3. Os produtos são 0 e ln 3. Exponenciando obtemos 1 e 3, e normalizando os pesos ficam 1/4 e 3/4. Se os valores são 2 e 6, a leitura vale 2/4 + 18/4 = 5.</p>
        $$s_i=\frac{q\cdot k_i}{\sqrt{d_k}},\qquad a_i=\frac{e^{s_i}}{\sum_j e^{s_j}},\qquad o=\sum_i a_i v_i$$
        <p>\(q\) é a consulta, \(k_i\) a chave da posição \(i\), \(v_i\) o valor naquele local e \(d_k\) a dimensão das chaves e consultas. \(s_i\) mede relevância, \(a_i\) normaliza os escores e \(o\) é o contexto. Em \(d_k=1\) o divisor é 1. Se os componentes dos vetores são aproximadamente independentes e com variância 1 e média zero, o produto interno soma \(d_k\) termos de variância 1. Dividir por \(\sqrt{d_k}\) estabiliza a escala típica.</p>`),
      part('Do resumo único à leitura por passo', math`
        <p>Se outra consulta der pesos 3/4 e 1/4 sobre os mesmos valores, a leitura muda para 6/4 + 6/4 = 3. A memória dos valores permanece, mas a pergunta muda a resposta. No encoder–decoder com vetor único, perguntas diferentes partem do mesmo resumo já comprimido.</p>
        $$Q=X_{\rm dec}W_Q,\quad K=X_{\rm enc}W_K,\quad V=X_{\rm enc}W_V,\quad O=\operatorname{softmax}_{\rm linha}\left(QK^\top/\sqrt{d_k}\right)V$$
        <p>\(X_{\rm dec}\) e \(X_{\rm enc}\) têm estados do decodificador e do codificador por linha. \(W_Q,W_K,W_V\) são projeções treináveis. Cada linha de \(QK^\top\) compara uma consulta às chaves. A softmax normaliza essa linha, e a multiplicação final mistura valores. Na autoatenção os três conjuntos vêm da mesma sequência. Máscaras escondem posições indevidas, e informações de posição permitem distinguir ordens. A ${term('Atenção')} encurta a rota entre posições distantes, com custo de comparações que pode crescer quadraticamente em autoatenção densa.</p>`),
    ],
    code: code('Use uma consulta por posição de saída. Projeções diferentes permitem separar como buscar cada token do valor que ele oferece.', 'const scores = keys.map(k => dot(query, k) / Math.sqrt(query.length));\nconst weights = softmax(scores);\nconst output = values[0].map((_, j) => values.reduce((total, v, i) => total + weights[i] * v[j], 0));'),
    gate: gate('Dois tokens têm exponenciais de escores 1 e 3. Os valores são 2 e 6. Calcule o peso do segundo em porcentagem e a saída ponderada.', [
      ['Peso do segundo (%)', 75, 'Divida 3 por 1 + 3 e converta para porcentagem.'], ['Contexto', 5, 'Some 0,25 × 2 e 0,75 × 6.'],
    ], 'Os escores definem a distribuição de leitura, e os valores definem o que é lido.'),
  },
  latentes: {
    title: 'Modelos generativos e espaço latente',
    description: 'Comprima observações, reconstrua-as e explore o que muda quando você amostra uma representação.',
    intuition: 'Você quer guardar vários desenhos com poucos números. Se formas parecidas compartilham características, talvez seja possível descrever cada desenho com um código curto. Ao variar esse código, você também pode produzir formas que ainda não viu.',
    labTitle: 'Reconstrução e amostragem',
    labIntro: 'Gire o eixo do código, observe os resíduos e depois amostre códigos para alimentar um decodificador curvo.',
    worked: [
      part('Comprima e recupere', math`
        <p>Use a observação (2, 1) e retenha só a coordenada horizontal. O código vale 2. Reconstrua como (2, 0). O erro é (0, 1), com quadrados 0 e 1 e soma 1. Uma direção que acompanha melhor os dados pode reduzir esse resíduo.</p>
        $$z=f_\phi(x),\qquad \hat x=g_\theta(z),\qquad L_{\rm rec}=\|x-\hat x\|_2^2=\sum_j(x_j-\hat x_j)^2$$
        <p>\(f_\phi\) é o codificador com pesos \(\phi\), \(g_\theta\) é o decodificador, \(z\) é a ${term('Variável latente')} e \(\hat x\) é a ${term('Reconstrução')}. \(j\) percorre as características. Num autoencoder linear com gargalo e erro quadrático, um ótimo global pode recuperar o subespaço do PCA para dados centralizados. A base ou a escala das coordenadas latentes pode ser diferente. Funções não lineares podem aprender superfícies curvas.</p>`),
      part('Transforme amostras em novos dados', math`
        <p>Se um código tem média 2 e desvio 0,5, use dois ruídos padronizados −1 e 1. Os códigos são 2 + 0,5 × (−1) = 1,5 e 2 + 0,5 × 1 = 2,5. Um decodificador que duplica os códigos gera 3 e 5. O modo amostragem usa uma curva em vez de duplicar.</p>
        $$z=\mu+\sigma\odot\varepsilon,\quad \varepsilon\sim\mathcal N(0,I),\qquad p_\theta(x)=\int p_\theta(x\mid z)p(z)\,dz$$
        <p>\(\mu\) e \(\sigma\) são média e desvio, \(\varepsilon\) é ruído padrão, \(\odot\) multiplica por coordenada e \(\sim\) significa “amostrado de”. \(p(z)\) é a distribuição latente e \(p_\theta(x\mid z)\) a distribuição de observações dado o código. A integral agrega todos os códigos. Na geração, amostre da priori e depois da saída condicional. Um autoencoder determinístico não especifica por si só uma distribuição latente adequada para amostragem.</p>`),
      part('Conecte reconstrução e variacional', math`
        <p>Suponha dois códigos igualmente prováveis e verossimilhanças de 0,2 e 0,6 para o dado observado. Some os caminhos: 0,5 × 0,2 + 0,5 × 0,6 = 0,4. A posteriori para o segundo código vale 0,3/0,4 = 0,75. Quando há muitos códigos contínuos, calcular a distribuição exata pode ser difícil.</p>
        $$\log p_\theta(x)=\log\mathbb E_{q_\phi(z\mid x)}\left[\frac{p_\theta(x\mid z)p(z)}{q_\phi(z\mid x)}\right]\ge \mathbb E_q[\log p_\theta(x\mid z)]-D_{\rm KL}(q_\phi(z\mid x)\|p(z))$$
        <p>\(q_\phi\) é o codificador probabilístico. Ao calcular a média do quociente, sua densidade cancela com a densidade da média, desde que cubra o suporte necessário. A concavidade do log dá a desigualdade. Distribuir o log do quociente separa a reconstrução esperada de \(\mathbb E_q[\log p(z)-\log q]\), que é o negativo da KL. Maximizar esse limite treina um VAE. A construção acima do código como média mais ruído escalado permite diferenciar a perda em relação ao codificador.</p>`),
    ],
    code: code('Durante o treino reparametrize o ruído para que a derivada flua pela média e pelo desvio. Na geração, obtenha o código da priori.', 'const z = mu.map((m, j) => m + sigma[j] * noise[j]);\nconst reconstruction = decoder(z);\nconst loss = reconstructionNLL(x, reconstruction) + klToPrior(mu, sigma);'),
    gate: gate('O codificador guarda só a primeira coordenada de (2, 3). O decodificador põe zero na segunda. Calcule o código e a soma dos quadrados do resíduo. Em outro caso, use média 2, desvio 0,5 e ruído −2.', [
      ['Código determinístico', 2, 'Retenha a primeira coordenada.'], ['Erro quadrático', 9, 'O resíduo é (0, 3). Some 0² + 3².'], ['Amostra latente', 1, 'Use 2 + 0,5 × (−2).'],
    ], 'O código determinístico comprime, e a amostragem usa uma distribuição para selecionar um código.'),
  },
  pesquisa: {
    title: 'Leitura de artigos e ablações',
    description: 'Transforme uma afirmação de um artigo em uma comparação controlada e reproduzível.',
    intuition: 'Uma equipe diz que a nova peça de um aparelho melhorou o resultado. Na nova versão ela também usou mais material e um teste diferente. Como descobrir qual mudança realmente ajudou?',
    labTitle: 'Ablacione a regularização',
    labIntro: 'Controle e intervenção usam a mesma amostra e capacidade. Ajuste a força da penalidade e repita com novas sementes.',
    worked: [
      part('Leia uma afirmação até encontrar sua medida', math`
        <p>Leia primeiro resumo e figuras para localizar a afirmação. Em métodos, anote conjunto de dados, divisão, métricas, comparação de referência e orçamento. Em resultados, registre as condições em que a afirmação vale. Tente reproduzir uma condição antes de propor mudança.</p>
        <p>O controle tem erro 5 e o modelo com uma intervenção tem erro 3. A diferença orientada é 3 − 5 = −2. Se uma segunda semente produz 4 e 5, a diferença é 5 − 4 = +1. A média das duas diferenças é (−2 + 1)/2 = −0,5. Essas duas observações dão evidência limitada.</p>
        $$\Delta_s=m_{s,\rm intervenção}-m_{s,\rm controle},\qquad \overline\Delta=\frac1S\sum_{s=1}^S\Delta_s$$
        <p>\(s\) indica a semente, \(m\) a métrica e \(S\) o número de pares. Se a métrica for perda, um \(\Delta_s<0\) favorece a intervenção. Informe a dispersão empírica entre pares e as sementes. Para inferência sobre uma população, defina a unidade amostral e justifique o procedimento de incerteza.</p>`),
      part('Formule hipótese e fixe a comparação', math`
        <p>Uma hipótese falsificável: “Sob o grau 9 e ruído 0,5, L2 reduz a perda de referência média sobre as sementes predefinidas.” Fixe a métrica, as sementes, a capacidade, o orçamento e o protocolo de avaliação antes de rodar. Altere só a penalidade. Um resultado oposto testa a hipótese mesmo quando não é o resultado esperado.</p>
        <p>Se três diferenças forem −2, +1 e −2, a média é (−2 + 1 − 2)/3 = −1. Os desvios são −1, +2 e −1. A variância amostral é (1 + 4 + 1)/2 = 3. O desvio amostral é √3, maior que a magnitude da média.</p>
        $$s_\Delta^2=\frac{1}{S-1}\sum_s (\Delta_s-\overline\Delta)^2$$
        <p>\(s_\Delta^2\) é a variância entre pares, para \(S>1\). Uma ${term('Ablação')} mede a contribuição nas condições testadas. Se você escolher o melhor valor no teste, selecionar apenas sementes favoráveis ou alterar orçamento e componente juntos, a leitura do efeito fica comprometida. Use validação para escolha, mantenha o teste reservado e documente resultados que contrariem a hipótese.</p>`),
    ],
    code: code('Registre configurações e métricas dos dois braços por semente. Compartilhe a divisão e fixe o restante do protocolo.', 'const paired = seeds.map(seed => {\n  const split = makeSplit(seed);\n  const control = run({ seed, split, lambda: 0 });\n  const treatment = run({ seed, split, lambda: plannedLambda });\n  return { seed, control, treatment, delta: treatment.error - control.error };\n});'),
    gate: gate('Em duas sementes, as perdas do controle são 6 e 4. A intervenção produz 3 e 5 respectivamente. Calcule a diferença intervenção − controle nas duas sementes e a média.', [
      ['Diferença na semente 1', -3, 'Calcule 3 − 6.'], ['Diferença na semente 2', 1, 'Calcule 5 − 4.'], ['Diferença média', -1, 'Some −3 e +1 e divida por dois.'],
    ], 'A média favorece a intervenção neste exemplo, embora uma semente isolada mostre piora.'),
  },
};
