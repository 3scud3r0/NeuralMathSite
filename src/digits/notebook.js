import { initialize } from './network.js';

export function digitNotebook(data, params, dx) {
  const cells = [];
  const add = (kind, body) =>
    cells.push({
      cell_type: kind,
      id: 'digitos-' + cells.length,
      metadata: {},
      source: body.split(/(?<=\n)/),
      ...(kind === 'code' ? { outputs: [], execution_count: null } : {}),
    });
  const text = (s) => add('markdown', s),
    code = (s) => add('code', s);
  text(`# NeuralMath · Quando o scanner muda
Os dados e os pesos iniciais estão incorporados neste arquivo. Use Python 3 com PyTorch em CPU. Para reproduzir o navegador, mantenha a precisão dupla e a ordem fixa. Não há downloads durante o treino.

E. Alpaydin e C. Kaynak, [Optical Recognition of Handwritten Digits](https://doi.org/10.24432/C50P49), UCI, 1998, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). As 1.797 imagens de optdigits.tes foram reordenadas, repartidas por classe e normalizadas. A divisão não separa autores.

**Registre sua hipótese antes de executar.** Deslocar metade das imagens uma coluna à direita durante o treino vai ajudar na avaliação escolhida? Que evidência o faria mudar de ideia?`);
  const block = (raw) =>
    raw
      .match(/.{1,112}/g)
      .map((row) => '    ' + JSON.stringify(row))
      .join('\n');
  code(`#@title Dados locais e parâmetros iniciais · execute esta célula
# Um caractere em base 17 por pixel, de 0 a g.
pixels = (
${block(
  data.pixels
    .flat()
    .map((v) => v.toString(17))
    .join(''),
)}
)
rotulos = (
${block(data.labels.join(''))}
)
pesos = (
${block(JSON.stringify(initialize(params.width, params.seed)))}
)`);
  cells.at(-1).metadata = { jupyter: { source_hidden: true }, cellView: 'form' };
  code(`import torch
import math
import json
from torch import nn
torch.set_num_threads(1)
torch.set_default_dtype(torch.float64)
largura, taxa, epocas, dx = ${params.width}, ${params.rate}, ${params.epochs}, ${dx}

X = torch.tensor([int(c,17) for c in pixels], dtype=torch.float64).view(-1,64)/16
Y = torch.tensor([int(c) for c in rotulos])
inicial = json.loads(pesos)
treino = slice(0,1197)
validacao = slice(1197,1497)
teste = slice(1497,1797)
print(X.shape, Y.shape)`);
  text(`## 1 · Projeções sem vazamento
Subtraia a média do treino. Se X é a matriz centrada e X = UΣVᵀ, então XᵀX = VΣ²Vᵀ. Use as primeiras linhas de Vᵀ como base. Verifique se a soma das variâncias descartadas coincide com a energia média do resíduo.`);
  code(`Z = X[treino] - X[treino].mean(0)
U, S, Vt = torch.linalg.svd(Z, full_matrices=False)
for k in (3, 12, 32, 64):
    Q = Vt[:k].T
    residuo = Z - (Z @ Q) @ Q.T
    energia = residuo.square().sum(1).mean()
    torch.testing.assert_close(energia, S[k:].square().sum()/len(Z))
    print(k, "variância retida", float(S[:k].square().sum()/S.square().sum()), "erro", float(energia))`);
  text(`### Vizinhos · o que a compressão esconde?
Fixe cinco votos. Projete tanto o treino quanto a validação na mesma base e compare três dimensões com doze e com todas as coordenadas. Altere uma única escolha por vez. Empates de distância conservam a ordem de treino. Empates de votos favorecem o índice menor.`);
  code(`def knn(d, k):
    Q = Vt[:d].T
    consulta = (X[validacao] - X[treino].mean(0)) @ Q
    dist = torch.cdist(consulta, Z @ Q)
    indices = torch.argsort(dist, dim=1, stable=True)[:,:k]
    votos = nn.functional.one_hot(Y[treino][indices], 10).sum(1)
    return votos.argmax(1)

for d in [3, 12, 64]:
    print(d, "dimensões · acertos", int((knn(d, 5)==Y[validacao]).sum()))`);
  text(`### Bayes · quando a ausência conta
Conte presenças por classe, com um pseudocaso positivo e outro negativo. Compare com uma ablação que descarta as ausências. A versão sem ausências é apenas um escore heurístico e não a verossimilhança de Bernoulli completa.`);
  code(`def bayes(limiar=6, alfa=1):
    bits = (X*16 >= limiar).double()
    indicador = nn.functional.one_hot(Y[treino],10).double()
    n = indicador.sum(0)
    acesos = indicador.T @ bits[treino]
    theta = (acesos + alfa)/(n[:,None] + 2*alfa)
    presentes = (n/len(Z)).log() + bits[validacao] @ theta.log().T
    ausentes = (1-bits[validacao]) @ torch.log1p(-theta).T
    return presentes, presentes + ausentes

for valores in bayes():
    print("Acertos", int((valores.argmax(1)==Y[validacao]).sum()))`);
  text(`## 2 · Programar uma intervenção
A borda recebe zeros. A tinta que ultrapassa o outro lado é perdida. Compare o total de intensidade antes e depois para entender por que o teste envolve também recorte.`);
  code(`def deslocar(x, d):
    blocos = x.reshape(-1,8,8)
    movidos = blocos.roll(d, dims=2)
    if d > 0:
        movidos[:,:,:d] = 0
    if d < 0:
        movidos[:,:,d:] = 0
    return movidos.flatten(1)

def rede():
    net = nn.Sequential(nn.Linear(64, largura), nn.ReLU(), nn.Linear(largura,10))
    with torch.no_grad():
        for peso, nome in zip(net.parameters(), ['W','b','V','c']):
            peso.copy_(torch.tensor(inicial[nome]).view_as(peso))
    return net

print("Tinta", float(X[treino].sum()), float(deslocar(X[treino],dx).sum()))`);
  text(`## 3 · Conferir a regra da cadeia
Produza as derivadas de todas as matrizes no primeiro lote e compare com o autograd. A perda é uma média. Divida o gradiente pelo tamanho do lote uma única vez.`);
  code(`net = rede()
x, y = X[:32], Y[:32]
a = net[0](x)
h = a.relu()
z = net[2](h)
nn.functional.cross_entropy(z,y).backward()
with torch.no_grad():
    delta = (z.softmax(1) - nn.functional.one_hot(y,10))/len(x)
    g = (delta @ net[2].weight) * (a > 0)
    manual = [g.T @ x, g.sum(0), delta.T @ h, delta.sum(0)]
    for p, m in zip(net.parameters(), manual):
        torch.testing.assert_close(p.grad, m)
        print(tuple(p.shape), "erro máximo", float((p.grad-m).abs().max()))`);
  text(`## 4 · Ablação pareada
Mesmos pesos, exemplos, lotes, taxa e número de atualizações. O treino B alterna os exemplos deslocados em cada época, sem duplicar o orçamento. Compare os resultados na validação antes de usar o teste.`);
  code(`def ajustar(aumentar):
    net = rede()
    opt = torch.optim.SGD(net.parameters(),lr=taxa)
    x,y = X[treino],Y[treino]
    mais = deslocar(x,1)
    for epoca in range(1,epocas+1):
        mascara = ((torch.arange(len(x))+epoca)%2 == 0)[:,None]
        lote = torch.where(mascara,mais,x) if aumentar else x
        for j in range(0,len(x),32):
            opt.zero_grad()
            perda = nn.functional.cross_entropy(net(lote[j:j+32]),y[j:j+32])
            perda.backward()
            opt.step()
    return net

A, B = ajustar(False), ajustar(True)
@torch.no_grad()
def comparar(parte):
    x, y = deslocar(X[parte],dx), Y[parte]
    a = A(x).argmax(1)==y
    b = B(x).argmax(1)==y
    ganhos, perdas = int((b & ~a).sum()), int((a & ~b).sum())
    m = ganhos+perdas
    p = min(1,2*sum(math.comb(m,j) for j in range(min(ganhos,perdas)+1))/2**m)
    return dict(A=int(a.sum()),B=int(b.sum()),ganhos=ganhos,perdas=perdas,p=p)

resultado = comparar(validacao)
print(resultado)`);
  text(`## 5 · Teste reservado
Depois de decidir a configuração, altere a chave abaixo uma vez. Registrar novas escolhas após ver o resultado invalida a interpretação como teste cego. Salvaguarda didática local, sem garantia de isolamento. Interprete a diferença pareada com cautela por causa da dependência possível entre desenhos do mesmo autor.`);
  code(`hipotese_registrada = False
if hipotese_registrada:
    print(comparar(teste))`);
  text(
    `**Extensão de pesquisa** · Proponha uma rede convolucional. Preserve a divisão, o orçamento de atualizações e as métricas. Registre o número de parâmetros e teste mais de uma inicialização. Uma conclusão sobre novos escritores exige uma coleta ou divisão identificada por autor.`,
  );
  return {
    cells,
    nbformat: 4,
    nbformat_minor: 5,
    metadata: { kernelspec: { name: 'python3', display_name: 'Python 3', language: 'python' } },
  };
}
