export const glossary = {
  'Vetor': 'Lista ordenada de números. Em duas dimensões, pode representar um ponto ou o deslocamento da origem até esse ponto.',
  'Norma': 'Medida do tamanho de um vetor. A L1 soma distâncias por eixo e a L2 mede a distância em linha reta.',
  'Produto interno': 'Multiplica os componentes correspondentes de dois vetores e soma os resultados.',
  'Similaridade por cosseno': 'Compara direções em uma escala de −1 a 1. Precisa de dois vetores de comprimento diferente de zero.',
  'Matriz de design': 'Tabela em que cada linha representa uma observação e cada coluna representa uma característica.',
  'Cisalhamento': 'Transformação que desloca uma coordenada proporcionalmente à outra, como empurrar o topo de uma pilha de cartas.',
  'Autovetor': 'Vetor diferente de zero que, após uma transformação, permanece na mesma reta que passava pela origem.',
  'Autovalor': 'Fator que multiplica um autovetor quando a transformação é aplicada.',
  'SVD': 'Decomposição em direções ortogonais de entrada e saída e fatores de escala não negativos.',
  'PCA': 'Método que centraliza os dados e encontra direções ortogonais ordenadas pela variância projetada.',
  'Derivada': 'Taxa instantânea de mudança da saída em relação a uma entrada.',
  'Gradiente': 'Vetor com uma derivada parcial para cada entrada de uma função escalar.',
  'Jacobiana': 'Tabela das derivadas parciais. Cada linha é uma saída e cada coluna é uma entrada.',
  'Regra da cadeia': 'Combina as taxas de mudança em etapas sucessivas. Em um grafo, multiplica ao longo do caminho e soma entre caminhos.',
  'Taxa de aprendizado': 'Multiplicador que define o tamanho do passo na direção oposta ao gradiente.',
};

const math = String.raw;
const term = (name) => `<button type="button" class="term" data-term="${name}">${name}</button>`;

export const lessons = {
  vetores: {
    title: 'Vetores e similaridade',
    description: 'Represente dados como setas e descubra como medir o quanto duas direções se parecem.',
    intuition: 'Imagine que você quer recomendar músicas usando duas notas: energia e ritmo. Duas faixas podem ter intensidades diferentes e ainda assim combinar as notas na mesma proporção. Como medir essa semelhança?',
    labTitle: 'Explorador de vetores',
    labIntro: 'Ajuste as coordenadas de u e v. Observe como o comprimento e o ângulo entre as setas mudam.',
    worked: [
      { title: 'Dois jeitos de medir distância', html: math`
        <p>Parta da origem e chegue a (3, 4). Andando pela malha, você percorre 3 na horizontal e 4 na vertical: 3 + 4 = 7. Em linha reta, os lados formam um triângulo: 3² + 4² = 9 + 16 = 25, logo a distância é √25 = 5.</p>
        <p>Chamamos esse deslocamento de ${term('Vetor')} e cada medida de tamanho de ${term('Norma')}.</p>
        $$\|u\|_1=\sum_{i=1}^d|u_i|,\qquad \|u\|_2=\sqrt{\sum_{i=1}^d u_i^2}$$
        <p><span class="symbol" tabindex="0" data-tip="Número de coordenadas do vetor.">\(d\)</span> é o número de coordenadas, <span class="symbol" tabindex="0" data-tip="Valor da coordenada na posição i.">\(u_i\)</span> é a coordenada na posição \(i\), e \(|u_i|\) é seu valor absoluto. O símbolo \(\sum\) manda somar os termos da posição 1 até a posição \(d\). Os índices nas normas indicam a medida escolhida.</p>` },
      { title: 'Da multiplicação ao ângulo', html: math`
        <p>Compare (3, 4) com (1, 0). Multiplique as coordenadas na mesma posição: 3 × 1 = 3 e 4 × 0 = 0. Some para obter 3 + 0 = 3. Os comprimentos são 5 e 1. Divida 3 por 5 × 1 para chegar a 0,6.</p>
        <p>A soma é o ${term('Produto interno')}. Dividir pelo produto dos comprimentos dá a ${term('Similaridade por cosseno')}.</p>
        $$u\cdot v=\sum_{i=1}^d u_i v_i,\qquad \cos\theta=\frac{u\cdot v}{\|u\|_2\|v\|_2}$$
        <p><span class="symbol" tabindex="0" data-tip="Abertura entre as duas setas.">\(\theta\)</span> é o ângulo entre os vetores. Cosseno 1 indica a mesma direção, 0 indica perpendicularidade e −1 indica direções opostas. Se um vetor for nulo, a divisão fica indefinida.</p>` },
    ],
    code: { text: 'Um neurônio calcula um produto interno entre a entrada x e os pesos w, depois soma o viés b. Em um sistema de busca semântica, vetores normalizados têm comprimento 1 e seu produto interno já é a similaridade por cosseno.', sample: 'const z = x.reduce((total, xi, i) => total + xi * w[i], b);' },
    gate: {
      prompt: 'Considere u = (−3, 4) e v = (1, 0). Calcule as duas normas de u, o produto interno e o cosseno.',
      fields: [
        ['Norma L1 de u', 7, 'Some as magnitudes: |−3| + |4|.'],
        ['Norma L2 de u', 5, 'Eleve as coordenadas ao quadrado, some 9 e 16 e tire a raiz.'],
        ['Produto interno', -3, 'Multiplique posições correspondentes: (−3)×1 e 4×0.'],
        ['Cosseno', -0.6, 'Divida o produto interno negativo por 5 × 1.'],
      ],
      success: 'Você calculou tamanhos e direção corretamente. O cosseno negativo indica um ângulo maior que 90°.',
    },
  },
  matrizes: {
    title: 'Matrizes e transformações',
    description: 'Organize dados em tabelas e veja como uma matriz transforma o espaço.',
    intuition: 'Você quer ajustar várias fotos com a mesma edição: girar, esticar ou inclinar. Em vez de arrastar cada pixel, descreva uma única regra que mova todos os pontos.',
    labTitle: 'Transformações no plano',
    labIntro: 'Experimente girar, escalar e cisalhar a malha. Compare a forma original tracejada com a transformada.',
    worked: [
      { title: 'Uma tabela de observações', html: math`
        <p>Duas fotos têm larguras 2 e 4 e alturas 1 e 3. Faça uma linha (2, 1) para a primeira foto e uma linha (4, 3) para a segunda. A segunda coluna é então (1, 3): só alturas.</p>
        $$X=\begin{bmatrix}2&1\\4&3\end{bmatrix},\qquad X_{2,1}=4$$
        <p>Essa é a ${term('Matriz de design')}. Em \(X_{i,j}\), \(i\) seleciona a observação e \(j\) a característica. Assim \(X_{2,1}\) é a largura da segunda foto.</p>` },
      { title: 'Uma regra para mover pontos', html: math`
        <p>Pegue o ponto (2, 1). Girar 90° no sentido anti-horário troca a posição das coordenadas e nega a nova horizontal: (−1, 2). Escalar horizontalmente por 2 multiplica 2 × 2 = 4 e preserva 1: (4, 1). Inclinar horizontalmente por 1 soma 1 × 1 à primeira coordenada: (3, 1).</p>
        <p>Na rotação, a seta (1, 0) vira (0, 1), enquanto (0, 1) vira (−1, 0). Coloque essas imagens nas colunas. Para obter cada saída, multiplique a linha correspondente pelas coordenadas de entrada e some:</p>
        $$R_{90}\begin{bmatrix}2\\1\end{bmatrix}=\begin{bmatrix}0&-1\\1&0\end{bmatrix}\begin{bmatrix}2\\1\end{bmatrix}=\begin{bmatrix}0(2)-1(1)\\1(2)+0(1)\end{bmatrix}=\begin{bmatrix}-1\\2\end{bmatrix}$$
        <p>Aplicando a mesma construção às outras regras, chegamos às formas gerais:</p>
        $$R_\theta=\begin{bmatrix}\cos\theta&-\sin\theta\\\sin\theta&\cos\theta\end{bmatrix},\quad S=\begin{bmatrix}s_x&0\\0&s_y\end{bmatrix},\quad H=\begin{bmatrix}1&k\\0&1\end{bmatrix}$$
        <p>\(R_\theta\) gira pelo ângulo \(\theta\). \(S\) escala os eixos pelos fatores \(s_x\) e \(s_y\). \(H\) faz ${term('Cisalhamento')} horizontal pelo fator \(k\). Se \(p\) for um vetor-coluna de entrada e \(A\) uma dessas matrizes, \(Ap\) é o ponto transformado.</p>` },
    ],
    code: { text: 'Com exemplos nas linhas de X e pesos nas linhas de W (uma linha por neurônio), uma camada densa calcula XWᵀ. Cada célula da saída é o produto interno de um exemplo com os pesos de um neurônio, mais seu viés.', sample: 'const output = X.map(x => W.map((w, j) =>\n  x.reduce((sum, xi, i) => sum + xi * w[i], b[j])));' },
    gate: {
      prompt: 'Gire (2, 1) em 90° no sentido anti-horário. Depois, aplique um cisalhamento horizontal de fator 2 ao ponto girado.',
      fields: [
        ['Coordenada x final', 3, 'A rotação dá (−1, 2). O cisalhamento soma 2 vezes a altura à coordenada horizontal.'],
        ['Coordenada y final', 2, 'A rotação leva o x original para y. O cisalhamento horizontal mantém y.'],
      ],
      success: 'O ponto passa por (−1, 2) e termina em (3, 2). A ordem é parte da transformação.',
    },
  },
  decomposicoes: {
    title: 'Decomposições',
    description: 'Encontre direções especiais, separe escalas e comprima dados com PCA.',
    intuition: 'Você quer guardar a trajetória de um trem com menos números. Se os pontos se espalham principalmente ao longo da ferrovia, guardar a posição ao longo do trilho pode preservar quase toda a informação. Qual direção você deveria escolher?',
    labTitle: 'Direções e projeções',
    labIntro: 'Alterne entre autovetores, SVD e PCA. Mude a direção ou a escala e observe a informação preservada.',
    worked: [
      { title: 'Quando uma seta mantém sua reta', html: math`
        <p>Imagine uma régua que duplica todos os deslocamentos horizontais e preserva os verticais. (1, 0) vira (2, 0), duas vezes a seta inicial. (0, 1) fica (0, 1), uma vez a seta inicial. Já (1, 1) vira (2, 1), que aponta para outra reta.</p>
        $$A=\begin{bmatrix}2&0\\0&1\end{bmatrix},\qquad Aq=\lambda q,\qquad q\ne 0$$
        <p>\(A\) é a transformação, \(q\) é um ${term('Autovetor')} e \(\lambda\) é seu ${term('Autovalor')}. Neste exemplo, os eixos têm autovalores 2 e 1.</p>` },
      { title: 'Da entrada à saída por três operações', html: math`
        <p>Agora troque os eixos e dê escala 2 à direção horizontal original, escala 1 à vertical. A entrada (1, 1) passa primeiro pelas escalas e vira (2, 1). Depois da troca, vira (1, 2). Podemos recuperar as duas direções de entrada aplicando a transformação separadamente: (1, 0) vira (0, 2) e (0, 1) vira (1, 0).</p>
        $$A=\begin{bmatrix}0&1\\2&0\end{bmatrix}=\underbrace{\begin{bmatrix}0&1\\1&0\end{bmatrix}}_{U}\underbrace{\begin{bmatrix}2&0\\0&1\end{bmatrix}}_{\Sigma}\underbrace{\begin{bmatrix}1&0\\0&1\end{bmatrix}}_{V^\top}$$
        <p>Na ${term('SVD')}, \(V^\top\) expressa a entrada nas direções ortonormais de entrada (aqui, os eixos originais), \(\Sigma\) multiplica pelos valores singulares e \(U\) posiciona o resultado nas direções de saída. O sobrescrito \(\top\) troca linhas e colunas.  Como as colunas de \(U\) são unitárias e perpendiculares, \(U^\top U=I\), em que \(I\) é a identidade. Ao transpor o produto, a ordem dos fatores se inverte. Neste caso quadrado, \(\Sigma\) é diagonal e \(\Sigma^\top=\Sigma\).</p>
        $$A^\top A=(U\Sigma V^\top)^\top(U\Sigma V^\top)=V\Sigma U^\top U\Sigma V^\top=V\Sigma^2 V^\top$$
        <p>Multiplique esse resultado por uma coluna \(v_j\) de \(V\). Como \(V^\top v_j=e_j\), o vetor que vale 1 na posição \(j\) e zero nas demais, \(V\Sigma^2e_j=V(\sigma_j^2e_j)=\sigma_j^2v_j\). Assim, as direções de entrada são autovetores de \(A^\top A\) e as escalas são as raízes de seus autovalores. Zerar a escala menor faz (1, 1) virar (0, 2): perde-se a contribuição de tamanho 1.</p>` },
      { title: 'Qual projeção preserva mais variância?', html: math`
        <p>Use os pontos (1, 1) e (3, 3). A média de cada coordenada é (1 + 3)/2 = 2. Subtraindo (2, 2), sobram (−1, −1) e (1, 1). Projetados no eixo horizontal, os escores são −1 e 1, com média dos quadrados (1 + 1)/2 = 1. Na diagonal, a direção unitária é (1, 1)/√2. Os escores são −2/√2 e 2/√2, com média dos quadrados (2 + 2)/2 = 2. Guardar só o escore na diagonal basta para reconstruir cada ponto: o escore √2 vezes a direção unitária dá (1, 1), e somar (2, 2) recupera (3, 3).</p>
        $$z_i=(x_i-\mu)\cdot q,\quad \hat x_i=\mu+z_i q,\quad C=\frac{X_c^\top X_c}{n},\quad \frac{\sum_i z_i^2}{n}=q^\top Cq$$
        <p>\(x_i\) é uma observação, \(\mu\) é a média, \(q\) é unitário, \(z_i\) é o escore, \(\hat x_i\) é a reconstrução e \(X_c\) contém as \(n\) observações centralizadas. A matriz \(C\) guarda covariâncias, usando a convenção de dividir por \(n\). Como \(z=X_cq\), a variância é \(z^\top z/n=(X_c q)^\top(X_c q)/n=q^\top Cq\).</p>
        <p>No ${term('PCA')}, escreva \(q=\sum_j a_j v_j\) na base ortonormal dos autovetores \(v_j\) de \(C\). Vale \(\sum_j a_j^2=1\). Como \(Cv_j=\lambda_jv_j\) e os produtos entre autovetores distintos são zero, \(q^\top Cq=\sum_j a_j^2\lambda_j\). Essa média ponderada nunca supera o maior autovalor e o atinge ao escolher seu autovetor. Pela SVD de \(X_c\), as mesmas direções aparecem em \(V\) e as variâncias são \(\sigma_j^2/n\), em que \(\sigma_j\) são os valores singulares.</p>` },
    ],
    code: { text: 'Para comprimir uma camada linear W, preserve k valores singulares e implemente duas camadas menores em sequência. A primeira reduz a dimensão para k e a segunda expande para a dimensão de saída.', sample: 'const matvec = (A, v) => A.map(row =>\n  row.reduce((sum, a, i) => sum + a * v[i], 0));\nconst latent = matvec(VtK, x);\nconst output = matvec(UK, latent.map((value, j) => sigmaK[j] * value));' },
    gate: {
      prompt: 'As observações (1, 0) e (3, 0) estão alinhadas horizontalmente. Com a convenção de dividir por n, encontre a variância na primeira direção principal. Quantas dimensões são suficientes para reconstruir os dados exatamente?',
      fields: [
        ['Variância principal', 1, 'Subtraia a média (2, 0). Os escores no eixo horizontal são −1 e 1. Tire a média dos quadrados.'],
        ['Dimensões necessárias', 1, 'A dispersão vertical é zero. Um escore horizontal por ponto, junto com a média, recupera os dados.'],
      ],
      success: 'Uma dimensão preserva toda a variância. A segunda componente tem variância zero.',
    },
  },
  calculo: {
    title: 'Cálculo e otimização',
    description: 'Acompanhe taxas de mudança e propague derivadas por um grafo.',
    intuition: 'Você está ajustando dois botões para deixar a previsão de um modelo mais precisa. Se girar cada botão um pouquinho, quanto o erro muda? Use essas pequenas mudanças para decidir em que sentido girar.',
    labTitle: 'Inclinações e fluxos',
    labIntro: 'Manipule a tangente, o passo do gradiente, as setas da Jacobiana ou os valores que passam pelo grafo.',
    worked: [
      { title: 'De uma diferença à inclinação instantânea', html: math`
        <p>Use a perda igual ao quadrado do botão e comece em 2. A perda é 4. Se mover 0,1, ela sobe para 4,41: a inclinação média é (4,41 − 4)/0,1 = 4,1. Se mover 0,01, a nova perda é 4,0401: a inclinação é 4,01. A taxa se aproxima de 4.</p>
        $$\frac{(x+h)^2-x^2}{h}=\frac{x^2+2xh+h^2-x^2}{h}=2x+h\;\xrightarrow{h\to0}\;2x$$
        <p>\(x\) é a entrada e \(h\ne0\) é o deslocamento. O limite é a ${term('Derivada')} de \(x^2\).</p>` },
      { title: 'Dois botões e duas saídas', html: math`
        <p>Comece com (1, 2) e some os quadrados: 1² + 2² = 5. Variar o primeiro botão por \(h\) muda a perda em \((1+h)^2-1=2h+h^2\). Variar o segundo muda em \((2+h)^2-4=4h+h^2\). Divida por \(h\) e deixe \(h\) tender a zero: as taxas são 2 e 4. Com passo 0,1, subtraia (0,2, 0,4) e obtenha (0,8, 1,6); a nova perda é 0,64 + 2,56 = 3,2.</p>
        $$L(x,y)=x^2+y^2,\qquad \nabla L=\begin{bmatrix}2x\\2y\end{bmatrix},\qquad p_{\text{novo}}=p-\eta\nabla L(p)$$
        <p>\(p\) agrupa as entradas. \(\nabla L\) é o ${term('Gradiente')} da perda \(L\) e \(\eta\) é a ${term('Taxa de aprendizado')}.</p>
        <p>Agora a primeira saída é o quadrado de x mais y, e a segunda é o produto xy. Variando x por \(h\), as saídas mudam por \(2xh+h^2\) e \(hy\). Variando y por \(h\), mudam por \(h\) e \(xh\). Divida por \(h\) e leve ao limite: a coluna de x é (2x, y) e a de y é (1, x). Em (1, 2), temos:</p>
        $$J_{ij}=\frac{\partial F_i}{\partial p_j},\qquad J_F(x,y)=\begin{bmatrix}2x&1\\y&x\end{bmatrix},\qquad J_F(1,2)=\begin{bmatrix}2&1\\2&1\end{bmatrix}$$
        <p>\(F_i\) é a saída na linha \(i\) e \(p_j\) é a entrada na coluna \(j\). O símbolo \(\partial\) indica que as outras entradas ficam fixas. Essa tabela é a ${term('Jacobiana')}.</p>` },
      { title: 'Multiplique taxas ao longo do grafo', html: math`
        <p>Com x = 2 e peso w = 3, o produto z vale 6. A perda é o quadrado de 6 − 2, então vale 16. Se x mudar por \(h\), z muda por \(3h\). Para uma mudança \(k\) em z, a perda varia por \((4+k)^2-16=8k+k^2\). Dividindo por \(k\) e tomando o limite, obtemos 8. Substitua \(k=3h\): a mudança de perda é \(24h+9h^2\). Dividir por \(h\) e tomar o limite dá 24, o mesmo que 8 × 3.</p>
        $$z=wx,\qquad L=(z-t)^2,\qquad \frac{\partial L}{\partial x}=\frac{\partial L}{\partial z}\frac{\partial z}{\partial x}=2(z-t)w$$
        <p>\(t\) é o alvo. A ${term('Regra da cadeia')} combina a taxa de mudança da perda em relação a \(z\) com a taxa de mudança de \(z\) em relação a \(x\). Para compor duas funções vetoriais, multiplique as Jacobianas na ordem \(J_{G\circ F}=J_G(F(p))J_F(p)\), em que \(G\circ F\) aplica \(F\) primeiro e \(G\) depois. Cada soma na multiplicação combina caminhos que passam por saídas intermediárias diferentes.</p>` },
    ],
    code: { text: 'No treinamento, a passagem backward calcula em ordem inversa as derivadas locais. O gradiente do peso multiplica a sensibilidade da perda em z pela entrada x.', sample: 'const z = w * x;\nconst dLdz = 2 * (z - target);\nconst dLdw = dLdz * x;\nw -= learningRate * dLdw;' },
    gate: {
      prompt: 'Use x = 2, w = 3 e alvo t = 2. Calcule a taxa da perda em relação a z = wx e depois a taxa em relação ao peso w.',
      fields: [
        ['∂L/∂z', 8, 'Calcule z = 6, subtraia o alvo para obter 4 e multiplique por 2.'],
        ['∂L/∂w', 16, 'A derivada de z em relação a w é x. Multiplique a taxa em z por 2.'],
      ],
      success: 'A sensibilidade local 8 é multiplicada pela entrada 2. Essa é a operação central do backward.',
    },
  },
};
