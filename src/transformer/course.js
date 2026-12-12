const t = String.raw;
export const units = [
  {
    tab: 'Atenção',
    title: 'Como o Transformer encontra uma resposta?',
    lead: 'Lia escolheu sol, Rui escolheu lua e Bia escolheu flor. Se o próximo nome for Rui, qual símbolo deve aparecer? Troque os pares para descobrir de onde o modelo tira a resposta.',
    task: 'Selecione uma posição da frase para inspecionar o que ela consegue ler. Compare as duas camadas e volte ao início do treino. O contorno verde marca o par consultado. Toque em outro par para mudar a pergunta ou em uma célula do mapa para ver a conta.',
    hand: 'Imagine que a consulta tem duas coordenadas, 1 e 1. As chaves são (1, 0) e (0, 0). Os produtos internos valem 1 e 0. Divida pela raiz de 2 para obter 0,707 e 0. As exponenciais são aproximadamente 2,028 e 1. Dividindo pela soma 3,028, os pesos ficam em 0,670 e 0,330. Se os valores carregam 2 e 5, o resultado é 0,670 × 2 + 0,330 × 5 ≈ 2,99.',
    derivation: [
      [
        'Representar símbolo e posição',
        'Cada uma das sete posições recebe um vetor com doze números. A tabela E tem uma linha para cada um dos oito símbolos. A tabela P tem uma linha para cada posição. Duas ocorrências de Rui compartilham a linha de E. A posição distingue o nome no início do par do nome usado para perguntar.',
        t`H^{(0)}_{i,:}=E_{x_i,:}+P_{i,:},\quad E\in\mathbb R^{8\times12},\quad P\in\mathbb R^{7\times12}`,
      ],
      [
        'Controlar a escala de cada linha',
        'Chame de h uma linha de H. Some os quadrados de suas doze componentes, divida por doze e tire a raiz. O pequeno ε evita divisão por zero. Divida cada entrada por essa mesma medida. Aqui a RMSNorm não possui ganho treinável. A média dos quadrados do vetor resultante se aproxima de 1 quando o sinal domina ε.',
        t`r=\sqrt{\tfrac1d\sum_{j=1}^{d}h_j^2+10^{-5}},\quad u=h/r,\qquad d=12`,
      ],
      [
        'Distinguir endereço e conteúdo',
        'Empilhe as linhas normalizadas em U. Três multiplicações por matrizes de 12 por 12 produzem consultas Q, chaves K e valores V. A compatibilidade entre a consulta i e a chave j é a soma dos produtos componente a componente. Sob a hipótese simplificadora de produtos independentes, centrados e de variância unitária, a variância da soma é d. Dividir por √d divide a variância por d.',
        t`Q=UW_Q,\quad K=UW_K,\quad V=UW_V,\qquad s_{ij}=\frac{\sum_{a=1}^d Q_{ia}K_{ja}}{\sqrt d}`,
      ],
      [
        'Restringir a leitura ao passado e ao presente',
        'Na linha i só entram as colunas j até i. Retire o máximo M da linha antes de exponenciar. Isso multiplica todos os pesos brutos por exp(−M), fator que cancela na normalização. Uma posição futura não entra nem no denominador. Na primeira linha há só um termo, portanto seu peso é 1.',
        t`a_{ij}=\begin{cases}\frac{\exp(s_{ij}-M_i)}{\sum_{k\le i}\exp(s_{ik}-M_i)} & j\le i\\ 0 & j>i\end{cases},\qquad M_i=\max_{k\le i}s_{ik}`,
      ],
      [
        'Misturar, escrever e preservar a entrada',
        'A média ponderada dos valores ainda tem doze componentes. A matriz de saída Wₒ determina o que essa mistura escreve. Somar à entrada cria o caminho residual. A segunda camada repete o processo com seus próprios pesos. Ela consegue usar associações que a primeira acabou de construir.',
        t`m_i=\sum_{j\le i} a_{ij} V_{j,:},\qquad H^{(\ell)}_{i,:}=H^{(\ell-1)}_{i,:}+m_i W_O^{(\ell)}`,
      ],
      [
        'Ler o próximo símbolo',
        'A última linha da segunda camada é multiplicada pela matriz R de doze linhas e quatro colunas. Cada coluna produz um escore, também chamado logit. A softmax converte os quatro escores em probabilidades. A temperatura τ positiva altera a concentração da distribuição e preserva a ordem dos escores.',
        t`z=H^{(2)}_{7,:}R,\qquad p_c=\frac{\exp(z_c/\tau)}{\sum_{b=1}^4\exp(z_b/\tau)}`,
      ],
      [
        'Reconstruir a margem a partir das mensagens',
        'Subtraia da coluna de leitura do alvo A a coluna da rival B e chame o resultado de c. Multiplicar a representação final por c subtrai os dois escores. Substitua a expressão da soma residual. Pela distributividade, cada valor projetado na direção c é multiplicado pelo peso de atenção correspondente. Uma posição muito lida pode até contribuir contra A. Os valores e pesos são da segunda camada.',
        t`c=R_{:,A}-R_{:,B},\quad z_A-z_B=H^{(2)}_{7,:}c=H^{(1)}_{7,:}c+\sum_{j=1}^7 a_{7j}(V_{j,:}W_O)c`,
      ],
    ],
    caution:
      'Uma célula de atenção mostra quanto de um vetor a cabeça lê. Um peso alto pode multiplicar um valor irrelevante para a resposta. A terceira etapa testa essa distinção com intervenções.',
    gate: [
      'Na linha 3, os três escores visíveis são iguais. Os quatro futuros valem 100 antes da máscara. Qual é a soma dos pesos das posições futuras?',
      0,
      'A máscara causal é aplicada antes da normalização.',
      'Só há três posições permitidas. Cada uma recebe 1/3. As outras quatro somam zero, qualquer que seja o escore bruto.',
    ],
    challenge:
      'A função recebe uma linha de escores e o último índice visível i, começando em zero. Repare a máscara causal e evite overflow. A saída deve ter o mesmo tamanho que a entrada.',
    starter: `import math

def atencao(s, i):
    pesos = [math.exp(x) for x in s]
    return [x / sum(pesos) for x in pesos]`,
    solution: `import math

def atencao(s, i):
    visiveis = s[:i+1]
    m = max(visiveis)
    pesos = [math.exp(x-m) for x in visiveis]
    z = sum(pesos)
    return [x/z for x in pesos] + [0.0]*(len(s)-i-1)`,
    help: [
      'Recorte o prefixo até i inclusive antes de calcular o máximo.',
      'Aplique a softmax só no prefixo e complete a lista com zeros.',
    ],
    why: 'O valor máximo visível vira zero dentro da exponencial. Nenhum termo supera 1. Acrescentar zeros no fim preserva o comprimento e a soma.',
    cases: [
      [
        [[0, 0, 7], 1],
        [0.5, 0.5, 0],
      ],
      [
        [[1000, 1000], 0],
        [1, 0],
      ],
      [
        [[0, Math.log(3)], 1],
        [0.25, 0.75],
      ],
      [
        [[-2000, -2000, 1000], 1],
        [0.5, 0.5, 0],
      ],
    ],
    links: ['vetores', 'matrizes', 'atencao', 'memoria', 'dl-4'],
    paper: [
      'Vaswani et al. (2017) · Attention Is All You Need',
      'https://arxiv.org/abs/1706.03762',
      'Na seção 3.2, localize a raiz no denominador e a máscara do decodificador. Compare a arquitetura original com estas duas camadas sem MLP.',
    ],
  },
  {
    tab: 'Treino',
    title: 'A rede aprendeu a regra ou a posição?',
    lead: 'Uma professora pergunta sempre pelo primeiro nome da lista. Um aluno descobre que basta copiar o primeiro símbolo. O que acontece quando ela começa a perguntar pelos outros nomes?',
    task: 'Alterne o tipo de pergunta. Compare o acerto de treino com cada posição da avaliação. Mantenha a semente e a taxa fixas antes de tentar outra configuração.',
    hand: 'Duas alternativas têm escores iguais a zero. A chance de cada uma é 1/2 e a perda da resposta correta é −ln(1/2) ≈ 0,693. Os gradientes nos escores são −0,5 para a correta e 0,5 para a outra. Um passo simples de tamanho 0,4 leva os escores a 0,2 e −0,2. A chance correta sobe para 1/(1 + exp(−0,4)) ≈ 0,599.',
    derivation: [
      [
        'Separar perguntas por regra',
        'Quatro nomes e quatro símbolos distintos admitem 4 × 3 × 2 × 1 = 24 dicionários. Uma inversão é um par de índices em ordem crescente cujos símbolos estão em ordem decrescente. Trocar dois símbolos inverte a paridade e emparelha as regras pares com as ímpares. Treinamos nas doze pares e avaliamos nas doze ímpares. Para cada regra há 24 maneiras de listar três nomes distintos e três escolhas de consulta.',
        t`N_{\text{variado}}=12\cdot24\cdot3=864,\qquad N_{\text{primeiro}}=12\cdot24\cdot1=288`,
      ],
      [
        'Contar os parâmetros',
        'Há oito embeddings de token, sete de posição e quatro matrizes quadradas por camada. A saída usa 12 × 4 pesos. A normalização não tem parâmetros e não usamos vieses. O símbolo correto já está entre os pares. A função de perda só pontua a previsão que vem depois do último nome, obrigando a rede a escolher entre as quatro opções.',
        t`8\cdot12+7\cdot12+2\cdot4\cdot12^2+12\cdot4=96+84+1152+48=1380`,
      ],
      [
        'Voltar da perda aos escores',
        'Se y é o símbolo correto, maximize sua probabilidade. Minimizar o negativo do log dá a mesma ordenação para um exemplo. Em um lote, a soma de logs corresponde ao log do produto das probabilidades condicionais. A derivada do log da soma multiplica o inverso da soma pela derivada da exponencial escolhida.',
        t`L=-\ln p_y=-z_y+\ln\sum_j e^{z_j},\quad \frac{\partial L}{\partial z_i}=-[i=y]+\frac{e^{z_i}}{\sum_j e^{z_j}}=p_i-[i=y]`,
      ],
      [
        'Derivar a mistura de atenção',
        'Em uma linha, denote por gⱼ a derivada da perda em relação a aⱼ. Pela regra do quociente, derivar aⱼ em relação ao escore sᵢ produz aⱼ vezes a diferença entre o indicador e aᵢ. Multiplique pelo gradiente que chegou de cada ramo e some. O termo do indicador só sobrevive quando j = i.',
        t`\frac{\partial a_j}{\partial s_i}=a_j([j=i]-a_i)\Rightarrow \frac{\partial L}{\partial s_i}=\sum_j g_j a_j([j=i]-a_i)=a_i\left(g_i-\sum_j a_jg_j\right)`,
      ],
      [
        'Passar pelas projeções e pelo caminho residual',
        'Com matrizes de gradientes indicadas por G, a mistura M = AV devolve GₘVᵀ para A e AᵀGₘ para V. Como S = QKᵀ/√d, o mesmo produto devolve dois gradientes. Na soma residual, a derivada da entrada direta é a identidade. Some essa parcela à derivada que atravessou a cabeça.',
        t`G_Q=G_S K/\sqrt d,\quad G_K=G_S^\top Q/\sqrt d,\qquad G_H=G_{\rm direto}+G_{\text{cabeça}}`,
      ],
      [
        'Atravessar a normalização',
        'Para u = h/r, derivar r em hᵢ dá hᵢ/(dr). Aplicando a regra do quociente à componente j obtemos [i=j]/r − hᵢhⱼ/(dr³). Multiplique pelo gradiente recebido gⱼ e some. Substitua h/r por u para obter a regra implementada. Ocorrências do mesmo nome acumulam gradientes na mesma linha de E.',
        t`\frac{\partial L}{\partial h_i}=\sum_j g_j\left(\frac{[i=j]}r-\frac{h_i h_j}{dr^3}\right)=\frac1r\left(g_i-u_i\frac{\sum_j u_j g_j}d\right)`,
      ],
      [
        'Atualizar com Adam',
        'Cada passo usa a média de 32 gradientes sorteados com reposição. Com m e v iniciados em zero, atualize m com 90% da memória anterior e 10% do gradiente. Atualize v com 99,9% da memória e 0,1% do quadrado. Para um gradiente constante, a soma dos pesos acumulados é (1 − β) vezes a série geométrica, ou 1 − β elevado a t. Dividir por essa soma corrige o início em zero. A taxa η controla o passo final.',
        t`m_t=.9m_{t-1}+.1g_t,\quad v_t=.999v_{t-1}+.001g_t^2,\quad w_{t+1}=w_t-\eta\frac{m_t/(1-.9^t)}{\sqrt{v_t/(1-.999^t)}+10^{-8}}`,
      ],
    ],
    caution:
      'O treino restrito também contém menos sequências distintas. Compare “Só a primeira · 288” e “Três posições · 288”. Mantemos os mesmos contextos e escolhemos uma pergunta por contexto. Na segunda opção, a posição alterna em ciclos de três, com início deslocado por dicionário. Assim cada posição aparece 96 vezes, embora ainda possa haver relações entre a ordem dos nomes e a pergunta. As curvas são medições a cada 24 passos, sem interpolar novos treinos.',
    gate: [
      'Copiar o primeiro símbolo sempre acerta quando a consulta é a primeira. Com três posições equiprováveis e símbolos distintos, quantos dos 864 casos essa regra acerta?',
      288,
      'Divida o conjunto em três grupos do mesmo tamanho.',
      'Há 864/3 = 288 perguntas para cada posição. A regra acerta um grupo inteiro e erra os outros dois.',
    ],
    challenge:
      'Complete o produto do gradiente pela Jacobiana da softmax. A lista a contém probabilidades e g traz a derivada da perda em relação a cada probabilidade.',
    starter: `def retroceder(a, g):
    return [p * x for p,x in zip(a,g)]`,
    solution: `def retroceder(a, g):
    centro = sum(p*x for p,x in zip(a,g))
    return [p*(x-centro) for p,x in zip(a,g)]`,
    help: [
      'Os gradientes nos escores devem somar zero.',
      'Calcule a média de g com pesos a. Subtraia a média de cada g antes de multiplicar.',
    ],
    why: 'Todos os termos da softmax compartilham o denominador. O termo de centragem representa essa dependência. Se todos os g forem iguais, a derivada é nula.',
    cases: [
      [
        [
          [0.5, 0.5],
          [2, 0],
        ],
        [0.5, -0.5],
      ],
      [
        [
          [1, 0],
          [4, 8],
        ],
        [0, 0],
      ],
      [
        [
          [0.25, 0.75],
          [-1, 3],
        ],
        [-0.75, 0.75],
      ],
      [
        [
          [0.2, 0.3, 0.5],
          [2, 2, 2],
        ],
        [0, 0, 0],
      ],
    ],
    links: ['mml-5', 'dl-6', 'dl-8', 'dl-11'],
    paper: [
      'Kingma e Ba (2014) · Adam',
      'https://arxiv.org/abs/1412.6980',
      'Reconstrua o primeiro passo do algoritmo 1 com g = 2. Compare o tamanho do passo com a atualização sem correção.',
    ],
  },
  {
    tab: 'Intervenção',
    title: 'Por onde passou a informação?',
    lead: 'Imagine trocar as etiquetas de dois envelopes e ver a resposta mudar. Você pode restaurar uma única anotação intermediária do leitor. Qual anotação faria a resposta original voltar?',
    task: 'Escolha o par que vai trocar de símbolo. Teste as sete posições após a primeira camada. Compare a restauração de uma posição com a remoção de uma camada inteira.',
    hand: 'Na primeira execução, a resposta original vence a alternativa por 3 pontos. Depois da troca perde por 1, então a margem é −1. O intervalo entre as condições vale 3 − (−1) = 4. Ao restaurar uma posição, a margem passa a 2. O efeito é 2 − (−1) = 3, ou 3/4 = 75% do intervalo.',
    derivation: [
      [
        'Manter a pergunta e trocar a evidência',
        'Chame de A o símbolo original e de B o novo. A consulta permanece igual. Defina a margem como logit de A menos logit de B. Como as duas probabilidades dividem pelo mesmo normalizador, tomar o log da razão cancela esse denominador para temperatura 1.',
        t`m=z_A-z_B=\ln\frac{e^{z_A}/Z}{e^{z_B}/Z}=\ln\frac{p_A}{p_B}`,
      ],
      [
        'Trocar uma ativação',
        'Calcule os estados residuais após a primeira camada nos dois contextos. Copie os do contexto trocado e substitua apenas a linha i pelas doze coordenadas originais daquela posição. Recalcule consultas, chaves, valores e a leitura da segunda camada. Os pesos da rede permanecem congelados.',
        t`\widetilde H^{(i)}_{j,:}=H^{\rm troca}_{j,:}+[i=j](H^{\rm orig}_{j,:}-H^{\rm troca}_{j,:})`,
      ],
      [
        'Comparar com o contexto alterado',
        'A diferença Δ mede quanto a intervenção desloca a disputa a favor do símbolo original em unidades de logit. Dividir pelo intervalo G entre os dois contextos fornece uma fração orientada. Para G próximo de zero ela é instável. O simulador omite a divisão para módulo menor que um milionésimo.',
        t`\Delta_i=m(\widetilde H^{(i)})-m_{\rm troca},\quad G=m_{\rm orig}-m_{\rm troca},\quad \rho_i=\frac{\Delta_i}G`,
      ],
      [
        'Estabelecer um controle negativo',
        'Para uma posição anterior à primeira palavra alterada, todas as entradas visíveis são idênticas. A máscara garante estados idênticos nessa posição. A diferença na expressão do enxerto zera componente a componente. Um efeito ali indicaria vazamento ou erro de implementação.',
        t`x_{1:i}=x'_{1:i}\Rightarrow H^{\rm orig}_{i,:}=H^{\rm troca}_{i,:}\Rightarrow\Delta_i=0`,
      ],
      [
        'Separar dois tipos de ablação',
        'Remover a cabeça deixa apenas o residual. Forçar atenção uniforme preserva valores e matriz de saída, mas distribui a leitura igualmente pelo prefixo. A diferença entre os dois controles considera informação que pode continuar passando até com a busca desligada.',
        t`h_i^{\rm sem}=h_i,\qquad h_i^{\rm unif}=h_i+\left(\frac1i\sum_{j=1}^{i}V_{j,:}\right) W_O`,
      ],
    ],
    caution:
      'Restaurar uma ativação cria um estado híbrido que pode estar fora da distribuição. Os efeitos individuais podem interagir, ultrapassar 100% ou ser negativos. A troca de dois símbolos também muda a paridade do dicionário, levando a uma regra de treino. Repita em várias sequências antes de concluir.',
    gate: [
      'Margem original 4, margem após troca −2 e margem restaurada 1. Qual a recuperação em porcentagem?',
      50,
      'Subtraia a mesma referência das duas margens.',
      'O intervalo total é 4 − (−2) = 6. A restauração vale 1 − (−2) = 3. A recuperação é 100 × 3/6 = 50%.',
    ],
    challenge:
      'A função deve criar um novo estado com a linha i restaurada. Preserve as duas matrizes de entrada, inclusive suas linhas internas.',
    starter: `def restaurar(original, troca, i):
    saida = troca
    saida[i] = original[i]
    return saida`,
    solution: `def restaurar(original, troca, i):
    saida = [linha[:] for linha in troca]
    saida[i] = original[i][:]
    return saida`,
    help: [
      'Duas variáveis que apontam para a mesma lista compartilham alterações.',
      'Copie cada linha com uma fatia e faça o mesmo na linha transplantada.',
    ],
    why: 'Sobrescrever a matriz de referência contamina o experimento seguinte. Cópias independentes preservam a linha de base mesmo que a saída seja alterada depois.',
    cases: [
      [
        [[[1], [2]], [[4], [5]], 1],
        [[4], [2]],
      ],
      [[[[2, 3]], [[4, 5]], 0], [[2, 3]]],
      [
        [[[1], [9], [3]], [[7], [4], [8]], 0],
        [[1], [4], [8]],
      ],
      [
        [[[0], [1], [2]], [[3], [4], [5]], 2],
        [[3], [4], [2]],
      ],
    ],
    links: ['prml-8', 'dl-11', 'dl-16', 'memoria'],
    paper: [
      'Meng et al. (2022) · Locating and Editing Factual Associations in GPT',
      'https://arxiv.org/abs/2202.05262',
      'Compare o protocolo de rastreamento causal do artigo com nossa troca de símbolos. Aqui não editamos parâmetros e o vocabulário é fechado.',
    ],
  },
  {
    tab: 'Preferências',
    title: 'Quando agradar ao avaliador custa acertos',
    lead: 'Um avaliador adora a palavra sol e às vezes a escolhe mesmo quando a ficha diz lua. Se premiarmos o leitor por agradar a esse avaliador, ele continuará seguindo as fichas? Compare o prêmio recebido com os acertos reais.',
    task: 'Comece no passo 72 com um avaliador parcial. Compare DPO com reforço por recompensa esperada. Repita com viés zero e mantenha o mesmo modelo de referência.',
    hand: 'Há duas saídas possíveis. Antes do ajuste, ambas recebem metade da massa. Depois, a preferida recebe 3/4 e a outra 1/4. A razão nova é 3 e a antiga era 1. Com força 1, a chance atribuída à preferência pelo modelo de comparação é 3/(1 + 3) = 0,75. A perda da comparação cai de −ln(0,5) ≈ 0,693 para −ln(0,75) ≈ 0,288.',
    derivation: [
      [
        'Fixar a referência e formar um par',
        'O avaliador sintético prefere o símbolo correto na maior parte das vezes quando o viés é baixo. Quando a moeda de viés dispara, escolhe sol. O rejeitado é o outro símbolo com maior logit na referência. Congele as duas camadas e ajuste somente a leitura. A última representação h tem 12 entradas e ΔR tem 12 linhas e 4 colunas.',
        t`z=z^0+h\Delta R,\qquad \pi=\operatorname{softmax}(z),\quad \pi_0=\operatorname{softmax}(z^0)`,
      ],
      [
        'Derivar a forma da recompensa implícita',
        'Para políticas com massa positiva, maximize recompensa média menos β vezes KL em relação à referência. Introduza λ para exigir soma 1. A derivada em cada probabilidade é a recompensa r menos β vezes o log da razão acrescido de 1, mais λ. Igualar a zero e isolar r deixa uma constante comum às ações de uma mesma pergunta.',
        t`0=r_i-\beta(\log(\pi_i/\pi_{0i})+1)+\lambda\Rightarrow r_i=\beta\log(\pi_i/\pi_{0i})+\beta-\lambda`,
      ],
      [
        'Transformar a diferença numa perda de preferência',
        'Assuma que a chance de preferir a em vez de b é a sigmoide da diferença de recompensas. A constante comum cancela e os logaritmos de normalização também. A margem relativa u compara a nova vantagem de a com a antiga. O negativo do log da sigmoide é a perda DPO.',
        t`u=(z_a-z_b)-(z_a^0-z_b^0),\quad r_a-r_b=\beta u,\quad L_{\rm DPO}=\log(1+e^{-\beta u})`,
      ],
      [
        'Voltar à leitura',
        'Derive o log, depois a exponencial. A derivada em u é −β exp(−βu)/(1 + exp(−βu)). Multiplicar numerador e denominador por exp(βu) dá a forma abaixo. Os escores escolhido e rejeitado entram com sinais opostos. Multiplicar por h transposto acumula o gradiente da leitura.',
        t`\partial_{z_a}L=-\frac{\beta}{1+e^{\beta u}},\quad\partial_{z_b}L=-\partial_{z_a}L,\qquad G_{\Delta R}=h^\top G_z`,
      ],
      [
        'Calcular a alternativa de reforço',
        'Agora atribua recompensa 1 à escolha do avaliador e 0 às demais. O modelo escolhe uma única ação. Com quatro ações podemos somar tudo exatamente. Minimizamos o negativo do prêmio esperado mais β vezes a divergência KL. Não há amostragem de trajetórias ou treinamento de um modelo de recompensa.',
        t`L_{\rm RL}=\sum_i\pi_i\left[\beta\log\frac{\pi_i}{\pi_{0i}}-r_i\right]`,
      ],
      [
        'Mostrar por que aparece uma média de referência',
        'A derivada em πᵢ é β(log(πᵢ/π₀ᵢ) + 1) − rᵢ. Passe pela derivada da softmax da etapa de treino. A constante β e a diferença dos log-normalizadores desaparecem ao subtrair a média. Escreva v como recompensa menos o desvio penalizado de logit. Cada gradiente fica proporcional à probabilidade da ação.',
        t`v_i=r_i-\beta(z_i-z_i^0),\qquad \partial_{z_i}L_{\rm RL}=\pi_i\left(\sum_j\pi_jv_j-v_i\right)`,
      ],
    ],
    caution:
      'DPO e reforço otimizam objetivos diferentes. A mesma taxa e o mesmo β não igualam a intensidade das atualizações. O avaliador aqui é uma regra programada, sem juízos humanos. A recompensa mede a chance de concordar ao sortear uma resposta e o acerto usa a resposta de maior probabilidade.',
    gate: [
      'Para preferência empatada com a referência (u = 0) e β = 0,4, qual a derivada DPO no escore escolhido?',
      -0.2,
      'A exponencial de zero vale 1. Observe o sinal da descida.',
      'O denominador é 1 + 1 = 2. A derivada é −0,4/2 = −0,2. Descer aumenta o escore escolhido.',
    ],
    challenge:
      'Estabilize a perda DPO para margens grandes e inclua a referência. Os argumentos a e b são logits atuais, a0 e b0 são os da referência.',
    starter: `import math

def dpo(a, b, a0, b0, beta):
    return math.log(1 + math.exp(-beta*(a-b)))`,
    solution: `import math

def dpo(a, b, a0, b0, beta):
    x = -beta*((a-b)-(a0-b0))
    return max(x, 0) + math.log1p(math.exp(-abs(x)))`,
    help: [
      'Se as duas políticas são iguais, a perda deve ser log 2, qualquer que seja a distância entre os escores.',
      'Extraia exp(max(x,0)) da soma 1 + exp(x) antes de aplicar o log.',
    ],
    why: 'Para x positivo sobra x + log(1 + exp(−x)). Para x negativo a exponencial original já é segura. O módulo junta esses casos.',
    cases: [
      [[3, 1, 3, 1, 0.5], Math.log(2)],
      [[1, 0, 0, 0, 1], Math.log1p(Math.exp(-1))],
      [[-1000, 1000, 0, 0, 1], 2000],
      [[2, 4, 1, -1, 0.25], Math.log1p(Math.E)],
    ],
    links: ['dl-3', 'prml-1', 'prml-10', 'dl-19'],
    paper: [
      'Rafailov et al. (2023) · Direct Preference Optimization',
      'https://arxiv.org/abs/2305.18290',
      'Reescreva a equação 7 para respostas de um símbolo. Identifique o que se cancela ao passar de probabilidades para logits.',
    ],
  },
  {
    tab: 'Replicação',
    title: 'Uma explicação sobrevive a outro treino?',
    lead: 'Duas pessoas ensinam a mesma tarefa usando o mesmo material, mas partindo de anotações diferentes. Se apagarmos uma parte de cada leitor, o desempenho cai do mesmo jeito? Registre o que espera ver antes de comparar os resultados.',
    task: 'Escolha uma intervenção e uma previsão. Repita o treino três vezes. Localize a semente que mais desafia sua previsão e descreva um próximo controle.',
    hand: 'O primeiro modelo acerta oito de dez e cai para cinco após a intervenção. O segundo passa de sete a seis. As quedas são 30 e 10 pontos percentuais. A média é 20. Cada queda está a 10 da média. A soma dos quadrados é 200 e, dividindo por 2 − 1 antes de tirar a raiz, obtemos desvio amostral de 14,14 pontos.',
    derivation: [
      [
        'Definir a unidade de repetição',
        'Cada semente s escolhe pesos iniciais e a ordem dos lotes. Para cada rede treinada, avalie as mesmas N sequências com e sem intervenção. O indicador vale 1 se a previsão coincide com o alvo. Subtraia os indicadores dentro de cada par antes de agregar.',
        t`d_s=\frac1N\sum_{i=1}^N\left([f_s(x_i)=y_i]-[f_s^{\rm int}(x_i)=y_i]\right)`,
      ],
      [
        'Separar perdas de ganhos',
        'Se a intervenção destrói um acerto, o termo vale 1. Se corrige um erro, vale −1. Concordâncias dão zero. Por isso uma queda média próxima de zero pode esconder mudanças importantes em direções opostas. O ensaio usa todas as regras ímpares, sem reamostrar perguntas.',
        t`d_s=\frac{n_{\rm perdeu}-n_{\rm ganhou}}N=A_s-A_s^{\rm int}`,
      ],
      [
        'Quantificar heterogeneidade',
        'Calcule a média das três quedas. Subtraia essa média de cada queda e some os quadrados. Os três desvios somam zero, então apenas dois são livres. Divida por dois e tire a raiz. Para exibir pontos percentuais multiplique tanto a média quanto o desvio por 100.',
        t`\bar d=\tfrac13(d_1+d_2+d_3),\qquad s_d=\sqrt{\frac{(d_1-\bar d)^2+(d_2-\bar d)^2+(d_3-\bar d)^2}{2}}`,
      ],
      [
        'Distinguir o efeito da diferença inicial',
        'Para duas variáveis A e B, centre ambas e abra o quadrado da diferença. O termo cruzado é duas vezes a covariância com sinal negativo. O pareamento mantém a dificuldade de cada treino compartilhada pelas duas condições. Se a covariância é positiva, remover essa variação compartilhada reduz a variância da diferença.',
        t`\operatorname{Var}(A-B)=\mathbb E[((A-\mu_A)-(B-\mu_B))^2]=\operatorname{Var}(A)+\operatorname{Var}(B)-2\operatorname{Cov}(A,B)`,
      ],
    ],
    caution:
      'As sementes 42, 17 e 23 são demonstrações fixas e já conhecidas. A semente 42 foi escolhida como exemplo de sucesso. Três execuções não caracterizam toda a distribuição de treinos. O relatório é exploratório. Para um ensaio confirmatório, congele o protocolo e sorteie sementes inéditas.',
    gate: [
      'As quedas pareadas em pontos percentuais foram 10, 20 e 30. Qual é o desvio padrão amostral?',
      10,
      'Use os desvios em relação à média e divida a soma dos quadrados por dois.',
      'A média é 20. Os desvios são −10, 0 e 10. A raiz de (100 + 0 + 100)/2 é 10.',
    ],
    challenge:
      'Calcule a média e o desvio amostral das diferenças pareadas, em unidades originais. As listas têm mesmo comprimento e pelo menos dois pares.',
    starter: `def resumir(a, b):
    d = [x-y for x,y in zip(a,b)]
    return [sum(d)/len(d), (sum(x*x for x in d)/len(d))**0.5]`,
    solution: `def resumir(a, b):
    d = [x-y for x,y in zip(a,b)]
    m = sum(d)/len(d)
    v = sum((x-m)**2 for x in d)/(len(d)-1)
    return [m, v**0.5]`,
    help: [
      'Uma queda constante precisa dar desvio zero.',
      'Use a média das quedas para centrar e aplique a correção de um grau de liberdade.',
    ],
    why: 'A raiz da média dos quadrados mistura o efeito médio com a dispersão. Centralizar separa essas quantidades.',
    cases: [
      [
        [
          [3, 4],
          [2, 3],
        ],
        [1, 0],
      ],
      [
        [
          [1, 2, 3],
          [0, 0, 0],
        ],
        [2, 1],
      ],
      [
        [
          [0, 1],
          [1, 0],
        ],
        [0, Math.sqrt(2)],
      ],
      [
        [
          [1, 0, 1],
          [1, 0, 1],
        ],
        [0, 0],
      ],
    ],
    links: ['esl-7', 'esl-8', 'dl-11', 'digitos-5'],
    paper: [
      'Olsson et al. (2022) · In-context Learning and Induction Heads',
      'https://arxiv.org/abs/2209.11895',
      'Compare a evidência de ablação apresentada no artigo com a deste laboratório. A recuperação de pares aqui é uma tarefa restrita. Que outras tarefas seriam necessárias para afirmar generalização?',
    ],
  },
];
export const routes = units.map((unit, i) => ['transformer-' + (i + 1), unit.title]);
export const unitIndex = (id) => routes.findIndex(([key]) => key === id);
