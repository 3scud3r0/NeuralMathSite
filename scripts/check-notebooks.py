"""Execute only the four reviewed repository notebooks. Use a disposable working directory."""
import json
import os
from pathlib import Path
from tempfile import TemporaryDirectory

import torch


ROOT = Path(__file__).resolve().parents[1]


def check(name):
    cells = json.loads((ROOT / name).read_text(encoding="utf8"))["cells"]
    env = {"__name__": "__main__"}
    used = 0
    for i, cell in enumerate(cells):
        if cell["cell_type"] != "code":
            continue
        source = "".join(cell["source"])
        if name == "pratica-pytorch.ipynb" and source.startswith("# Escreva"):
            answer = "".join(cells[i+2]["source"])
            source = answer.split("```python\n")[1].split("```")[0]
            used += 1
        exec(compile(source, f"{name}#{i + 1}", "exec"), env)
    if name == "pratica-pytorch.ipynb":
        assert used == 6
    print("Executado", name, "com", used, "gabaritos")


if __name__ == "__main__":
    print("PyTorch", torch.__version__)
    initial = Path.cwd()
    with TemporaryDirectory() as folder:
        try:
            os.chdir(folder)
            for file in ("digitos.ipynb", "jornada.ipynb", "pratica-pytorch.ipynb", "transformer.ipynb"):
                check(file)
        finally:
            os.chdir(initial)
