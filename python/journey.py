"""Rede de três entradas. Rode com Python 3.10+ e PyTorch, ou só com Python."""
# %% 1. Dados, rótulos e sinais espúrios
from math import exp, log1p, tanh
from random import Random
import json

SEED = 17
WIDTH = 6
RATE = 0.3
EPOCHS = 100
DISCOUNT = 0.8


def samples(seed, count, mode):
    rng = Random(seed)
    rows = []
    for i in range(count):
        # Os quatro quadrantes aparecem com a mesma frequência.
        x = rng.uniform(.25, 1) * (1 if i % 2 else -1)
        y = rng.uniform(.25, 1) * (1 if i % 4 < 2 else -1)
        target = int(x*y < 0)
        cue = 2*target - 1
        if mode == 'random':
            cue = rng.choice([-1, 1])
        if mode == 'reverse':
            cue = -cue
        if mode in ('clean', 'linear', 'noisy'):
            cue = 0
        if mode == 'noisy' and i % 5 == 0:
            target = 1 - target
        rows.append([x, y, cue, target])
    return rows


def data(mode):
    if mode in ('paired','shortcut'):
        # Cada par compartilha x, y e alvo. Só a pista troca de sinal.
        train = samples(SEED, 40, 'shortcut') + samples(SEED, 40, 'reverse' if mode == 'paired' else 'shortcut')
    else:
        train = samples(SEED, 80, mode)
    test = samples(SEED+1, 40, 'reverse' if mode in ('shortcut', 'paired') else 'clean')
    return train, test


# %% 2. Pesos e passagem direta
def initial():
    rng = Random(SEED+2)
    return [[rng.uniform(-.8, .8) for _ in range(4)] for _ in range(WIDTH)], [
        rng.uniform(-.8, .8) for _ in range(WIDTH+1)]


def predict(row, weights, linear):
    w, v = weights
    inputs = row[:3] + [1.]
    z = [sum(a*b for a, b in zip(inputs, unit)) for unit in w]
    hidden = z if linear else [tanh(a) for a in z]
    score = sum(a*b for a, b in zip(hidden+[1.], v))
    return hidden, score


def probability(z):
    return 1/(1+exp(-z)) if z >= 0 else exp(z)/(1+exp(z))


def metrics(rows, weights, linear):
    loss, hits = 0., 0
    for row in rows:
        _, z = predict(row, weights, linear)
        loss += max(0., z) - row[3]*z + log1p(exp(-abs(z)))
        hits += int((z >= 0) == row[3])
    return [loss/len(rows), hits/len(rows)]


# %% 3. Derivadas explícitas e SGD
def manual_step(batch, weights, linear):
    w, v = weights
    dw = [[0.] * 4 for _ in w]
    dv = [0.] * len(v)
    for row in batch:
        h, z = predict(row, weights, linear)
        error = (probability(z) - row[3]) / len(batch)
        dv[-1] += error
        for j, a in enumerate(h):
            dv[j] += error * a
            local = error * v[j] * (1 if linear else 1-a*a)
            for k, value in enumerate(row[:3]+[1.]):
                dw[j][k] += local*value
    for j in range(len(w)):
        for k in range(4):
            w[j][k] -= RATE * dw[j][k]
    for j in range(len(v)):
        v[j] -= RATE * dv[j]
    return dw, dv


# %% 4. A mesma rede em PyTorch
def torch_stepper(weights, linear):
    import torch
    from torch import nn
    torch.set_num_threads(1)
    model = nn.Sequential(nn.Linear(3, WIDTH), nn.Identity() if linear else nn.Tanh(),
                          nn.Linear(WIDTH, 1)).double()

    # Copie exatamente os parâmetros do modelo manual para isolar a implementação.
    with torch.no_grad():
        first = torch.tensor(weights[0], dtype=torch.float64)
        last = torch.tensor(weights[1], dtype=torch.float64)
        model[0].weight.copy_(first[:, :3])
        model[0].bias.copy_(first[:, 3])
        model[2].weight.copy_(last[:-1].reshape(1, -1))
        model[2].bias.copy_(last[-1:])
    optimizer = torch.optim.SGD(model.parameters(), lr=RATE)
    criterion = nn.BCEWithLogitsLoss()

    def step(batch, weights, linear):
        table = torch.tensor(batch, dtype=torch.float64)
        X, y = table[:, :3], table[:, 3:]
        optimizer.zero_grad()
        logits = model(X)
        assert logits.shape == y.shape
        loss = criterion(logits, y)
        loss.backward()
        dw = torch.cat([model[0].weight.grad, model[0].bias.grad[:, None]], dim=1)
        dv = torch.cat([model[2].weight.grad.flatten(), model[2].bias.grad])
        optimizer.step()
        with torch.no_grad():
            weights[0][:] = torch.cat([model[0].weight, model[0].bias[:, None]], 1).tolist()
            weights[1][:] = torch.cat([model[2].weight.flatten(), model[2].bias]).tolist()
        return dw.tolist(), dv.tolist()
    return step


# %% 5. Treino e diagnóstico
def train(mode, torch_engine=False):
    train_rows, test_rows = data(mode)
    linear = mode == 'linear'
    weights = initial()
    step = torch_stepper(weights, linear) if torch_engine else manual_step
    order = train_rows[:]
    rng = Random(SEED+3)
    trace = []
    for epoch in range(EPOCHS+1):
        if epoch % 10 == 0 or epoch == EPOCHS:
            trace.append(dict(epoch=epoch, train=metrics(train_rows, weights, linear),
                              evaluation=metrics(test_rows, weights, linear),
                              w=[unit[:] for unit in weights[0]], v=weights[1][:]))
        if epoch == EPOCHS:
            break
        rng.shuffle(order)
        for i in range(0, len(order), 8):
            step(order[i:i+8], weights, linear)
    return dict(train=train_rows, evaluation=test_rows, trace=trace)


# %% 6. Aprendizado por reforço com duas ações
def policy(discount, torch_engine=False):
    # Gradiente exato por enumeração. Compare com o estimador amostral abaixo.
    theta = 0.
    if torch_engine:
        import torch
        theta = torch.tensor(0., dtype=torch.float64, requires_grad=True)
    history = []
    for _ in range(41):
        p = theta.sigmoid() if torch_engine else probability(theta)
        reward = (1-p) + p*(-.5 + discount*3)
        if torch_engine:
            history.append([p.item(), reward.item()])
            (-reward).backward()
            with torch.no_grad():
                theta -= .5 * theta.grad
                theta.grad = None
        else:
            history.append([p, reward])
            theta += .5 * p*(1-p)*(3*discount-1.5)
    return history


def reinforce(discount, seed=17):
    # REINFORCE observa apenas a recompensa da ação sorteada.
    rng = Random(seed)
    theta = 0.
    trace = []
    for _ in range(41):
        p = probability(theta)
        walk = int(rng.random() < p)
        reward = -.5 + discount*3 if walk else 1.
        trace.append([p, reward])
        theta += .5 * reward * (walk-p)
    return trace


# %% 7. Cadeias de raciocínio verificáveis
def verify(start, operations, claims):
    if len(operations) != len(claims) or not claims:
        raise ValueError('Forneça exatamente um resultado por operação.')
    expected, previous = start, start
    checks = []
    for increment, claim in zip(operations, claims):
        expected += increment
        checks.append(previous + increment == claim)
        previous = claim
    return dict(steps=checks, final=expected == claims[-1], valid=all(checks))


# %% 8. Executar e exportar
if 'config_json' in globals():
    config = json.loads(config_json)
    result_json = json.dumps(train(config['mode']))
elif __name__ == '__main__':
    import importlib.util
    use_torch = importlib.util.find_spec('torch') is not None
    print('Motor:', 'PyTorch' if use_torch else 'Python manual')
    modes = ['linear', 'clean', 'noisy', 'shortcut', 'paired']
    report = {mode: train(mode, use_torch) for mode in modes}
    for mode, run in report.items():
        last = run['trace'][-1]
        print(mode, 'treino', last['train'], 'avaliação', last['evaluation'])
    print('Política exata', policy(DISCOUNT, use_torch)[-1])
    print('REINFORCE', reinforce(DISCOUNT)[-1])
    print(verify(3, [2, -1, 4], [6, 4, 8]))
    with open('jornada.json', 'w', encoding='utf-8') as stream:
        json.dump(report, stream, allow_nan=False)
