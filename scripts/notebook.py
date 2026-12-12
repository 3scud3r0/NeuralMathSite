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
