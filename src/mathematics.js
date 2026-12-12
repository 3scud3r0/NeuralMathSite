// A chapter defines a one-dimensional slice of the object being studied.
// The first control moves along the slice. The second changes the problem.
const t = String.raw;
const sigmoid = (z) => 1 / (1 + Math.exp(-z));
export const mathematics = [
  {
    id: 'projecao',
    title: 'Subespaços e mínimos quadrados',
    intro:
      'Um sensor deve marcar o dobro da leitura de outro, mas ambos têm ruído. Você tem uma única regulagem para ajustar as duas previsões. Como escolher a que erra menos no total?',
    axes: [
      ['Peso w', -1, 4, 0.1, 1],
      ['Segunda medida b', 0, 8, 0.5, 4],
    ],
    value: 'Erro quadrático',
    f: (w, b) => (w - 1) ** 2 + (2 * w - b) ** 2,
    task: 'A previsão é (w, 2w) e o alvo é (1, b). Com b igual a 4, deslize até a parte mais baixa. Observe que acertar uma leitura exatamente pode piorar a outra.',
    example:
      'Tente 1. A previsão é (1,2), os erros são 0 e −2, o total é 4. Tente 2. Os erros são 1 e 0, o total é 1. Com 1,8 os erros são 0,8 e −0,4. Somando os quadrados, 0,64 + 0,16 = 0,8. A solução intermediária vence.',
    body: t`<p>Designe por X a coluna (1,2) e por y a coluna (1,b). Os múltiplos de X formam uma reta que passa pela origem, o espaço de colunas. A matriz transposta troca linhas por colunas. Expanda o comprimento ao quadrado do resíduo.</p>
    $$L(w)=(Xw-y)^\top(Xw-y)=w^\top X^\top Xw-2w^\top X^\top y+y^\top y$$
    <p>Os dois termos cruzados coincidem porque são escalares transpostos um do outro. Aqui há um único peso. Insira as coordenadas e derive cada potência.</p>
    $$L=w^2-2w+1+4w^2-4bw+b^2=5w^2-(2+4b)w+1+b^2$$
    $$L'=10w-2-4b=0\Rightarrow w=(1+2b)/5$$
    <p>A derivada segunda é 10, positiva. O mínimo é único. Com b igual a 4, o produto interno do resíduo com X é 0,8 − 0,8 = 0. A melhor previsão é a projeção ortogonal de y na reta.</p>
    <p>Para várias colunas, varie apenas o peso j. O resíduo muda pela coluna j vezes essa variação. O termo linear da perda é duas vezes o produto interno dessa coluna com o resíduo. Zere todos esses produtos.</p>
    $$X^\top(Xw-y)=0\Rightarrow X^\top Xw=X^\top y$$
    <p>Colunas independentes garantem uma única solução. Colunas repetidas permitem vários vetores de pesos com a mesma previsão. Em PyTorch, <code>torch.linalg.lstsq(X, y).solution</code> evita formar explicitamente a inversa.</p>`,
    gate: [
      'Com b = 2, qual peso minimiza a perda?',
      1,
      'Procure uma previsão que acerte as duas medidas.',
      '(1 + 2 × 2)/5 = 5/5 = 1. O resíduo inteiro é zero.',
    ],
  },
  {
    id: 'espectro',
    title: 'Norma espectral e condicionamento',
    intro:
      'Uma pequena perturbação em uma imagem pode quase sumir ou ser amplificada por uma camada. Se a perturbação tiver sempre o mesmo tamanho, qual direção representa o maior risco?',
    axes: [
      ['Ângulo em graus', 0, 180, 1, 45],
      ['Escala vertical s', 0.1, 4, 0.1, 0.5],
    ],
    value: 'Comprimento da saída',
    f: (x, s) => Math.hypot(2 * Math.cos((x * Math.PI) / 180), s * Math.sin((x * Math.PI) / 180)),
    task: 'A camada duplica a coordenada horizontal e multiplica a vertical por s. Gire uma entrada unitária de 0° a 90°. Depois aumente s para 3 e encontre a nova direção de maior amplificação.',
    example:
      'Com s = 0,5, a entrada (1,0) vira (2,0) e cresce por 2. Já (0,1) tem saída horizontal zero e vertical 0,5. O comprimento cai para 0,5. A razão entre maior e menor escala vale 2/0,5 = 4.',
    body: t`<p>Escreva a direção unitária como x = (cos θ, sen θ), pois a soma dos quadrados dessas coordenadas é 1. A matriz diagonal A aplica as duas escalas sem misturar eixos.</p>
    $$\|Ax\|^2=4\cos^2\theta+s^2\sin^2\theta=4+(s^2-4)\sin^2\theta$$
    <p>O quadrado do seno varia de 0 a 1. Se o coeficiente for positivo, o máximo ocorre em 1. Se for negativo, em 0. Tome a raiz e recupere o maior fator. Na SVD, as rotações ortogonais preservam o comprimento. Só as escalas singulares importam.</p>
    $$\|A\|_2=\max_{\|x\|=1}\|Ax\|=\sigma_{\max},\qquad \kappa_2(A)=\frac{\sigma_{\max}}{\sigma_{\min}}$$
    <p>σ são os valores singulares. κ mede condicionamento para uma matriz inversível. Quando o menor valor vai a zero, desfazer a transformação amplifica ruído. Para duas camadas, aplique a definição uma vez por camada.</p>
    $$\|BAx\|\leq\|B\|_2\|Ax\|\leq\|B\|_2\|A\|_2\|x\|$$
    <p>Esse limite ajuda a analisar instabilidade em redes profundas. Ele pode ser folgado se as direções de maior amplificação das duas camadas não coincidirem.</p>`,
    gate: [
      'Com escala horizontal 2 e vertical 0,25, qual o número de condição?',
      8,
      'Divida a maior escala pela menor.',
      '2/0,25 = 8. Na volta, a direção vertical sofre amplificação por 4.',
    ],
  },
  {
    id: 'vjp',
    title: 'Diferenciais e gradientes em lotes',
    intro:
      'Um peso ajusta as previsões de dois clientes ao mesmo tempo. Uma previsão está acima do alvo e a outra abaixo. Qual delas deve ter maior influência na próxima correção?',
    axes: [
      ['Peso compartilhado w', -2, 3, 0.1, 0.5],
      ['Segunda entrada a', -3, 3, 0.5, 2],
    ],
    value: 'Derivada da perda média',
    f: (w, a) => (w - 2 + a * (a * w - 1)) / 2,
    task: 'As entradas são 1 e a. Os alvos são 2 e 1. A linha mostra a derivada, portanto procure o ponto onde ela cruza zero. Troque a por um número negativo e observe o efeito.',
    example:
      'Com a = 2 e w = 1, as previsões são 1 e 2. Os resíduos são −1 e 1. Multiplique cada resíduo pela entrada correspondente, dando −1 e 2. Divida a soma por dois para chegar ao gradiente 0,5. A média simples dos resíduos teria dado zero.',
    body: t`<p>Sejam X uma tabela com n linhas de d entradas, W uma matriz d por m e Y os m alvos por linha. A previsão Z soma um viés b a cada linha. R é a tabela de resíduos. Usamos metade da soma quadrática por exemplo.</p>
    $$Z=XW+\mathbf1 b^\top,\quad R=Z-Y,\quad L=\frac{1}{2n}\sum_{i,j}R_{ij}^2$$
    <p>Alterar W na posição (k,l) só muda a coluna l da saída. A taxa de mudança na linha i é a entrada X na coluna k. Derive o quadrado, cancele o 2 e reúna as linhas.</p>
    $$\frac{\partial L}{\partial W_{kl}}=\frac1{2n}\sum_i 2R_{il}X_{ik}=\frac{(X^\top R)_{kl}}n$$
    <p>Para o viés da coluna l, a taxa local é 1 em todas as linhas. Para a entrada k da linha i, cada saída j contribui com o peso W na posição (k,j).</p>
    $$\nabla_b L=R^\top\mathbf1/n,\qquad \nabla_X L=RW^\top/n$$
    <p>O vetor de uns soma exemplos. Essas multiplicações propagam sensibilidades sem montar a Jacobiana inteira. É o produto vetor–Jacobiana que <code>backward()</code> calcula no sentido inverso. <code>nn.Linear</code> armazena W transposta.</p>`,
    gate: [
      'Se as entradas são 1 e 3, os alvos 2 e 1 e w = 1, qual o gradiente médio?',
      2.5,
      'Multiplique o erro da segunda linha por 3 antes de fazer a média.',
      'Resíduos −1 e 2. As contribuições são −1 e 6. A média é 5/2 = 2,5.',
    ],
  },
  {
    id: 'curvatura',
    title: 'Taylor, Hessiana e estabilidade',
    intro:
      'Uma correção pequena reduz o erro. Ao dobrar o tamanho do passo, o treino pode começar a piorar. Como prever o limite antes de desperdiçar uma rodada de treino?',
    axes: [
      ['Taxa η', 0, 2, 0.02, 0.2],
      ['Curvatura λ', 1, 6, 0.5, 3],
    ],
    value: 'Razão entre perdas',
    f: (eta, k) => (1 - eta * k) ** 2,
    task: 'A altura é a nova perda dividida pela anterior. Abaixo de 1 houve melhora. Ajuste a taxa até chegar perto de zero e procure depois o limite onde o ganho desaparece.',
    example:
      'Se o peso é 2 e a perda é metade de 3 vezes o quadrado do peso, temos perda 6 e derivada 6. Um passo de 0,5 leva a 2 − 3 = −1. A perda vira 1,5, um quarto da original. Um passo de 1 levaria a −4 e perda 24.',
    body: t`<p>Localmente, a expansão de Taylor até segunda ordem aproxima a perda em w após um deslocamento d. g é o gradiente e H é a matriz de derivadas segundas, chamada Hessiana. Para uma função quadrática, a igualdade é exata.</p>
    $$L(w+d)\approx L(w)+g^\top d+\tfrac12 d^\top H d$$
    <p>Em uma direção própria de H com curvatura positiva λ, use a coordenada z medida a partir do mínimo. A parcela quadrática vale λz²/2. Sua derivada é λz.</p>
    $$z'=z-\eta\lambda z=(1-\eta\lambda)z$$
    $$\frac{L(z')}{L(z)}=\frac{\lambda(1-\eta\lambda)^2z^2}{\lambda z^2}=(1-\eta\lambda)^2\quad(z\ne0)$$
    <p>Exija contração. Tire a raiz, escreva a desigualdade dupla e inverta os sinais ao multiplicar por −1.</p>
    $$|1-\eta\lambda|<1\iff -1<1-\eta\lambda<1\iff 0<\eta\lambda<2$$
    <p>Para uma quadrática positiva definida, a maior curvatura limita a taxa a um valor menor que 2/λ máximo. Redes reais mudam de curvatura durante o treino. O limite local não garante convergência global.</p>`,
    gate: [
      'Para λ = 4, qual é a taxa positiva na fronteira onde o peso troca de sinal e a perda permanece igual?',
      0.5,
      'Imponha fator de atualização igual a −1.',
      '1 − 4η = −1. Assim, 4η = 2 e η = 0,5.',
    ],
  },
  {
    id: 'integral',
    title: 'Densidade, integrais e esperança',
    intro:
      'Um sensor produz leituras contínuas de zero a um. Leituras altas são mais comuns. Como estimar quantas leituras ficarão abaixo do limite escolhido?',
    axes: [
      ['Limite x', 0, 1, 0.01, 0.5],
      ['Expoente k', 1, 5, 1, 2],
    ],
    value: 'Probabilidade acumulada',
    f: (x, k) => x ** k,
    task: 'Compare a fração acumulada abaixo de 0,5 quando o expoente passa de 1 para 2. Em seguida leve o limite até 1. O total deve ser 1 em todos os casos.',
    example:
      'Suponha que a densidade cresça em linha reta de 0 a 2. Até o meio, a altura vai de 0 a 1. O triângulo tem base 0,5 e altura 1, logo área 0,5 × 1/2 = 0,25. Na faixa inteira, a área é 1 × 2/2 = 1.',
    body: t`<p>Uma integral soma áreas de faixas cada vez mais finas. Seja f a densidade e F a probabilidade acumulada. Escolha um expoente positivo k. A derivada de t elevado a k é k vezes t elevado a k menos 1, portanto a integral desfaz essa derivação.</p>
    $$f(t)=kt^{k-1},\quad F(x)=\int_0^x kt^{k-1}\,dt=[t^k]_0^x=x^k$$
    <p>O símbolo dt indica a variável de integração. A densidade é zero fora de zero a um. Como a área de um ponto é zero, usamos intervalos. A chance entre a e b é F(b) − F(a). Para calcular uma média ponderada, multiplique cada faixa por sua leitura antes de somar.</p>
    $$\mathbb E[T]=\int_0^1 t f(t)\,dt=k\int_0^1 t^k\,dt=k\left[\frac{t^{k+1}}{k+1}\right]_0^1=\frac{k}{k+1}$$
    <p>A mesma ideia define risco esperado. Substitua a leitura pela perda do modelo e use a distribuição conjunta de dados e rótulos. A média do lote estima essa esperança quando os exemplos representam a população desejada.</p>`,
    gate: [
      'Com k = 2, qual a probabilidade de uma leitura ficar entre 0,5 e 1?',
      0.75,
      'Subtraia a área acumulada até 0,5 da área total.',
      '1² − 0,5² = 1 − 0,25 = 0,75.',
    ],
  },
  {
    id: 'covariancia',
    title: 'Covariância e pré-condicionamento',
    intro:
      'Dois sensores costumam subir juntos. Somar seus sinais parece aumentar a informação, mas pode repetir a mesma evidência. Que combinação deixa mais visível a parte que realmente varia?',
    axes: [
      ['Peso do segundo sensor w', -2, 2, 0.05, 1],
      ['Correlação ρ', -0.95, 0.95, 0.05, 0.8],
    ],
    value: 'Variância da combinação',
    f: (w, r) => 1 + 2 * w * r + w * w,
    task: 'Cada sensor tem média zero e variância 1. Observe a variância do primeiro mais w vezes o segundo. Troque o sinal da correlação e compare onde aparece o mínimo.',
    example:
      'Com correlação 0,8, a soma tem variância 1 + 1 + 1,6 = 3,6. A diferença tem 1 + 1 − 1,6 = 0,4. Dividindo ambas as combinações por √2, seus comprimentos de coeficientes ficam iguais a 1 e as variâncias caem pela metade.',
    body: t`<p>Defina U e V como sensores padronizados. A covariância é a média do produto dos desvios. Aqui coincide com a correlação ρ. Expanda o quadrado e use linearidade da esperança.</p>
    $$\operatorname{Var}(U+wV)=\mathbb E[U^2]+2w\mathbb E[UV]+w^2\mathbb E[V^2]=1+2w\rho+w^2$$
    $$1+2w\rho+w^2=(w+\rho)^2+1-\rho^2$$
    <p>O mínimo ocorre em w = −ρ. Para um vetor centrado X com covariância Σ, a decomposição espectral separa direções por uma matriz ortogonal Q e variâncias por uma diagonal Λ. Gire pelo transposto de Q e divida cada coordenada pela raiz de sua variância positiva.</p>
    $$\Sigma=Q\Lambda Q^\top,\quad Z=\Lambda^{-1/2}Q^\top X$$
    $$\mathbb E[ZZ^\top]=\Lambda^{-1/2}Q^\top\Sigma Q\Lambda^{-1/2}=\Lambda^{-1/2}\Lambda\Lambda^{-1/2}=I$$
    <p>I é a identidade. Esse branqueamento remove correlações lineares. Variâncias muito pequenas podem amplificar ruído. Estime as estatísticas só no treino e aplique a mesma transformação à validação.</p>`,
    gate: [
      'Com correlação 0,6, qual a variância mínima de U + wV?',
      0.64,
      'Escolha w para zerar o quadrado completo.',
      'w = −0,6. A variância é 1 − 0,6² = 1 − 0,36 = 0,64.',
    ],
  },
  {
    id: 'logit',
    title: 'Entropia, logit e curvatura da perda',
    intro:
      'Um classificador erra com confiança. Alterar a previsão em um ponto percentual pode ter efeitos bem diferentes perto de zero e perto de um. Qual sinal deve voltar ao modelo?',
    axes: [
      ['Pontuação z', -6, 6, 0.1, 0],
      ['Alvo y', 0, 1, 1, 1],
    ],
    value: 'Entropia cruzada em nats',
    f: (z, y) => Math.max(z, 0) - z * y + Math.log1p(Math.exp(-Math.abs(z))),
    task: 'Observe a penalidade de uma pontuação muito negativa quando o alvo é 1. Troque o alvo para 0. A simetria ajuda a conferir se você codificou os rótulos na ordem certa.',
    example:
      'Para uma pontuação zero, a probabilidade vale 1/(1 + 1) = 0,5. Se a classe certa é 1, a perda é −ln(0,5) ≈ 0,693. A derivada é 0,5 − 1 = −0,5. Descer a perda exige aumentar a pontuação.',
    body: t`<p>O logit z é o logaritmo da razão entre as probabilidades das duas classes. A sigmoide produz p. Substitua também o complemento e aplique logaritmo de quociente.</p>
    $$p=\frac{e^z}{1+e^z},\quad 1-p=\frac1{1+e^z}$$
    $$L=-y\ln p-(1-y)\ln(1-p)=-yz+y\ln(1+e^z)+(1-y)\ln(1+e^z)$$
    $$L=\ln(1+e^z)-yz,\quad L'=\frac{e^z}{1+e^z}-y=p-y$$
    <p>Derive novamente pelo quociente. A curvatura em z é não negativa e limitada.</p>
    $$L''=\frac{e^z(1+e^z)-e^{2z}}{(1+e^z)^2}=p(1-p)=\tfrac14-(p-\tfrac12)^2$$
    <p>Para z positivo, extraia exp(z) do logaritmo. Para z negativo, mantenha a expressão original. Assim, o expoente nunca é positivo.</p>
    $$L=\max(z,0)-yz+\ln(1+e^{-|z|})$$
    <p>Esse é o motivo para passar a pontuação bruta a <code>BCEWithLogitsLoss</code>. Aplicar a sigmoide antes faria uma segunda conversão.</p>`,
    gate: [
      'Se o modelo prevê probabilidade 0,2 e o alvo é 1, qual é a derivada em relação ao logit?',
      -0.8,
      'Subtraia o alvo da probabilidade.',
      '0,2 − 1 = −0,8. O passo de descida aumenta o logit.',
    ],
  },
  {
    id: 'amostragem',
    title: 'Incerteza e mudança de distribuição',
    intro:
      'Uma rede para triagem acerta quase todos os casos frequentes e poucos dos raros. No novo hospital, os casos raros são maioria. O mesmo modelo ainda parece bom?',
    axes: [
      ['Fração de casos difíceis p', 0, 1, 0.01, 0.2],
      ['Erro nos difíceis d', 0, 1, 0.05, 0.6],
    ],
    value: 'Risco na nova população',
    f: (p, d) => (1 - p) * 0.05 + p * d,
    task: 'O erro em casos fáceis é sempre 5%. Mude só a mistura das populações. Compare o risco quando os difíceis passam de 20% para 80%.',
    example:
      'Em 100 casos, com 80 fáceis e 20 difíceis, espere 80 × 0,05 = 4 erros fáceis e 20 × 0,6 = 12 difíceis. O risco é 16%. Trocando as proporções, obtemos 1 + 48 = 49 erros esperados.',
    body: t`<p>G indica o grupo. Separe a esperança da perda L pela regra da probabilidade total. A e B são grupos disjuntos que cobrem a população.</p>
    $$R=\mathbb E[L]=(1-p)\mathbb E[L\mid A]+p\mathbb E[L\mid B]$$
    <p>Se apenas a proporção de grupos muda, dá para reponderar o treino. P é a distribuição original, Q a nova. Todo grupo relevante em Q precisa ter probabilidade positiva em P. Multiplique e divida por essa probabilidade.</p>
    $$R_Q=\sum_g Q(g)\mathbb E[L\mid g]=\sum_g P(g)\frac{Q(g)}{P(g)}\mathbb E[L\mid g]$$
    <p>Para medir incerteza na taxa de erro com n observações independentes da mesma população, cada indicador de erro E vale 0 ou 1. Então E² = E. Se o risco é r, a variância individual vale r − r². A independência elimina covariâncias.</p>
    $$\operatorname{Var}\left(\frac1n\sum_i E_i\right)=\frac{n(r-r^2)}{n^2}=\frac{r(1-r)}n$$
    <p>A raiz é o erro padrão. Aumentar a amostra reduz a variabilidade de amostragem. Se a população estiver errada, a estimativa pode ficar muito precisa para a pergunta errada.</p>`,
    gate: [
      'A fração difícil passa de 0,2 no treino para 0,6 na população alvo. Qual deve ser o peso de cada exemplo difícil?',
      3,
      'Divida a proporção desejada pela observada no treino.',
      '0,6/0,2 = 3. Os fáceis recebem 0,4/0,8 = 0,5.',
    ],
  },
  {
    id: 'bellman',
    title: 'Retorno, Bellman e gradiente de política',
    intro:
      'Um robô pode parar e ganhar um ponto agora ou caminhar e receber três depois. Se caminhar custa meio ponto e o futuro importa menos, qual decisão é melhor?',
    axes: [
      ['Probabilidade de caminhar p', 0, 1, 0.01, 0.5],
      ['Desconto γ', 0, 1, 0.05, 0.8],
    ],
    value: 'Retorno esperado',
    f: (p, g) => 1 - p + p * (-0.5 + 3 * g),
    task: 'Altere quanto o futuro importa. Observe quando a linha troca de inclinação. Na horizontal, todas as misturas de ações têm o mesmo retorno esperado.',
    example:
      'Com desconto 0,8, parar rende 1. Caminhar rende −0,5 + 0,8 × 3 = 1,9. Se o robô escolhe cada opção metade das vezes, a média vale 0,5 × 1 + 0,5 × 1,9 = 1,45.',
    body: t`<p>Uma política π associa estados a probabilidades de ações. G é a soma das recompensas futuras R ponderadas pelo desconto γ. Separe a primeira parcela e coloque γ em evidência nas restantes.</p>
    $$G_t=R_{t+1}+\gamma R_{t+2}+\gamma^2 R_{t+3}+\cdots=R_{t+1}+\gamma G_{t+1}$$
    <p>A média condicional no estado s dá a equação de Bellman para uma política fixa, em um processo de Markov. O futuro depende do estado seguinte S′ e da política. No estado terminal o valor futuro é zero.</p>
    $$V^\pi(s)=\mathbb E_\pi[R+\gamma V^\pi(S')\mid S=s]$$
    <p>No exemplo, só há uma escolha. Seja θ um logit treinável e p a sigmoide de θ. A distribuição das recompensas é fixa dada a ação. Expanda a média J e derive.</p>
    $$J=(1-p)\cdot1+p(3\gamma-0{,}5)=1+p(3\gamma-1{,}5)$$
    $$\frac{dJ}{d\theta}=p(1-p)(3\gamma-1{,}5)$$
    <p>Para maximizar J com um otimizador que minimiza, use a perda −J. Se só observamos retornos amostrados, use a identidade de escore. Para trajetórias τ de probabilidade positiva, derive a soma e multiplique por P/P.</p>
    $$\nabla J=\sum_\tau G(\tau)\nabla P_\theta(\tau)=\sum_\tau P_\theta(\tau)G(\tau)\nabla\log P_\theta(\tau)$$
    <p>Com ambiente independente de θ, apenas as probabilidades de ação contribuem ao gradiente do log. O retorno da trajetória multiplica a soma desses gradientes. Essa é a base de REINFORCE.</p>`,
    gate: [
      'Qual desconto faz parar e caminhar empatarem?',
      0.5,
      'Iguale a recompensa imediata a −0,5 mais três vezes o desconto.',
      '1 = −0,5 + 3γ. Some 0,5 e divida por 3. O desconto é 0,5.',
    ],
  },
  {
    id: 'trajetorias',
    title: 'Sequências e passos verificáveis',
    intro:
      'Um tutor deve resolver uma conta em etapas. Uma resposta final certa pode esconder dois erros que se cancelaram. Como medir a confiabilidade da sequência inteira?',
    axes: [
      ['Acerto condicional p', 0, 1, 0.01, 0.9],
      ['Número de passos n', 1, 12, 1, 4],
    ],
    value: 'Chance de todos corretos',
    f: (p, n) => p ** n,
    task: 'Fixe a chance condicional em 90%. Aumente o número de passos e veja o que acontece com o acerto da sequência. Depois experimente 99%.',
    example:
      'Se o primeiro passo tem chance 0,8 e o segundo tem chance 0,75 dado que o primeiro foi correto, a chance conjunta é 0,8 × 0,75 = 0,6. Em cem tentativas, esperamos oitenta primeiros acertos e sessenta sequências corretas.',
    body: t`<p>Chame de C cada evento de acerto. A definição de probabilidade condicional permite escrever a probabilidade de dois eventos como a do primeiro vezes a do segundo dado o primeiro. Aplique de novo ao terceiro.</p>
    $$P(C_1,C_2,C_3)=P(C_1)P(C_2\mid C_1)P(C_3\mid C_1,C_2)$$
    <p>Se todas as probabilidades condicionais de acerto forem p, o produto vale p elevado a n. Isso não exige independência. Em um modelo autorregressivo, x é a pergunta e y é a sequência de símbolos produzida até o símbolo de término.</p>
    $$P(y\mid x)=\prod_{t=1}^n P(y_t\mid x,y_{<t}),\qquad -\log P(y\mid x)=-\sum_{t=1}^n\log P(y_t\mid x,y_{<t})$$
    <p>O prefixo contém apenas símbolos anteriores. No treino com professor, o modelo recebe o prefixo correto. Ao gerar, usa as próprias saídas. Um erro pode mudar todos os prefixos seguintes. Meça tanto o resultado final quanto cada transição por uma regra independente.</p>
    <p>Uma cadeia de pensamento escrita é uma sequência observável. A correção de seus passos pode ser testada, mas uma justificativa plausível por si só não comprova o mecanismo interno do modelo.</p>`,
    gate: [
      'Com três passos e chance condicional 0,8 em cada um, qual a probabilidade de que todos estejam certos?',
      0.512,
      'Multiplique as três probabilidades condicionais.',
      '0,8 × 0,8 = 0,64. Depois 0,64 × 0,8 = 0,512.',
    ],
  },
];
