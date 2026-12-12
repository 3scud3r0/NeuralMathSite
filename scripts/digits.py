"""Gera a cópia local e a base de PCA. Requer scikit-learn e NumPy somente na regeneração."""
import json
from pathlib import Path
import numpy as np
from sklearn.datasets import load_digits

X, y = load_digits(return_X_y=True)
rng = np.random.default_rng(491)
parts = [[], [], []]
for digit in range(10):
    group = rng.permutation(np.flatnonzero(y == digit))
    for dest, subset in zip(parts, [group[60:], group[:30], group[30:60]]):
        dest.extend(subset)
indices = np.concatenate([rng.permutation(s) for s in parts])
train = X[indices[:len(parts[0])]] / 16
mean = train.mean(axis=0)
_, values, vt = np.linalg.svd(train - mean, full_matrices=False)
# Sinais deterministas para a nuvem 3D.
vt *= np.sign(vt[np.arange(64), np.argmax(abs(vt), axis=1)])[:, None]
data = dict(labels=y[indices].tolist(), pixels=X[indices].astype(int).tolist(),
            sizes=list(map(len, parts)), mean=mean.round(12).tolist(),
            basis=vt.round(12).tolist(), ratios=((values**2)/(values**2).sum()).round(12).tolist())
Path(__file__).resolve().parents[1].joinpath("src/digits/samples.json").write_text(
    json.dumps(data, separators=(',', ':'))+'\n', encoding="utf8")
