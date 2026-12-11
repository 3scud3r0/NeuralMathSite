export const pythonExamples = {
  vetores: `from math import hypot, isclose

def dot(u, v):
    return sum(a * b for a, b in zip(u, v, strict=True))

def cosine(u, v):
    length = hypot(*u) * hypot(*v)
    return dot(u, v) / length if length else None

u, v = (3, 4), (1, 0)
print("L1:", sum(map(abs, u)), "L2:", hypot(*u))
print("Produto interno:", dot(u, v))
print("Cosseno:", cosine(u, v))
assert isclose(cosine(u, v), cosine((6, 8), v))
print("Duplicar a norma de u preservou o cosseno.")`,
  matrizes: `def apply(matrix, x):
    return [sum(a * b for a, b in zip(row, x, strict=True)) for row in matrix]

rotation = [[0, -1], [1, 0]]
shear = [[1, 2], [0, 1]]
point = [2, 1]
print("Rotação e depois cisalhamento:", apply(shear, apply(rotation, point)))
print("Cisalhamento e depois rotação:", apply(rotation, apply(shear, point)))

design = [[2, 1], [4, 3]]
weights, bias = [1, -1], 1
print("Previsão por linha da matriz de dados:",
      [apply([weights], row)[0] + bias for row in design])`,
  decomposicoes: `from math import isclose, sqrt

points = [(1, 1), (3, 3)]
center = tuple((a + b) / 2 for a, b in zip(*points))
centered = [(x - center[0], y - center[1]) for x, y in points]
for q in [(1, 0), (1 / sqrt(2), 1 / sqrt(2))]:
    scores = [x * q[0] + y * q[1] for x, y in centered]
    reconstructed = [(center[0] + z * q[0], center[1] + z * q[1]) for z in scores]
    variance = sum(z * z for z in scores) / len(scores)
    residual = sum((x-a)**2 + (y-b)**2
                   for (x, y), (a, b) in zip(points, reconstructed)) / len(points)
    print(f"q={q}  variância={variance:.3f}  resíduo={residual:.3f}")
    assert isclose(variance + residual, 2)`,
  calculo: `def loss(weight):
    return (weight * 2 - 4) ** 2

weight = 3
analytic = 2 * (weight * 2 - 4) * 2
for h in [0.1, 0.001, 1e-5]:
    check = (loss(weight + h) - loss(weight - h)) / (2 * h)
    print(f"h={h:g}  numérico={check:.8f}  analítico={analytic}")
step = 0.05
updated = weight - step * analytic
print("Perda antes e depois:", loss(weight), loss(updated))`,
  bayes: `def posterior(prevalence, sensitivity, false_positive_rate):
    sick_positive = prevalence * sensitivity
    healthy_positive = (1 - prevalence) * false_positive_rate
    evidence = sick_positive + healthy_positive
    return sick_positive / evidence if evidence else None

for prevalence in [0.01, 0.1, 0.5]:
    value = posterior(prevalence, 0.9, 0.05)
    print(f"Prevalência {prevalence:.0%} → posteriori {value:.2%}")`,
  verossimilhanca: `from math import exp, log

def cross_entropy(logits, target):
    maximum = max(logits)
    total = sum(exp(z - maximum) for z in logits)
    return log(total) + (maximum - logits[target])

for logits in [(0, 0), (1000, 1000), (1000, 1001)]:
    print(logits, "→", round(cross_entropy(logits, target=1), 6))
assert cross_entropy((0, 0), 1) == cross_entropy((1000, 1000), 1)`,
  generalizacao: `from statistics import mean

clean_target = 4
predictions = [1, 5]
center = mean(predictions)
bias2 = (center - clean_target) ** 2
variance = mean((p - center) ** 2 for p in predictions)
error = mean((p - clean_target) ** 2 for p in predictions)
print(f"{error:g} = {bias2:g} (viés²) + {variance:g} (variância)")

weights, grads, strength = [-2, 1], [0.5, 0.5], 0.1
print("Gradientes com L2:", [g + 2 * strength * w for w, g in zip(weights, grads)])`,
  camadas: `from math import exp

def softmax(logits):
    peak = max(logits)
    masses = [exp(z - peak) for z in logits]
    return [m / sum(masses) for m in masses]

x, weights, biases = [2, 1], [[1, -1], [0, 2]], [1, 0]
z = [sum(w * xi for w, xi in zip(row, x)) + bias
     for row, bias in zip(weights, biases)]
print("Logits:", z)
print("ReLU:", [max(0, value) for value in z])
print("Softmax:", softmax(z))`,
  backprop: `def forward(x, w, v):
    a = w * x
    return a, v * a

x, w, v, target = 2, 1, 3, 4
a, prediction = forward(x, w, v)
dy = prediction - target
dw, dv = dy * v * x, dy * a
print("Previsão:", prediction, "perda:", dy ** 2 / 2)
print("Analítico:", dw, dv)

def loss(w, v):
    return (forward(x, w, v)[1] - target) ** 2 / 2

h = 1e-4
print("Diferenças finitas:", (loss(w+h, v)-loss(w-h, v))/(2*h),
      (loss(w, v+h)-loss(w, v-h))/(2*h))`,
  otimizadores: `from math import sqrt

w, m, s = 1.0, 0.0, 0.0
beta1, beta2, rate, eps = 0.9, 0.99, 0.1, 1e-8
for t, g in enumerate([2, 4, -1], start=1):
    m = beta1 * m + (1 - beta1) * g
    s = beta2 * s + (1 - beta2) * g ** 2
    m_hat = m / (1 - beta1 ** t)
    s_hat = s / (1 - beta2 ** t)
    w -= rate * m_hat / (sqrt(s_hat) + eps)
    print(f"Passo {t}: w={w:.6f}, m̂={m_hat:.4f}, ŝ={s_hat:.4f}")`,
  cnns: `def correlate(image, kernel):
    rows = len(image) - len(kernel) + 1
    cols = len(image[0]) - len(kernel[0]) + 1
    return [[sum(value * image[r+i][c+j]
                 for i, row in enumerate(kernel) for j, value in enumerate(row))
             for c in range(cols)] for r in range(rows)]

pixels = [[1, 3, 2], [0, 1, 1], [0, 0, 1]]
edges = correlate(pixels, [[-1, 1]])
for row in edges:
    print(row)
print("Pooling do primeiro bloco 2×2:", max(max(row) for row in edges[:2]))`,
  sequencias: `from math import tanh

cell, derivative = 2.0, 1.0
forget, write, expose = 0.9, 0.25, 0.8
for t, candidate in enumerate([1, 0, 0], start=1):
    cell = forget * cell + write * candidate
    hidden = expose * tanh(cell)
    derivative *= forget
    print(f"t={t} célula={cell:.3f} saída={hidden:.3f} derivada direta={derivative:.3f}")`,
  atencao: `from math import exp, log, sqrt

query = (1,)
keys = [(0,), (log(3),)]
values = [2, 6]
scores = [sum(q * k for q, k in zip(query, key)) / sqrt(len(query)) for key in keys]
peak = max(scores)
exps = [exp(s - peak) for s in scores]
weights = [e / sum(exps) for e in exps]
context = sum(a * v for a, v in zip(weights, values))
print("Pesos:", weights)
print("Contexto:", context)`,
  latentes: `from math import log
from random import Random

rng = Random(18)
mu, sigma = 2, 0.5
prior_kl = (mu ** 2 + sigma ** 2 - 1 - log(sigma ** 2)) / 2
print(f"KL para a normal padrão: {prior_kl:.6f}")
for _ in range(3):
    noise = rng.gauss(0, 1)
    z = mu + sigma * noise
    print(f"ruído {noise:.3f} → código {z:.3f} → saída {2*z:.3f}")`,
  pesquisa: `from statistics import mean, stdev

seeds = [7, 8, 9]
control = [5, 4, 6]
intervention = [3, 5, 4]
deltas = [b - a for a, b in zip(control, intervention, strict=True)]
for seed, delta in zip(seeds, deltas):
    print(f"Semente {seed}: Δ={delta:+g}")
print(f"Média {mean(deltas):.3f}; desvio entre pares {stdev(deltas):.3f}")
print("Cada par usa uma única divisão; a média resume as diferenças.")`,
};
