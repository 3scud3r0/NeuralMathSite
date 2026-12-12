export function parameters({ y, penalty, noise, query, epochs, rate, hidden }) {
  return `dados = [${y.join(', ')}]
penalidade, ruido = ${penalty}, ${noise}
consulta = ${query}
passos, taxa, relu = ${epochs}, ${rate}, ${hidden ? 'True' : 'False'}`;
}
export function source(i, p) {
  return (
    `# Parâmetros
${parameters(p)}
# Modelo
a, meio, c = dados
b = sum(dados) / 3
w = (c - a) / 2
x = [-1, 0, 1]

` +
    [
      `residuos = [y - (b + w*t) for t, y in zip(x, dados)]
print("Centro e inclinação", b, w)
print("Resíduos", residuos)
print("Erro médio quadrático", sum(r*r for r in residuos) / 3)
print("Teste de ortogonalidade", sum(residuos),
      sum(t*r for t,r in zip(x, residuos)))`,
      `retas = [(c - a + s*2*ruido)/(2 + penalidade) for s in [-1,1]]
media = sum(retas)/2
vies = media - w
variancia = sum((r - media)**2 for r in retas)/2
risco = sum((r - w)**2 for r in retas)/2
print("Inclinações", retas)
print("Viés², variância e risco", vies**2, variancia, risco)
assert abs(risco - vies**2 - variancia) < 1e-9`,
      `from math import sqrt
w = (c - a)/(2 + penalidade)
media = b + w*consulta
var = 1/3 + consulta**2/(2 + penalidade)
print("Previsão", media)
for nome, v in [("Média", var), ("Nova leitura", var + 1)]:
    raio = 1.96*sqrt(v)
    print(nome, "variância", v, "faixa", media - raio, media + raio)`,
      `v = 0
def prever(t):
    return b + w*t + v*max(0, t)

for _ in range(passos):
    erros = [prever(t) - y for t,y in zip(x,dados)]
    db = sum(erros)/3
    dw = (erros[2] - erros[0])/3
    dv = erros[2]/3 if relu else 0
    b, w, v = b - taxa*db, w - taxa*dw, v - taxa*dv

print("Pesos", b, w, v)
print("Treino", sum((prever(t)-y)**2 for t,y in zip(x,dados))/3)
print("Validação", ((prever(-.5)-2)**2 + (prever(.5)-3)**2)/2)`,
    ][i] +
    '\n'
  );
}

// Notebook reproduzível com os dados e a ablação escolhidos no laboratório.
export function notebook(params) {
  const cells = [];
  function add(type, body) {
    const cell = {
      cell_type: type,
      id: 'estufa-' + cells.length,
      metadata: {},
      source: body.split(/(?<=\n)/),
    };
    if (type === 'code') Object.assign(cell, { execution_count: null, outputs: [] });
    cells.push(cell);
  }
  const text = (body) => add('markdown', body);
  const code = (body) => add('code', body);
  text(`# Da reta à rede neural
Três medições de consumo e duas temperaturas reservadas para validação. Execute as células em ordem no Colab ou em um kernel com PyTorch instalado. Os valores são os do seu laboratório no NeuralMath.

**Antes de treinar**, escreva uma hipótese. Se o consumo central aumentar, qual modelo sofrerá mais na validação? Por quê?`);
  code(`import torch
from torch import nn
torch.set_default_dtype(torch.float64)
${parameters(params)}
x = torch.tensor([-1., 0., 1.])
y = torch.tensor(dados, dtype=x.dtype)
x_val = torch.tensor([-0.5, 0.5])
y_val = torch.tensor([2., 3.])
print("Treino", list(zip(x.tolist(), y.tolist())))`);
  text(`## 1 · A projeção
Uma coluna constante desloca todas as previsões juntas. A segunda acompanha a temperatura. Antes de executar, encontre o centro pela média de y e calcule a inclinação pela diferença entre os extremos dividida por dois.

**Confira** se o resíduo tem produto interno nulo com ambas as colunas. Isso testa a condição de mínimo sem conhecer os pesos de antemão.`);
  code(`X = torch.stack([torch.ones_like(x), x], dim=1)
theta = torch.linalg.lstsq(X, y).solution
residuo = y - X @ theta
print("Centro e inclinação", theta.tolist())
print("Resíduos", residuo.tolist())
print("Produtos internos", X.T @ residuo)
torch.testing.assert_close(X.T @ residuo, torch.zeros(2))`);
  text(`## 2 · Estabilidade
Faça duas cópias do treino com perturbações opostas nas pontas. A penalização atinge só o peso da temperatura. O que acontece com o risco quando você zera a perturbação e aumenta a penalidade?

**Gabarito** · Se a perturbação some, as inclinações coincidem e a variância zera. Penalizar introduz viés quando a inclinação de referência é diferente de zero.`);
  code(`precisao = X.T @ X + torch.diag(torch.tensor([0., penalidade]))
alternativas = torch.stack([y - ruido*x, y + ruido*x], dim=1)
ajustes = torch.linalg.solve(precisao, X.T @ alternativas)
inclinacoes = ajustes[1]
vies = inclinacoes.mean() - theta[1]
variancia = inclinacoes.var(correction=0)
risco = ((inclinacoes - theta[1])**2).mean()
torch.testing.assert_close(risco, vies.square() + variancia)
print("Viés², variância e risco", vies.item()**2, variancia.item(), risco.item())`);
  text(`## 3 · Previsão bayesiana
O modelo linear tem ruído normal independente de variância unitária. A precisão prévia na inclinação é a penalidade do passo anterior. A precisão no centro é zero, o limite de uma priori plana. A projeção da covariância na direção da consulta fornece a variância da média. Para uma nova leitura some mais uma unidade.

**Teste** · Dobre a temperatura de consulta. Só a parcela de variância associada à inclinação deve quadruplicar.`);
  code(`u = torch.tensor([1., consulta])
centro = torch.linalg.solve(precisao, X.T @ y)
media = u @ centro
var_media = u @ torch.linalg.solve(precisao, u)
raio = 1.96 * torch.sqrt(1 + var_media)
print("Previsão", media.item())
print("Faixa preditiva de 95%", (media-raio).item(), (media+raio).item())`);
  text(`## 4 · Treinar com uma dobra
Some à reta uma via que só se ativa no lado positivo. A posição da dobra fica fixa. O vetor de parâmetros contém o centro, a inclinação e o peso da dobra. Usamos metade do erro quadrático médio, exatamente como no gráfico.

**Antes de executar** · Que amostra fornece gradiente ao terceiro peso? E se a via estiver desligada?`);
  code(`class Estufa(nn.Module):
    def __init__(self, ativa):
        super().__init__()
        self.pesos = nn.Parameter(torch.cat([theta, torch.zeros(1)]))
        self.ativa = ativa

    def forward(self, t):
        b, w, v = self.pesos
        h = torch.relu(t) if self.ativa else torch.zeros_like(t)
        return b + w*t + v*h

def treinar(ativa):
    modelo = Estufa(ativa)
    otimizador = torch.optim.SGD(modelo.parameters(), lr=taxa)
    historico = []
    for passo in range(passos+1):
        otimizador.zero_grad()
        e = modelo(x) - y
        perda = e.square().mean()/2
        with torch.no_grad():
            validacao = (modelo(x_val) - y_val).square().mean()
            historico.append((2*perda.item(), validacao.item()))
        perda.backward()
        # Gradiente independente de autograd, por amostra
        with torch.no_grad():
            db = e.mean()
            dw = (e[2] - e[0])/3
            dv = e[2]/3 if ativa else torch.zeros(())
            manual = torch.stack([db, dw, dv])
            torch.testing.assert_close(manual, modelo.pesos.grad)
            if passo == 0:
                print("Primeiro gradiente", manual.tolist())
        if passo < passos:
            otimizador.step()
    return modelo.pesos.detach(), historico

pesos, curva = treinar(relu)
print("Pesos finais", pesos.tolist())
print("EQM de treino e validação", curva[-1])`);
  text(`**Gabarito** · A derivada da perda em cada saída é o erro assinado dividido por três. Para o terceiro peso, multiplique pelos valores da ReLU, iguais a 0, 0 e 1. A soma dá o último erro dividido por três. Com a via desligada todos os multiplicadores são zero.

## 5 · Ablação pareada
O segundo treino começa nos mesmos pesos, vê os mesmos exemplos e faz o mesmo número de atualizações. Só a via não linear muda. Leia os pares na ordem treino e validação.`);
  code(`outros_pesos, outra_curva = treinar(not relu)
print("Passo | ReLU =", relu, "| ReLU =", not relu)
for passo in sorted({0, min(1, passos), passos//2, passos}):
    print(passo, curva[passo], outra_curva[passo])
print("Variação da validação ao inverter a chave", outra_curva[-1][1] - curva[-1][1])`);
  text(`## 6 · Tente refutar sua hipótese
Fixe os extremos em 3 e 5 e compare a leitura central 1 com a leitura 5. Execute tudo de novo para cada conjunto, com 300 passos e taxa 0,6. Guarde o resultado e a hipótese antes de editar os dados.

**Resultado para conferir** · Com a leitura 1, a interpolação prevê 2 e 3 nas temperaturas de validação. Com a leitura 5, a interpolação prevê 4 e 5. Os dois erros são 2 e o erro quadrático médio tende a 4. O modelo com a dobra consegue memorizar os dois treinos. Apenas o primeiro leva a boas previsões intermediárias.

**Limite da conclusão** · Duas leituras de validação sintéticas não caracterizam uma população. Se você escolher hiperparâmetros por elas, reserve um novo conjunto de teste antes de fazer qualquer afirmação sobre generalização.`);
  return {
    nbformat: 4,
    nbformat_minor: 5,
    metadata: { kernelspec: { display_name: 'Python 3', language: 'python', name: 'python3' } },
    cells,
  };
}
