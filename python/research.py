"""NeuralMath: experimento pareado com uma rede densa, sem frameworks.

Execute com Python 3.10+:
    python research.py
    python research.py --intervention loss --seed 17 --epochs 75 --json
"""
import argparse
import json
from math import cos, exp, isfinite, log1p, pi, sin, tanh
from random import Random
from statistics import mean, stdev


def sigmoid(z):
    """Use exponencial não positiva em ambos os ramos."""
    if z >= 0:
        return 1 / (1 + exp(-z))
    ez = exp(z)
    return ez / (1 + ez)


def bce_from_logit(z, y):
    return max(z, 0) - z * y + log1p(exp(-abs(z)))


def dataset(seed, noise, count=120):
    """Duas meias-luas. Divida antes de calcular qualquer estatística."""
    rng = Random(seed)
    points = []
    for i in range(count):
        label = i % 2
        angle = rng.uniform(0, pi)
        x, y = cos(angle), sin(angle)
        if label:
            x, y = 1 - x, .5 - y
        points.append((x + rng.gauss(0, noise), y + rng.gauss(0, noise), label))
    rng.shuffle(points)
    return points[:72], points[72:96], points[96:]


class Network:
    """Uma camada escondida e uma saída logística.

    Cada bloco de pesos ocultos guarda (w_x, w_y, b). Depois vêm os
    pesos de saída e um viés final. A variante afim tem o mesmo número
    de parâmetros, mas compõe transformações sem ativação não linear.
    """
    def __init__(self, width, activation, seed):
        self.width = width
        self.activation = activation
        rng = Random(seed)
        self.params = [rng.uniform(-.65, .65) for _ in range(4 * width + 1)]

    def forward(self, point):
        x, y = point[:2]
        w = self.params
        hidden = []
        for j in range(self.width):
            offset = 3 * j
            z = w[offset] * x + w[offset + 1] * y + w[offset + 2]
            hidden.append(tanh(z) if self.activation == 'tanh' else z)
        logit = w[-1] + sum(w[3 * self.width + j] * a for j, a in enumerate(hidden))
        return hidden, logit

    def loss_and_gradient(self, row, objective):
        x, y, target = row
        hidden, logit = self.forward(row)
        p = sigmoid(logit)
        dz = p - target
        if objective == 'mse':
            loss = .5 * dz ** 2
            dz *= p * (1 - p)
        else:
            loss = bce_from_logit(logit, target)
        gradient = [0.0] * len(self.params)
        for j, a in enumerate(hidden):
            out_index = 3 * self.width + j
            gradient[out_index] = dz * a
            dh = dz * self.params[out_index]
            da = 1 - a * a if self.activation == 'tanh' else 1
            local = dh * da
            gradient[3*j:3*j+3] = [local * x, local * y, local]
        gradient[-1] = dz
        return loss, gradient


def gradient_check(network, row, objective, step=1e-5):
    """Teste cada parâmetro sem atualizar os pesos do modelo."""
    _, analytical = network.loss_and_gradient(row, objective)
    worst = 0.0
    for j, exact in enumerate(analytical):
        original = network.params[j]
        try:
            network.params[j] = original + step
            plus, _ = network.loss_and_gradient(row, objective)
            network.params[j] = original - step
            minus, _ = network.loss_and_gradient(row, objective)
        finally:
            network.params[j] = original
        worst = max(worst, abs(exact - (plus - minus) / (2 * step)))
    return worst


def evaluate(network, data):
    logits = [(network.forward(row)[1], row[2]) for row in data]
    return {
        'bce': mean(bce_from_logit(z, y) for z, y in logits),
        'accuracy': mean(int((z >= 0) == bool(y)) for z, y in logits),
        'brier': mean((sigmoid(z) - y) ** 2 for z, y in logits),
    }


def train(split, *, activation, objective, width, seed, epochs, rate):
    training, validation, test = split
    network = Network(width, activation, seed)
    error = gradient_check(network, training[0], objective)
    trace = []
    best = (float('inf'), network.params[:], 0)
    rng = Random(seed + 10000)
    order = list(range(len(training)))

    def checkpoint(epoch):
        nonlocal best
        train_metrics = evaluate(network, training)
        val_metrics = evaluate(network, validation)
        trace.append([epoch, train_metrics['bce'], val_metrics['bce']])
        if val_metrics['bce'] < best[0]:
            best = (val_metrics['bce'], network.params[:], epoch)

    checkpoint(0)
    for epoch in range(1, epochs + 1):
        rng.shuffle(order)
        for start in range(0, len(order), 12):
            batch = order[start:start + 12]
            accumulated = [0.0] * len(network.params)
            for index in batch:
                _, gradient = network.loss_and_gradient(training[index], objective)
                for j, value in enumerate(gradient):
                    accumulated[j] += value
            network.params = [w - rate * g / len(batch)
                              for w, g in zip(network.params, accumulated)]
        if epoch % 5 == 0 or epoch == epochs:
            checkpoint(epoch)

    _, network.params, best_epoch = best
    return network, {
        'trace': trace, 'test': evaluate(network, test), 'epoch': best_epoch,
        'gradientError': error,
    }


def decision_grid(network, size=24):
    coords = [(column * 3.5 / (size - 1) - 1.25, row * 2.9 / (size - 1) - 1.15)
              for row in range(size) for column in range(size)]
    return [sigmoid(network.forward(point)[1]) for point in coords]


def experiment(seed=7, epochs=60, width=6, noise=.12, rate=.2, intervention='activation'):
    if not (1 <= seed <= 10000 and 5 <= epochs <= 150 and 2 <= width <= 16
            and 0 <= noise <= .6 and .01 <= rate <= .8):
        raise ValueError('Escolha parâmetros dentro dos intervalos do laboratório.')
    if intervention not in ('activation', 'loss'):
        raise ValueError('A intervenção deve ser activation ou loss.')

    treatments = [('linear', 'bce'), ('tanh', 'bce')] if intervention == 'activation' else [
        ('tanh', 'mse'), ('tanh', 'bce')]
    pairs = []
    charts = None
    for i in range(3):
        current_seed = seed + i
        split = dataset(current_seed, noise)
        arms = [train(split, activation=activation, objective=objective,
                      width=width, seed=current_seed, epochs=epochs, rate=rate)
                for activation, objective in treatments]
        stats = [measurements for _, measurements in arms]
        pairs.append({'seed': current_seed, 'arms': stats,
                      'delta': stats[1]['test']['bce'] - stats[0]['test']['bce']})
        if i == 0:
            charts = {'gridSize': 24, 'planes': [decision_grid(model) for model, _ in arms],
                      'test': split[2]}
    differences = [pair['delta'] for pair in pairs]
    assert all(isfinite(value) for value in differences), 'A execução divergiu.'
    return {'pairs': pairs, 'labels': [a + ' · ' + b.upper() for a, b in treatments],
            'meanDelta': mean(differences), 'sampleSD': stdev(differences), 'charts': charts}


def show(report):
    print('Δ = BCE teste da intervenção menos BCE teste do controle')
    for pair in report['pairs']:
        a, b = (arm['test']['bce'] for arm in pair['arms'])
        print(f"Semente {pair['seed']}: controle {a:.4f} | intervenção {b:.4f} | Δ {pair['delta']:+.4f}")
    print(f"Média de Δ {report['meanDelta']:+.4f} | desvio entre pares {report['sampleSD']:.4f}")


if 'config_json' in globals():
    report = experiment(**json.loads(config_json))
    show(report)
    result_json = json.dumps(report, allow_nan=False)
elif __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--seed', type=int, default=7)
    parser.add_argument('--epochs', type=int, default=60)
    parser.add_argument('--width', type=int, default=6)
    parser.add_argument('--noise', type=float, default=.12)
    parser.add_argument('--rate', type=float, default=.20)
    parser.add_argument('--intervention', choices=['activation', 'loss'], default='activation')
    parser.add_argument('--json', action='store_true', dest='output_json')
    arguments = vars(parser.parse_args())
    output_json = arguments.pop('output_json')
    report = experiment(**arguments)
    if output_json:
        print(json.dumps(report, allow_nan=False))
    else:
        show(report)
