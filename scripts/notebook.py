"""Build a runnable Colab notebook from the same source as the browser."""
import json
from pathlib import Path

root = Path(__file__).resolve().parents[1]
parts = (root / 'python/journey.py').read_text().split('# %% ')[1:]
cells = []


def append(kind, text):
    cell = dict(cell_type=kind, metadata={}, source=text.strip().splitlines(True))
    if kind == 'code':
        cell.update(outputs=[], execution_count=None)
    cells.append(cell)


append('markdown', """# NeuralMath · Do cálculo ao PyTorch
Execute na ordem, em CPU. Faça uma previsão antes de cada célula. Altere uma variável de cada vez e registre os resultados. Use uma cópia para preservar as respostas originais. O último bloco grava jornada.json para reabrir os resultados no site.""")
append('code', 'import torch\nprint(torch.__version__)')
instructions = [
    ('Cada linha contém x, y, uma pista de contexto e a classe. Preveja o alvo pelo sinal de xy. Escreva a seleção das três primeiras colunas e preserve a dimensão da última.',
     """rows, validation = data('clean')
batch = torch.tensor(rows[:8], dtype=torch.float64)
X, y = batch[:, :3], batch[:, 3:]
print(batch[:3])
assert X.shape == (8, 3) and y.shape == (8, 1)
assert torch.equal((X[:,0]*X[:,1] < 0).double(), y[:,0])"""),
    ('Reconstrua a primeira camada com uma multiplicação de matrizes. O último elemento de cada linha de W é o viés. Compare a saída da primeira observação com o cálculo escalar.',
     """w, v = initial()
W, V = [torch.tensor(a, dtype=torch.float64) for a in (w, v)]
H = torch.tanh(X @ W[:, :3].T + W[:, 3])
logits = H @ V[:-1] + V[-1]
print(H[0], logits[0])
assert H.shape == (8, WIDTH)
assert abs(logits[0].item() - predict(rows[0], (w,v), False)[1]) < 1e-10"""),
    ('O gradiente do viés de saída é a média dos resíduos em probabilidade. Derive-o no papel e compare com a volta manual. Reinicie os pesos antes de cada ensaio.',
     """weights = initial()
dw, dv = manual_step(rows[:8], weights, False)
db = (logits.sigmoid() - y[:,0]).mean()
assert abs(dv[-1] - db.item()) < 1e-10
print('Gradiente do viés', dv[-1])"""),
    ('Implemente zero_grad, forward, loss, backward e step nessa ordem. Antes de continuar, confronte **todos** os gradientes com o cálculo manual. Experimente omitir zero_grad em dois lotes consecutivos e explique a diferença.',
     """w_torch = initial()
step = torch_stepper(w_torch, False)
tw, tv = step(rows[:8], w_torch, False)
for manual, auto in [(dw,tw), (dv,tv)]:
    delta = torch.tensor(manual, dtype=torch.float64) - torch.tensor(auto, dtype=torch.float64)
    print('Maior erro absoluto', delta.abs().max().item())
    assert delta.abs().max().item() < 1e-10"""),
    ('Compare um modelo linear e um não linear nos mesmos dados. Depois varie os rótulos, a pista e o pareamento. Na condição pareada, só a pista do segundo bloco de 40 muda. A avaliação é diagnóstica e foi observada durante a análise. Reserve dados inéditos antes de fazer alegações finais.',
     """for mode in ['linear','clean','noisy','shortcut','paired']:
    run = train(mode, True)
    print(mode, 'época, perda de treino, acerto de avaliação')
    for frame in run['trace'][::5]:
        print(frame['epoch'], frame['train'][0], frame['evaluation'][1])"""),
    ('Inverta a preferência do agente mudando o desconto. Compare o gradiente da esperança com uma estimativa por amostragem em cinco sementes. O segundo valor de REINFORCE é uma recompensa observada individual.',
     """for gamma in [.2,.5,.8]:
    exact = policy(gamma, True)[-1][0]
    sampled = [reinforce(gamma, seed)[-1][0] for seed in range(5)]
    print(gamma, 'exato', exact, 'amostras', sampled)
    assert abs(exact-policy(gamma)[-1][0]) < 1e-10"""),
    ('Verifique uma cadeia externa de passos aritméticos. Identifique dois erros que se cancelam. Crie seu próprio contraexemplo. A validação se limita às regras explícitas deste problema.',
     """bad = verify(3, [2,-1,4], [6,4,8])
good = verify(3, [2,-1,4], [5,4,8])
assert bad['final'] and not bad['valid'] and good['valid']
print(bad, good)"""),
    ('Execute o relatório em PyTorch. No painel Arquivos do Colab, baixe jornada.json e importe-o no laboratório. Para comparar com o padrão, restaure primeiro os hiperparâmetros iniciais.', '')
]
for part, (instruction, check) in zip(parts, instructions, strict=True):
    title, body = part.split('\n', 1)
    append('markdown', '## '+title+'\n\n'+instruction)
    append('code', body)
    if check:
        append('code', check)

notebook = dict(cells=cells, metadata={'kernelspec': {'display_name':'Python 3', 'language':'python', 'name':'python3'}}, nbformat=4, nbformat_minor=4)
(root / 'jornada.ipynb').write_text(json.dumps(notebook, indent=1, ensure_ascii=False)+'\n')

# The practice notebook keeps each executable reference behind a disclosure.
cells.clear()
append('markdown', """# NeuralMath · Escreva a rede em PyTorch
Resolva em ordem com CPU. Em cada célula da sua solução, escreva a função pedida, execute e depois rode a célula de testes. Abra o gabarito apenas para comparar. O programa completo da jornada também está disponível para reproduzir a análise das cinco condições.""")
append('code', """import torch
from torch import nn
torch.manual_seed(17)
torch.set_num_threads(1)
rows = torch.tensor([[1.,1.,0.,0.],[-1.,1.,0.,1.],[1.,-1.,0.,1.],[-1.,-1.,0.,0.]])""")
exercises = [
    ('Recortar tensores','Escreva separar(lote) para retornar os dois tensores X e y. Use todas as linhas e preserve a última dimensão do alvo.',
     'Conte as colunas a partir de zero e termine a primeira fatia antes do índice 3.',
     'def separar(lote):\n    return lote[:, :3], lote[:, 3:]',
     """X, y = separar(rows)
assert X.shape == (4, 3) and y.shape == (4, 1)
assert torch.equal(torch.cat([X,y], dim=1),rows)
assert separar(rows[:2])[1].shape == (2,1)"""),
    ('Construir uma camada oculta','Escreva construir(largura) para retornar uma nn.Sequential de 3 entradas, uma camada oculta tanh com a largura solicitada e um logit de saída.',
     'A primeira matriz tem largura linhas e três colunas. A última transforma largura em uma única pontuação. A perda aplicará a sigmoide.',
     """def construir(largura):
    return nn.Sequential(nn.Linear(3, largura), nn.Tanh(), nn.Linear(largura, 1))""",
     """for h in (2,6):
    model = construir(h)
    assert isinstance(model[1],nn.Tanh)
    assert model(X).shape == y.shape
    assert sum(p.numel() for p in model.parameters()) == 5*h+1"""),
    ('Conferir o gradiente','Escreva gradiente(z, alvo) sem chamar autograd. Devolva a derivada da entropia cruzada binária média em relação aos logits z.',
     'A derivada individual é a probabilidade menos o alvo. A redução pela média divide pelo número de elementos.',
     """def gradiente(z, alvo):
    return (z.sigmoid() - alvo)/z.numel()""",
     """for n in [2,4]:
    z = model(X[:n])
    loss = nn.BCEWithLogitsLoss()(z,y[:n])
    exact, = torch.autograd.grad(loss,z)
    assert torch.allclose(gradiente(z,y[:n]),exact,atol=1e-6)"""),
    ('Treinar e avaliar','Escreva passo(modelo, otimizador, X, y) para executar uma atualização e devolver a perda anterior ao passo como float.',
     'Limpe os gradientes antes de chamar backward. Use a pontuação bruta. Devolva loss.item() para ler um número sem conservar o grafo.',
     """def passo(modelo, otimizador, X, y):
    otimizador.zero_grad()
    loss = nn.BCEWithLogitsLoss()(modelo(X), y)
    loss.backward()
    otimizador.step()
    return loss.item()""",
     """torch.manual_seed(17)
model = construir(6)
optimizer = torch.optim.SGD(model.parameters(),lr=.3)
losses = [passo(model,optimizer,X,y) for _ in range(400)]
assert isinstance(losses[0],float) and losses[-1] < losses[0]/4
assert torch.equal((model(X)>0).float(), y)
print('Perdas',losses[0],losses[-1])"""),
    ('Remover a pista espúria','Escreva parear(X,y) para duplicar cada exemplo com a pista da última coluna de X invertida. Preserve o lote de entrada. Retorne todas as originais seguidas pelas cópias e os alvos correspondentes.',
     'Uma cópia independente evita que a edição contamine os originais. Concatene ao longo do eixo das observações.',
     """def parear(X,y):
    other = X.clone()
    other[:, -1] *= -1
    return torch.cat([X,other]), torch.cat([y,y])""",
     """cue = X.clone()
cue[:,-1] = 2*y[:,0]-1
original = cue.clone()
paired, labels = parear(cue,y)
assert torch.equal(cue,original) and torch.equal(labels,torch.cat([y,y]))
assert torch.equal(paired[:4],cue) and torch.equal(paired[4:,:2],cue[:,:2])
assert torch.equal(paired[4:,-1], -cue[:,-1])"""),
    ('Treinar a política','Escreva retorno(theta, gamma) para calcular a recompensa média diferenciável quando parar dá 1 e caminhar dá −0,5 agora e 3 depois. A probabilidade de caminhar é a sigmoide de theta.',
     'Use as duas probabilidades complementares, preserve o tensor e aplique o desconto só à recompensa futura.',
     """def retorno(theta,gamma):
    p = theta.sigmoid()
    return (1-p) + p*(-.5+3*gamma)""",
     """for gamma in [.2,.5,.8]:
    theta = torch.tensor(0.,requires_grad=True)
    J = retorno(theta,gamma)
    J.backward()
    assert abs(theta.grad.item()-.25*(3*gamma-1.5))<1e-6"""),
]
for i, (name, task, hint, solution, test) in enumerate(exercises,1):
    append('markdown', f'## {i}. {name}\n\n{task}\n\n<details><summary>Dica</summary>\n\n{hint}\n\n</details>')
    append('code', '# Escreva sua função aqui e execute a célula antes de conferir.')
    append('code', test+"\nprint('Testes aprovados.')")
    append('markdown', '<details><summary>Gabarito comentado</summary>\n\n'+hint+'\n\n```python\n'+solution+'\n```\n\n</details>')
(root / 'pratica-pytorch.ipynb').write_text(json.dumps(notebook, indent=1, ensure_ascii=False)+'\n')
