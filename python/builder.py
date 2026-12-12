"""Classificador binário de duas entradas. Execute com Python 3.10 ou superior."""
import json
from math import exp, log1p, sqrt, tanh
from random import Random


def sigmoid(z):
    if z >= 0:
        return 1 / (1 + exp(-z))
    return exp(z) / (1 + exp(z))


def initialize(widths, seed):
    """Uma matriz por camada. A última coluna de cada matriz guarda os vieses."""
    rng = Random(seed)
    layers = []
    for inputs, outputs in zip(widths, widths[1:]):
        bound = sqrt(6 / (inputs + outputs))
        layers.append([[rng.uniform(-bound, bound) for _ in range(inputs)] + [0.]
                       for _ in range(outputs)])
    return layers


def forward(layers, point, activation):
    """Guarde os sinais intermediários para reutilizar na volta."""
    states = [list(point[:2])]
    for index, layer in enumerate(layers):
        inputs = states[-1] + [1]
        z = [sum(w*x for w, x in zip(row, inputs, strict=True)) for row in layer]
        if index == len(layers)-1:
            states.append([sigmoid(z[0])])
        elif activation == 'relu':
            states.append([max(0., value) for value in z])
        else:
            states.append([tanh(value) for value in z])
    return states, z[0]


def gradients(layers, row, activation):
    """Para entropia cruzada com sigmoide, dL/dz na saída é p menos o alvo."""
    states, _ = forward(layers, row, activation)
    delta = [states[-1][0] - row[2]]
    result = [None] * len(layers)
    for i in reversed(range(len(layers))):
        # Para cada peso, multiplique o sinal de erro pela entrada correspondente.
        result[i] = [[error * x for x in states[i] + [1]] for error in delta]
        if i > 0:
            # A soma percorre todas as conexões que saem do neurônio anterior.
            previous = []
            for j, a in enumerate(states[i]):
                signal = sum(weights[j] * d for weights, d in zip(layers[i], delta))
                slope = float(a > 0) if activation == 'relu' else 1 - a*a
                previous.append(signal * slope)
            delta = previous
    return result


def train(points, hidden, activation, rate, epochs, seed=17):
    """SGD em minilotes. Salve os pesos para reproduzir o caminho do treino."""
    layers = initialize([2, *hidden, 1], seed)
    history = []
    order = list(points)
    rng = Random(seed+1)
    for epoch in range(epochs+1):
        if epoch % max(1, epochs//20) == 0 or epoch == epochs:
            scores = [(forward(layers, p, activation)[1], p[2]) for p in points]
            loss = sum(max(z, 0) - z*y + log1p(exp(-abs(z))) for z, y in scores)
            hits = sum((z >= 0) == bool(y) for z, y in scores)
            history.append(dict(epoch=epoch, loss=loss/len(points), accuracy=hits/len(points),
                                layers=[[row[:] for row in layer] for layer in layers]))
        if epoch == epochs:
            break
        rng.shuffle(order)
        for start in range(0, len(points), 8):
            batch = order[start:start+8]
            changes = [gradients(layers, point, activation) for point in batch]
            for i, layer in enumerate(layers):
                for j, row in enumerate(layer):
                    for k in range(len(row)):
                        mean_gradient = sum(change[i][j][k] for change in changes)/len(batch)
                        row[k] -= rate * mean_gradient
    return history


if __name__ == '__main__':
    # O construtor substitui esta configuração pelos exemplos e ajustes escolhidos.
    config = dict(points=[[-1,-1,0], [-1,1,1], [1,-1,1], [1,1,0]],
                  hidden=[6], activation='tanh', rate=.2, epochs=100)
    history = train(**config)
    for frame in history:
        print(f"Época {frame['epoch']:3d} | perda {frame['loss']:.4f} | acertos {frame['accuracy']:.1%}")
    model = dict(activation=config['activation'], layers=history[-1]['layers'])
    print('P(classe 1) na origem =', forward(model['layers'], [0, 0], model['activation'])[0][-1][0])
    result_json = json.dumps(history, allow_nan=False)
