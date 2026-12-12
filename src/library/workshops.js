import { tex as t } from './chapter.js';
export const workshops = [
  {
    title: 'Quando a PCA apaga o alvo',
    intro:
      'Uma câmera registra brilho e formato. O formato determina a classe, mas a iluminação varia muito mais. Você consegue perder a classificação inteira conservando quase toda a variância?',
    control: ['Amplitude da iluminação', 2, 12, 5],
    hypothesis:
      'Antes de rodar, escolha o eixo que a PCA deverá manter. Compare o eixo com maior variância com o que permite acertar as classes.',
    labels: ['Variância retida', 'Acerto pelo sinal'],
    source: `from math import cos, sin, radians
# A primeira coordenada representa iluminação e a segunda, forma.
data = [(b*param, s, int(s > 0)) for b in [-1, 1] for s in [-1, 1]]
trace = []
for angle in range(0, 91, 5):
    a, b = cos(radians(angle)), sin(radians(angle))
    scores = [(a*x+b*y, target) for x, y, target in data]
    # A nuvem é centrada por simetria.
    variance = sum(z*z for z, _ in scores)/len(scores)
    accuracy = sum((z > 0) == label for z, label in scores)/len(scores)
    trace.append([angle, variance/(param**2+1), accuracy])
print("Melhor ângulo para reconstrução:", max(trace, key=lambda r: r[1])[0])
print("Acurácia no eixo horizontal e vertical:", trace[0][2], trace[-1][2])`,
    axis: 'Ângulo (graus)',
    example:
      'Com amplitude 5, os quatro pontos são as combinações de ±5 e ±1. O produto médio das coordenadas é zero porque os termos +5 e −5 se cancelam. As variâncias valem 25 e 1. O eixo horizontal retém 25/26 da energia e acerta só duas de quatro classes pelo sinal.',
    formula: t`z=b\cos\theta+s\sin\theta,\quad \mathbb E[z^2]=A^2\cos^2\theta+\sin^2\theta`,
    derivation:
      'A iluminação b vale ±A, a forma s vale ±1 e θ é o ângulo do eixo. Expanda o quadrado e descarte o termo misto pela simetria. Para acertar até quando os dois sinais competem, a contribuição da forma deve vencer a iluminação. No primeiro quadrante isso exige seno de θ maior que A vezes cosseno de θ. O objetivo de reconstrução escolhe precisamente a direção que ignora s quando A é maior que 1.',
    mission:
      'Troque a classe para o sinal do brilho e repita. Em seguida divida a primeira coordenada por A e atualize o denominador da fração de variância para 2. O que a PCA ainda pode determinar?',
    solution:
      'Com o novo alvo, o eixo horizontal resolve o problema. Após padronizar, a covariância é a identidade. Qualquer eixo unitário retém metade da variância e o critério da PCA deixa de selecionar uma direção única. Uma direção supervisionada ainda distingue as classes.',
    gate: [
      'Com amplitude 3, qual fração da variância total a primeira componente retém?',
      0.9,
      'Compare 3² com 3² + 1.',
      '9/(9 + 1) = 0,9. Isso não implica 90% de acerto.',
    ],
  },
  {
    title: 'Ridge, Bayes e informação redundante',
    intro:
      'Dois canais quase idênticos medem uma mesma peça. Um pequeno erro de coleta cria pesos enormes. Você consegue melhorar previsões futuras pagando um pouco mais de erro de treino?',
    control: ['Ruído na segunda leitura em centésimos', 1, 20, 10],
    hypothesis:
      'Compare o erro nas duas amostras de treino e em dois pontos que separam os canais. Teste várias penalidades antes de escolher uma.',
    labels: ['MSE no treino', 'MSE fora do treino'],
    axis: 'Penalidade λ',
    source: `# As linhas de X são (1,1) e (1,1.01).
# O mecanismo gerador correto usa apenas a primeira medida.
delta = param/100
train = [(1, 1, 1), (1, 1.01, 1+delta)]
held = [(1, 0, 1), (0, 1, 0)]
def fit(lam):
    a = sum(x*x for x,y,t in train)+lam
    b = sum(x*y for x,y,t in train)
    d = sum(y*y for x,y,t in train)+lam
    u = sum(x*t for x,y,t in train)
    v = sum(y*t for x,y,t in train)
    det = a*d-b*b
    return ((d*u-b*v)/det, (a*v-b*u)/det)
def mse(rows, w):
    return sum((x*w[0]+y*w[1]-t)**2 for x,y,t in rows)/len(rows)
trace = []
for lam in [0, .00001, .00003, .0001, .0003, .001, .003, .01, .03, .1, .3, 1, 3]:
    w = fit(lam)
    trace.append([lam, mse(train,w), mse(held,w)])
    print(lam, [round(value, 4) for value in w])`,
    example:
      'Sem penalidade, a primeira equação exige soma de pesos 1. Subtraindo-a da segunda, resta 0,01 vezes o segundo peso igual a 0,1. O segundo peso vale 10 e o primeiro −9. Nos pontos retidos as previsões são −9 e 10, para alvos 1 e 0. O MSE é 100.',
    formula: t`\begin{pmatrix}a&b\\b&d\end{pmatrix}w=\binom uv,\quad w_1=\frac{du-bv}{ad-b^2},\quad w_2=\frac{av-bu}{ad-b^2}`,
    derivation:
      'A matriz é XᵀX mais λI. O vetor à direita é Xᵀy. Para isolar o primeiro peso, multiplique a primeira linha por d e subtraia a segunda vezes b. Para o segundo, use a segunda vezes a menos a primeira vezes b. Uma priori normal isotrópica de variância τ² e ruído gaussiano de variância σ² dão a mesma equação no MAP com λ = σ²/τ². A fórmula explícita serve à derivação. Em problemas grandes prefira resolver o sistema com uma fatoração estável.',
    mission:
      'Faça o ruído tender a zero. A regularização melhora todos os problemas? Como estimar a penalidade sem selecionar nos mesmos pontos que serão usados para reportar o resultado?',
    solution:
      'Com ruído zero e dados exatos, o sistema identifica (1,0) e a penalização introduz viés. Com perturbação, ridge reduz sensibilidade. Os dois pontos retidos usados para comparar λ são validação. Teste a escolha uma única vez em uma nova amostra que represente o uso real.',
    gate: [
      'Se o ruído da segunda leitura for 0,05 e λ for zero, qual será o segundo peso?',
      5,
      'Divida a diferença entre alvos pela diferença entre entradas do segundo canal.',
      '0,01w₂ = 0,05. Portanto w₂ = 5 e w₁ = −4.',
    ],
  },
  {
    title: 'Margem e confiança medem coisas diferentes',
    intro:
      'Um classificador separa todos os exemplos de treino. Multiplicar os pesos por dez mantém suas decisões. O que acontece quando uma observação de avaliação contradiz a regra?',
    control: ['Erros em dez casos de avaliação', 1, 4, 2],
    hypothesis:
      'Aumente a escala das pontuações sem mexer na fronteira. Compare a perda logística em treino e avaliação. A acurácia de cada conjunto muda?',
    labels: ['Logística no treino', 'Logística na avaliação'],
    axis: 'Escala da margem',
    source: `from math import log1p, exp
def logistic(margin):
    return max(-margin, 0)+log1p(exp(-abs(margin)))
train = [1]*10
held = [-1]*param+[1]*(10-param)
trace = []
for i in range(1, 31):
    k = i/5
    losses = [sum(logistic(k*m) for m in rows)/10 for rows in [train,held]]
    trace.append([k, *losses])
print("Menor perda de avaliação:", min(trace, key=lambda r:r[2]))
print("Acertos:", sum(m > 0 for m in held))
print("Hinge no treino para margem 1 e 5:", [max(0, 1-k) for k in [1,5]])`,
    example:
      'Com dois erros e oito acertos, uma pontuação positiva de ln 4 implica probabilidade 4/5 = 0,8. A perda média é −0,8 ln 0,8 − 0,2 ln 0,2, cerca de 0,500. Se insistirmos em 0,99, os dois erros recebem custo −ln 0,01 cada.',
    formula: t`R(k)=(1-r)\log(1+e^{-k})+r\log(1+e^k)=\log(1+e^{-k})+rk`,
    derivation:
      'r é a fração de margens erradas e k a escala positiva. Extraia exp(k) do segundo logaritmo. A derivada é −1/(1 + exp(k)) + r. Igualar a zero leva a exp(k) = (1 − r)/r. O ótimo finito é o log das chances empíricas quando há erros e acertos. A perda hinge de uma margem correta cessa em 1. Já a logística continua premiando aumentos, mesmo sem mudar a decisão.',
    mission:
      'Substitua a logística pela hinge no programa e procure onde o incentivo desaparece para os acertos. Explique por que escolher a confiança em uma base contaminada pode produzir uma calibração inadequada.',
    solution:
      'Para k abaixo de 1 a perda dos acertos é 1 − k e a dos erros é 1 + k. Para k maior ou igual a 1 só os erros continuam contribuindo. O mínimo com menos da metade de erros ocorre em 1. Calibração mede frequências na população onde o sistema será usado. Uma taxa de erros artificial modifica a escala ótima.',
    gate: [
      'Com três erros em dez e uma única confiança comum para a classe prevista, qual probabilidade minimiza a perda logística?',
      0.7,
      'A probabilidade ideal coincide com a frequência de acertos.',
      'Há sete acertos em dez. A confiança ótima é 7/10 = 0,7.',
    ],
  },
  {
    title: 'Quando mil árvores se comportam como uma',
    intro:
      'Duas equipes constroem modelos diferentes com o mesmo conjunto de dados. Parte do erro se repete em todos os modelos. Será que combinar mais previsões elimina esse erro comum?',
    control: ['Correlação em porcentagem', 0, 100, 50],
    hypothesis:
      'Compare variância observada em muitas repetições com o valor deduzido para um conjunto de preditores correlacionados. Aumentar o tamanho do conjunto resolve o problema?',
    labels: ['Variância observada', 'Variância prevista'],
    axis: 'Quantidade de preditores',
    source: `from random import Random
from math import sqrt
from statistics import pvariance
rng = Random(31)
rho = param/100
# Cada repetição tem uma fonte compartilhada e fontes privadas.
runs = []
for _ in range(600):
    shared = rng.gauss(0,1)
    runs.append([sqrt(rho)*shared + sqrt(1-rho)*rng.gauss(0,1)
                 for _ in range(40)])
trace = []
for b in range(1,41):
    observed = pvariance(sum(row[:b])/b for row in runs)
    trace.append([b, observed, rho+(1-rho)/b])
print("Primeira e última medidas:", trace[0], trace[-1])`,
    example:
      'Com correlação 0,5, a média de duas previsões de variância 1 tem variância 0,5 + 0,5/2 = 0,75. Para dez, ela vale 0,55. Ir de dez para quarenta reduz apenas mais 0,0375.',
    formula: t`e_i=\sqrt\rho\,U+\sqrt{1-\rho}\,V_i,\quad \bar e=\sqrt\rho\,U+\sqrt{1-\rho}\,\bar V`,
    derivation:
      'U e os V são independentes, centrados e de variância 1. Cada erro tem variância ρ + 1 − ρ = 1. O produto entre erros distintos tem média ρ porque só U aparece duas vezes. A variância de V médio é 1/B. Somando as parcelas independentes obtemos ρ + (1 − ρ)/B. O programa simula erros com essa estrutura para isolar a hipótese, sem treinar uma floresta.',
    mission:
      'Acrescente uma constante 2 a todos os preditores. Compare a variância atual com o erro quadrático médio em relação ao alvo zero. O que o conjunto consegue corrigir?',
    solution:
      'Deslocar todos os erros pela mesma constante não altera a variância. A média do erro passa a 2 e o MSE teórico cresce 4. Aumentar o conjunto não elimina esse viés. Métodos que treinam correções de resíduos têm outro mecanismo.',
    gate: [
      'Para correlação 0,2 e dez preditores de variância um, qual a variância da média?',
      0.28,
      'Separe a parte comum da parte dividida por dez.',
      '0,2 + (1 − 0,2)/10 = 0,2 + 0,08 = 0,28.',
    ],
  },
  {
    title: 'Aprenda uma mistura sem conhecer os grupos',
    intro:
      'Seis medições vieram de dois processos e perderam as etiquetas. Um ajuste começa com duas médias quase iguais. Como repartir as observações sem decidir cedo demais a qual processo pertencem?',
    control: ['Distância inicial entre médias em décimos', 0, 40, 10],
    hypothesis:
      'Rode EM com variâncias unitárias e pesos iguais. Compare a inicialização simétrica com uma separação pequena. Observe a identidade das componentes e o log da verossimilhança.',
    labels: ['Média A', 'Média B'],
    axis: 'Iteração do EM',
    source: `from math import exp, log, pi, sqrt
points = [-3,-2,-1,1,2,3]
a,b = -param/20, param/20
def density(x,m):
    return exp(-0.5*(x-m)**2)/sqrt(2*pi)
trace = []
last = float("-inf")
for step in range(11):
    trace.append([step,a,b])
    ll = sum(log((density(x,a)+density(x,b))/2) for x in points)
    print(step, "log-verossimilhança", round(ll,6))
    assert ll >= last-1e-9
    last = ll
    resp = [density(x,a)/(density(x,a)+density(x,b)) for x in points]
    a = sum(r*x for r,x in zip(resp,points))/sum(resp)
    b = sum((1-r)*x for r,x in zip(resp,points))/(len(points)-sum(resp))`,
    example:
      'Com médias iguais a zero, a densidade de cada ponto é idêntica nas duas componentes. A responsabilidade de cada uma vale meio. O numerador de cada média é metade da soma dos pontos, que é zero. O denominador é 3. As duas médias permanecem em zero.',
    formula: t`\frac{\partial}{\partial \mu_k}\sum_i -\tfrac12 r_{ik}(x_i-\mu_k)^2=\sum_i r_{ik}(x_i-\mu_k)=0`,
    derivation:
      'Na etapa E, congele as responsabilidades da iteração anterior. Na maximização em μ, a condição de primeira ordem separa a soma de r vezes x da soma de r vezes μ. Dividir pela massa total de cada componente dá a atualização. A derivada segunda é o negativo da soma de r, portanto cada média maximiza seu bloco. A simetria da inicialização pode impedir distinguir os grupos, mesmo com uma função objetivo que não diminui.',
    mission:
      'Inverta as médias iniciais e acompanhe a verossimilhança. Depois use separação nula e compare com uma separação de apenas um décimo. Registre qual comparação indica simetria de rótulos e qual indica uma solução estacionária diferente.',
    solution:
      'Trocar A por B só permuta as curvas e preserva a densidade. Começar com médias iguais mantém a solução colapsada. Uma pequena perturbação pode revelar uma solução de maior verossimilhança. Compare várias inicializações antes de interpretar os grupos.',
    gate: [
      'Quando as médias começam idênticas, qual a massa efetiva de A entre as seis observações?',
      3,
      'Cada ponto distribui metade de sua responsabilidade a cada grupo.',
      '6 × 0,5 = 3. O valor fracionário por ponto conta como massa na atualização.',
    ],
  },
  {
    title: 'Inferência exata contra amostragem',
    intro:
      'Um equipamento alterna entre ligado e desligado. Em média fica metade do tempo em cada estado, mas pode demorar muito para trocar. Quanto tempo uma única trajetória precisa para representar os dois estados?',
    control: ['Chance de trocar em porcentagem', 1, 100, 5],
    hypothesis:
      'Compare a proporção acumulada de visitas ao estado 1 com a probabilidade exata. Varie a taxa de transição e a semente. Duas trajetórias com o mesmo comprimento podem fornecer precisões bem diferentes.',
    labels: ['Estimativa acumulada', 'Probabilidade exata'],
    axis: 'Passos da cadeia',
    source: `from random import Random
rng = Random(17)
p = param/100
state = hits = 0
trace = []
for i in range(1,401):
    if rng.random() < p:
        state = 1-state
    hits += state
    if i % 5 == 0:
        trace.append([i, hits/i, .5])
print("Estimativa final:", hits/400)
print("Segundo autovalor:", 1-2*p)`,
    example:
      'Se a chance de trocar é 0,1 e a chance atual de estar ligado é 0,2, a próxima chance recebe 0,2 × 0,9 dos que ficaram e 0,8 × 0,1 dos que chegaram. A soma é 0,26. A distância para 0,5 caiu de 0,3 para 0,24.',
    formula: t`q_{t+1}=(1-p)q_t+p(1-q_t)=p+(1-2p)q_t,\quad q_{t+1}-\tfrac12=(1-2p)(q_t-\tfrac12)`,
    derivation:
      'q representa a probabilidade marginal do estado ligado, p a chance de trocar. Subtraia metade dos dois lados para isolar o fator de contração. Para p entre zero e um, o módulo desse fator é menor que um e a marginal converge à uniforme. A curva amostrada exibe uma média temporal, que é outra quantidade. Com p igual a um, a cadeia alterna deterministicamente e a marginal não converge partindo de zero, mas a média de visitas em pares de passos vale meio.',
    mission:
      'Fixe p em 1 e compare as visitas em instantes pares e ímpares com a média total. Depois reduza p para 0,01 e rode com três sementes. Explique como uma média correta pode esconder problemas de mistura.',
    solution:
      'Com troca obrigatória, o estado é determinado pela paridade apesar da média temporal correta. Com baixa troca, longos blocos no mesmo estado tornam as observações redundantes. Observe transições, variação entre cadeias e autocorrelação além da média.',
    gate: [
      'Com p = 0,25 e q inicial zero, quanto vale q após duas transições?',
      0.375,
      'Calcule primeiro a chance após a primeira troca.',
      'q₁ = 0,25. Depois q₂ = 0,25 + (1 − 0,5) × 0,25 = 0,375.',
    ],
  },
];
export const workshopCode = (w, param = w.control[3]) => `import json
param = ${param}
${w.source}
result_json = json.dumps(trace, allow_nan=False)
`;
