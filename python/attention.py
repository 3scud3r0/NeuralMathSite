"""Aprenda a recuperar um valor pela chave com uma cabeça de atenção."""
from itertools import permutations
from math import exp, log
from random import Random
import json


def softmax(scores):
    m = max(scores)
    values = [exp(s - m) for s in scores]
    return [v / sum(values) for v in values]


def example(rng, keys):
    order = list(keys)
    rng.shuffle(order)
    # Cada chave recebe uma cor diferente. A resposta depende do exemplo.
    colors = list(range(3))
    rng.shuffle(colors)
    query = rng.choice(order)
    return order, colors, query, colors[order.index(query)]


def forward(table, row):
    keys, colors, query, target = row
    attention = softmax([table[query][k] for k in keys])
    probs = [sum(a for a, color in zip(attention, colors) if color == c)
             for c in range(3)]
    return attention, probs


def evaluate(table, rows):
    loss = accuracy = 0
    for row in rows:
        _, probs = forward(table, row)
        loss -= log(probs[row[-1]])
        # Em caso de empate, use a acurácia esperada sob desempate uniforme.
        best = max(probs)
        if probs[row[-1]] == best:
            accuracy += 1 / probs.count(best)
    return loss / len(rows), accuracy / len(rows)


def train(steps=60, rate=.4, seed=11):
    rng = Random(seed)
    # Treino com duas chaves. Avaliação com três, em todas as ordens e cores.
    testing = [(keys, colors, q, colors[keys.index(q)])
               for keys in permutations(range(3))
               for colors in permutations(range(3)) for q in range(3)]
    scores = [[0.] * 3 for _ in range(3)]
    snapshots = []
    for step in range(steps+1):
        loss, accuracy = evaluate(scores, testing)
        snapshots.append(dict(table=[row[:] for row in scores], loss=loss, accuracy=accuracy))
        if step == steps:
            break
        row = example(rng, rng.sample(range(3), 2))
        keys, colors, query, target = row
        weights, _ = forward(scores, row)
        # Como cada cor ocorre no máximo uma vez, o alvo aponta para uma posição.
        for key, color, weight in zip(keys, colors, weights):
            derivative = weight - int(color == target)
            scores[query][key] -= rate * derivative
    return snapshots


if __name__ == '__main__':
    trace = train()
    for i in range(0, len(trace), 10):
        print(f"Passo {i:2d} | perda {trace[i]['loss']:.3f} | acertos {trace[i]['accuracy']:.1%}")
    result_json = json.dumps(trace)
