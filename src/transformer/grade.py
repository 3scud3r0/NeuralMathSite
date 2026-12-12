"""Verifica saídas e a preservação das entradas das funções de laboratório."""
import copy
import json
import math

config = json.loads(config_json)
env = {"__name__": "__main__"}
exec(compile(config["source"], "minha_solucao.py", "exec"), env)


def equal(value, expected):
    if isinstance(expected, list):
        return (isinstance(value, (list, tuple)) and len(value) == len(expected)
                and all(equal(x, y) for x, y in zip(value, expected)))
    return isinstance(value, (float, int)) and math.isclose(expected, value, abs_tol=1e-8)


passed = 0
for original, expected in config["cases"]:
    args = copy.deepcopy(original)
    print("Entrada", args)
    result = env[config["name"]](*args)
    if not equal(result, expected):
        print("Sua saída", result)
        print("Esperado", expected)
        break
    if config["name"] == "restaurar":
        result[0][0] += 5
        result[args[2]][0] += 10
        if args != original:
            print("Alterar uma linha da saída também mudou uma das entradas.")
            print("Verifique quais listas ficaram compartilhadas.")
            break
    passed += 1
    print("Correto", expected)
print("Acertos", passed, "de", len(config["cases"]))
result_json = json.dumps({"passed": passed})
