"""Executado no worker local do editor, com um escopo novo a cada envio."""
import json
import math

task = json.loads(config_json)
student = {"__name__": "__main__"}
exec(compile(task["source"], "minha_solucao.py", "exec"), student)


def matches(value, expected):
    if isinstance(expected, list):
        return (isinstance(value, (tuple, list)) and len(value) == len(expected)
                and all(matches(v, e) for v, e in zip(value, expected)))
    return isinstance(value, (float, int)) and math.isclose(value, expected, abs_tol=1e-7)


passed = 0
for args, expected in task["cases"]:
    print("Entrada", args)
    actual = student[task["name"]](*args)
    if not matches(actual, expected):
        print("Resultado obtido", actual)
        print("Resultado esperado", expected)
        break
    passed += 1
    print("Correto", actual)

print("Cenários corretos", passed, "de", len(task["cases"]))
result_json = json.dumps({"passed": passed})
