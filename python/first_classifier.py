
"""Perceptron de dois sinais em CPU. Execute com Python 3.10+ sem pacotes externos."""
TASK = "deslocada"
EPOCHS = 4
NOISE = 0


def shuffle(items, seed):
    # Copiar preserva o conjunto inicial em cada condição.
    order = items.copy()
    for i in range(len(order) - 1, 0, -1):
        seed = (seed * 48271) % 2147483647
        j = seed % (i + 1)
        order[i], order[j] = order[j], order[i]
    return order


def dataset(task, noise):
    grid = []
    for y in range(-4, 5):
        for x in range(-4, 5):
            if task == "xor":
                label = x * y < 0
            else:
                label = x + y >= (0 if task == "centro" else 3)
            grid.append((x, y, int(label)))
    points = shuffle(grid, 911)
    train, valid = points[:54], points[54:]
    # Inverter apenas etiquetas de treino mantém a avaliação limpa.
    for i in range(noise):
        x, y, label = train[i]
        train[i] = x, y, 1 - label
    return train, valid


def predict(weights, x, y):
    u, v, b = weights
    return int(u * x + v * y + b >= 0)


def fit(train, seed, epochs, bias):
    u = v = b = 0
    for epoch in range(1, epochs + 1):
        for x, y, label in shuffle(train, seed + epoch):
            error = label - predict((u, v, b), x, y)
            # O mesmo erro original alimenta os três parâmetros.
            u = u + error * x
            v = v + error * y
            if bias:
                b = b + error
    return u, v, b


def evaluate(weights, valid):
    return sum(predict(weights, x, y) == label for x, y, label in valid)


if __name__ == "__main__":
    assert predict((0, 0, 0), 1, -1) == 1
    assert fit([(2, 1, 0)], 7, 1, True) == (-2, -1, -1)
    train, valid = dataset(TASK, NOISE)
    assert not ({p[:2] for p in train} & {p[:2] for p in valid})
    majority = int(2 * sum(label for x, y, label in train) >= len(train))
    print("Maioria", majority, "acertos", sum(p[2] == majority for p in valid))
    print("Ordem | com viés | sem viés | diferença em 27")
    for seed in [7, 19, 31, 43, 59]:
        full = evaluate(fit(train, seed, EPOCHS, True), valid)
        ablated = evaluate(fit(train, seed, EPOCHS, False), valid)
        print(seed, full, ablated, full - ablated)
