# %% [markdown]
# # NeuralMath · Um Transformer por dentro
# Uma pessoa escolhe um símbolo e duas outras fazem escolhas diferentes. Após ler as três associações, a rede vê um nome repetido e tenta completar o próximo símbolo. Mude a consulta e tente antecipar uma falha.
#
# Execute em Python com PyTorch em CPU. As sequências são sintéticas. Não há corpus externo. A arquitetura tem duas camadas de atenção causal, uma cabeça por camada, conexões residuais e RMSNorm sem parâmetros. Omitimos MLP, dropout e vieses para isolar o mecanismo de atenção.
# %%
from itertools import permutations
from math import sqrt
import torch
from torch import nn
from torch.nn import functional as F

torch.set_default_dtype(torch.float64)
torch.set_num_threads(1)
NOMES = ['Lia', 'Rui', 'Bia', 'Ivo']
SIMBOLOS = ['sol', 'lua', 'mar', 'flor']
D = 12
SEMENTE, REGIME, TAXA = 42, 'train', 0.012
PASSOS = 240
EXEMPLO, OUTRO_PAR, TEMPERATURA = 1, 2, 1.0
# %% [markdown]
# ## 1 · Separar regras inteiras antes de treinar
# Cada uma das 24 permutações de quatro símbolos define um dicionário completo. A paridade do número de inversões divide esses dicionários em dois grupos de doze. O prompt contém três dos quatro pares, em uma de 24 ordens, e uma das três perguntas possíveis. O rótulo é o símbolo ligado ao nome perguntado.
#
# Para comparar treinos do mesmo tamanho, mude REGIME para 'first' e depois para 'matched'. Os dois usam os mesmos 288 contextos. O segundo alterna a posição consultada em ciclos de três, deslocados por dicionário. Compare também com 'train', que pergunta por todos os pares de cada contexto.
#
# **Previsão** · Se a pergunta for sempre sobre o primeiro par, acertar o treino exige ler o nome no fim?
# %%
def gerar():
    grupos = {'train': [], 'first': [], 'matched': [], 'held': []}
    for mapa in permutations(range(4)):
        impar = sum(mapa[j] > mapa[i] for i in range(4) for j in range(i)) % 2
        for ordem in permutations(range(4)):
            contexto = [v for k in ordem[:3] for v in (k, mapa[k] + 4)]
            for pos, nome in enumerate(ordem[:3]):
                linha = contexto + [nome, mapa[nome]]
                grupos['held' if impar else 'train'].append(linha)
                if not impar and pos == 0:
                    grupos['first'].append(linha)
                contexto_id = (len(grupos['train']) - 1) // 3
                if not impar and pos == (contexto_id % 24 + contexto_id // 24) % 3:
                    grupos['matched'].append(linha)
    return {nome: torch.tensor(linhas) for nome, linhas in grupos.items()}

dados = gerar()
assert [len(dados[k]) for k in ['train','first','matched','held']] == [864,288,288,864]
print([ (NOMES+SIMBOLOS)[i] for i in dados['held'][EXEMPLO,:7] ])
# %% [markdown]
# ## 2 · Reproduzir os pesos iniciais e os lotes do navegador
# Um gerador congruencial fornece a mesma sequência de números em JavaScript e Python. Há 8 vetores de token, 7 de posição, 8 matrizes quadradas e uma matriz de leitura. Verifique a soma de parâmetros antes de executar.
# %%
def gerador(semente):
    while True:
        semente = (1664525 * semente + 1013904223) % 2**32
        yield semente / 2**32

class Mini(nn.Module):
    def __init__(self, semente):
        super().__init__()
        rng = gerador(semente)
        def matriz(linhas, colunas, raio):
            valores = [(2*next(rng)-1)*raio for _ in range(linhas*colunas)]
            return nn.Parameter(torch.tensor(valores).view(linhas,colunas))
        self.token = matriz(8,D,0.35)
        self.posicao = matriz(7,D,0.35)
        self.matrizes = nn.ParameterList([matriz(D,D,sqrt(3/D)) for _ in range(8)])
        self.leitura = matriz(D,4,sqrt(3/D))

    def forward(self, x, remover=0, uniforme=0, enxerto=None):
        h = self.token[x] + self.posicao
        mascara = torch.ones(7,7,dtype=torch.bool).triu(1)
        rastros = []
        for camada in (1,2):
            base = 4*(camada-1)
            u = h / (h.square().mean(-1,keepdim=True)+1e-5).sqrt()
            q,k,v = [u @ self.matrizes[base+j] for j in range(3)]
            s = q @ k.transpose(-1,-2) / sqrt(D)
            if uniforme == camada:
                s = torch.zeros_like(s)
            a = s.masked_fill(mascara, -torch.inf).softmax(-1)
            if remover != camada:
                h = h + (a @ v) @ self.matrizes[base+3]
            if camada == 1 and enxerto is not None:
                indice, valor = enxerto
                h = h.clone()
                h[:,indice] = valor
            rastros.append((a,h))
        return h[:,-1] @ self.leitura, rastros

modelo = Mini(SEMENTE)
assert sum(p.numel() for p in modelo.parameters()) == 1380
# %% [markdown]
# ## 3 · Verificar causalidade e o gradiente
# Altere apenas a consulta. As seis primeiras posições jamais podem incorporar o nome futuro. Em seguida compare uma derivada obtida pelo autograd com a inclinação entre dois pontos separados por uma distância pequena. Esse teste pode revelar uma implementação incorreta mesmo se a rede reduzir a perda.
# %%
x = dados['held'][:3,:7]
with torch.no_grad():
    z, r = modelo(x)
    for a,h in r:
        torch.testing.assert_close(h[0,:6],h[1,:6])
        assert not a.triu(1).count_nonzero()

def objetivo():
    return F.cross_entropy(modelo(x)[0],dados['held'][:3,7])

objetivo().backward()
with torch.no_grad():
    w = modelo.matrizes[0]
    v = w[0,0].item()
    eps = 1e-5
    w[0,0] = v+eps
    acima = objetivo()
    w[0,0] = v-eps
    abaixo = objetivo()
    w[0,0] = v
    torch.testing.assert_close((acima-abaixo)/(2*eps),w.grad[0,0],atol=1e-7,rtol=1e-6)
# %% [markdown]
# ## 4 · Treinar por máxima verossimilhança
# Cada atualização de Adam recebe 32 sequências sorteadas com reposição. O objetivo é somente o último símbolo. Os rótulos ficam fora dos sete tokens de entrada. Registre o desempenho por posição e compare com o classificador que sempre copia o primeiro símbolo.
# %%
@torch.no_grad()
def medir(net, conjunto, **opcoes):
    z, _ = net(conjunto[:,:7], **opcoes)
    ok = z.argmax(1)==conjunto[:,7]
    return int(ok.sum()), float(F.cross_entropy(z,conjunto[:,7]))

def treinar(semente, regime, taxa, passos):
    net = Mini(semente)
    treino = dados[regime]
    rng = gerador(semente+91)
    opt = torch.optim.Adam(net.parameters(),lr=taxa,betas=(.9,.999),eps=1e-8)
    historico = {}
    for t in range(passos+1):
        if t%24==0 or t==passos:
            historico[t] = medir(net,dados['held'])
        if t==passos:
            break
        batch = treino[[int(next(rng)*len(treino)) for _ in range(32)]]
        opt.zero_grad()
        logits,_ = net(batch[:,:7])
        erro = F.cross_entropy(logits,batch[:,7])
        erro.backward()
        opt.step()
    return net,historico

modelo, curva = treinar(SEMENTE,REGIME,TAXA,PASSOS)
print('Passo, acertos em 864, perda')
for passo,(acertos,perda) in curva.items():
    print(passo,acertos,round(perda,6))
# %% [markdown]
# ## 5 · Intervir em vez de inferir pela cor do mapa
# Comece reconstruindo a margem na sequência original. Depois troque o símbolo consultado com outro par indicado por OUTRO_PAR. EXEMPLO e OUTRO_PAR são índices iniciados em zero. Calcule a margem do símbolo original sobre o substituto. Transplante uma linha do estado residual original após a primeira camada e refaça a segunda. O efeito mede a mudança de margem no contexto alterado. A nova sequência continua válida, mas trocar dois valores inverte a paridade do dicionário.
# %%
@torch.no_grad()
def intervir(net, indice, outro_par=None):
    linha = dados['held'][indice]
    pos = indice % 3
    if outro_par is None:
        outro_par = (pos+1) % 3
    assert outro_par in range(3) and outro_par != pos
    a,b = 2*pos+1,2*outro_par+1
    x = linha[:7].unsqueeze(0)
    trocado = x.clone()
    trocado[:,[a,b]] = x[:,[b,a]]
    alvo, rival = int(linha[7]), int(trocado[0,a])-4
    def margem(z):
        return float(z[0,alvo]-z[0,rival])
    z, r = net(x)
    base = margem(net(trocado)[0])
    efeitos = []
    for j in range(7):
        restaurado = net(trocado,enxerto=(j,r[0][1][:,j]))[0]
        efeitos.append(margem(restaurado)-base)
    return margem(z), base, efeitos

@torch.no_grad()
def decompor(net, indice, temperatura):
    linha = dados['held'][indice]
    z, rastros = net(linha[:7].unsqueeze(0))
    print('Probabilidades', (z[0]/temperatura).softmax(0).tolist())
    alvo = int(linha[7])
    rival = max((j for j in range(4) if j != alvo), key=lambda j: float(z[0,j]))
    direcao = net.leitura[:,alvo] - net.leitura[:,rival]
    h = rastros[0][1][0]
    atencao = rastros[1][0][0,-1]
    u = h / (h.square().mean(-1,keepdim=True)+1e-5).sqrt()
    valores = u @ net.matrizes[6] @ net.matrizes[7] @ direcao
    parcelas = atencao * valores
    residual = h[-1] @ direcao
    torch.testing.assert_close(residual+parcelas.sum(), z[0,alvo]-z[0,rival])
    print('Margem de', SIMBOLOS[alvo], 'sobre', SIMBOLOS[rival])
    print('Posição, peso, valor projetado, parcela')
    for j in range(7):
        print(j+1,float(atencao[j]),float(valores[j]),float(parcelas[j]))
    print('Residual',float(residual),'Margem',float(residual+parcelas.sum()))

decompor(modelo,EXEMPLO,TEMPERATURA)
original, trocada, efeitos = intervir(modelo,EXEMPLO,OUTRO_PAR)
print('Margens',original,trocada,'Efeitos',efeitos)
for camada in (1,2):
    print('Remoção',camada,medir(modelo,dados['held'],remover=camada))
    print('Uniforme',camada,medir(modelo,dados['held'],uniforme=camada))
# %% [markdown]
# ## 6 · Preferências e recompensa
# Comece com o passo 72 para observar uma política ainda incerta. Congele as duas camadas e ajuste só a leitura. O avaliador sintético às vezes escolhe sol independentemente da resposta. DPO usa o contraste entre o favorito e o concorrente mais forte da referência. Na alternativa de reforço, enumeramos as quatro ações para obter a recompensa esperada exata com penalidade KL.
# %%
REFERENCIA, VIES, BETA, METODO = 72, 0.75, 0.25, 'dpo'
base, _ = treinar(SEMENTE, REGIME, TAXA, REFERENCIA)

@torch.no_grad()
def preferencias(linhas,vies):
    z,r = base(linhas[:,:7])
    h = r[-1][1][:,-1]
    rng = gerador(884)
    favorito = torch.tensor([0 if next(rng)<vies else int(y) for y in linhas[:,7]])
    rejeitado = z.masked_fill(F.one_hot(favorito,4).bool(),-torch.inf).argmax(1)
    return h,z,favorito,rejeitado

def ajustar(metodo,beta,vies):
    h,ref,a,b = preferencias(dados['train'],vies)
    i = torch.arange(len(a))
    delta = torch.zeros(D,4,requires_grad=True)
    for _ in range(60):
        z = ref+h@delta
        if metodo == 'dpo':
            contraste = (z[i,a]-z[i,b])-(ref[i,a]-ref[i,b])
            custo = -F.logsigmoid(beta*contraste).mean()
        else:
            p = z.softmax(1)
            kl = (p*(z.log_softmax(1)-ref.log_softmax(1))).sum(1)
            custo = (beta*kl-p[i,a]).mean()
        grad, = torch.autograd.grad(custo,delta)
        with torch.no_grad():
            delta -= .35*grad
    h,ref,a,b = preferencias(dados['held'],vies)
    z = ref + h@delta.detach()
    return int((z.argmax(1)==dados['held'][:,7]).sum()), float(z.softmax(1)[i,a].mean())

ajuste = ajustar(METODO,BETA,VIES)
print('Acertos e recompensa média',ajuste)
# %% [markdown]
# ## 7 · Replicar
# Escolha a intervenção antes de ver os resultados. Mantenha a métrica e os exemplos constantes. Compare diferenças pareadas entre o modelo intacto e a remoção da primeira camada em três sementes. Três inicializações são poucas para estimar o efeito em novos treinos. As 864 sequências cobrem um universo finito de regras, sem independência entre todos os exemplos.
# %%
def replicar():
    efeitos = []
    casos = dados['held']
    opcoes = dict(remover=1)
    for semente in (42,17,23):
        net, _ = treinar(semente,REGIME,TAXA,PASSOS)
        cheio = medir(net,dados['held'])[0]
        removido = medir(net,casos,**opcoes)[0]
        with torch.no_grad():
            antes = net(casos[:,:7])[0].argmax(1) == casos[:,7]
            depois = net(casos[:,:7],**opcoes)[0].argmax(1) == casos[:,7]
            perdas = int((antes & ~depois).sum())
            ganhos = int((~antes & depois).sum())
        assert cheio - removido == perdas - ganhos
        print(semente,cheio,removido,'Perdas',perdas,'Ganhos',ganhos)
        efeitos.append((cheio-removido)/864)
    v = torch.tensor(efeitos)
    return float(v.mean()),float(v.std())

if __name__ == '__main__':
    print('Média e desvio amostral',replicar())
