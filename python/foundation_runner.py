"""Funções escalares dos primeiros passos. Executa em Worker descartável.
A validação reduz a superfície do exercício, sem constituir uma sandbox de segurança.
"""
import ast
import json
import math

ALLOWED = (ast.Module, ast.FunctionDef, ast.arguments, ast.arg, ast.Return, ast.Assign,
           ast.Name, ast.Load, ast.Store, ast.Constant, ast.BinOp, ast.UnaryOp,
           ast.Add, ast.Sub, ast.Mult, ast.Div, ast.FloorDiv, ast.Mod, ast.Pow,
           ast.USub, ast.UAdd, ast.Call, ast.If, ast.Compare, ast.Eq, ast.NotEq,
           ast.Lt, ast.Gt, ast.LtE, ast.GtE, ast.For, ast.Subscript, ast.Raise)
FUNCTIONS = dict(len=len, min=min, max=max, exp=math.exp, abs=abs, range=range)


def numeric(n):
    if type(n) not in (int, float) or abs(n) > 1e100 or not math.isfinite(n):
        raise ValueError("O resultado deve ser um número real finito de magnitude até 10¹⁰⁰.")
    return n


def bounded_power(a, b):
    if abs(numeric(b)) > 100:
        raise ValueError("Expoente fora do orçamento deste laboratório.")
    return numeric(numeric(a) ** b)


def validate(tree, names):
    if len(tree.body) != 1 or type(tree.body[0]) is not ast.FunctionDef:
        raise ValueError("Escreva apenas a função resolver.")
    f = tree.body[0]
    if (f.name != "resolver" or f.decorator_list or f.returns or f.args.defaults
            or f.args.vararg or f.args.kwarg or f.args.kwonlyargs or f.args.posonlyargs
            or getattr(f, "type_params", None) or any(a.annotation for a in f.args.args)
            or [a.arg for a in f.args.args] != names):
        raise ValueError("Mantenha a primeira linha do modelo.")
    if len(list(ast.walk(tree))) > 240:
        raise ValueError("Use até 240 elementos de sintaxe.")
    # A única exceção admitida é a recusa explícita de uma entrada.
    raises = set()
    for node in ast.walk(tree):
        if isinstance(node, ast.Raise):
            call = node.exc
            if (node.cause or not isinstance(call, ast.Call) or not isinstance(call.func, ast.Name)
                    or call.func.id != 'ValueError' or call.args or call.keywords):
                raise ValueError("Use apenas raise ValueError() para rejeitar dimensões inválidas.")
            raises.add(call)
    for n in ast.walk(tree):
        if not isinstance(n, ALLOWED) or (isinstance(n, ast.FunctionDef) and n is not f):
            raise ValueError("Operação fora do subconjunto didático na linha " + str(getattr(n, "lineno", "?")))
        if isinstance(n, ast.Name) and n.id.startswith("_"):
            raise ValueError("Use nomes sem sublinhado inicial.")
        if isinstance(n, ast.Constant):
            numeric(n.value)
        if isinstance(n, ast.Call) and n not in raises and (not isinstance(n.func, ast.Name) or n.func.id not in FUNCTIONS):
            raise ValueError("Chamadas permitidas neste exercício incluem len, range, abs, min, max e exp.")
        if isinstance(n, ast.Assign) and (len(n.targets) != 1 or not isinstance(n.targets[0], ast.Name)):
            raise ValueError("Atribua um único nome por vez.")
        if isinstance(n, ast.For) and not isinstance(n.target, ast.Name):
            raise ValueError("Use um único nome no laço.")


class Budget(ast.NodeTransformer):
    def visit_BinOp(self, node):
        self.generic_visit(node)
        # Só escalares entram em aritmética. Impede repetir listas por multiplicação.
        def checked(x):
            return ast.Call(ast.Name("_number", ast.Load()), [x], [])
        if isinstance(node.op, ast.Pow):
            return ast.copy_location(ast.Call(ast.Name("_power", ast.Load()), [node.left, node.right], []), node)
        node.left, node.right = checked(node.left), checked(node.right)
        return ast.copy_location(checked(node), node)


class RejectedInput(ValueError):
    """Distingue recusa do aluno de erros do avaliador e do interpretador."""


def run(config):
    import sys
    tree = ast.parse(config['source'])
    validate(tree, config['args'])
    code = compile(ast.fix_missing_locations(Budget().visit(tree)), "passos.py", "exec")
    env = dict(__builtins__={}, ValueError=RejectedInput, **FUNCTIONS, _number=numeric, _power=bounded_power)
    exec(code, env)
    result = dict(steps=[], passed=0, total=len(config['cases']))
    current = None

    def snapshot(frame):
        return {k: {"type": type(v).__name__, "value": v if type(v) in (int, float, list, bool) else str(v)[:80]}
                for k, v in frame.f_locals.items()}

    def trace(frame, event, arg):
        nonlocal current, count
        if frame.f_code.co_filename != 'passos.py':
            return None
        if event == 'line':
            count += 1
            if count > 120:
                raise ValueError("Limite de 120 instruções. Confira o tamanho do laço.")
        if index == 0 and event in ('line', 'return', 'exception'):
            if current is not None:
                current['after'] = snapshot(frame)
            if event == 'line':
                current = dict(line=frame.f_lineno, before=snapshot(frame))
                result['steps'].append(current)
            elif event == 'return' and current is not None:
                current['output'] = arg if type(arg) in (int, float) else None
        return trace

    for index, (args, target) in enumerate([[config["sample"], None], *config["cases"]]):
        count = 0
        old_trace = sys.gettrace()
        try:
            sys.settrace(trace)
            actual = numeric(env["resolver"](*args))
        except Exception as exc:
            if index and target == 'ValueError' and type(exc) is RejectedInput:
                result["passed"] += 1
                continue
            result["error"] = ("ValueError · entrada recusada pela função."
                               if type(exc) is RejectedInput else f"{type(exc).__name__} · {exc}")
            result["input"] = args
            break
        finally:
            sys.settrace(old_trace)
        if index == 0:
            result["value"] = actual
        elif target == 'ValueError':
            result.update(input=args, actual=actual, expected=target)
            break
        elif not math.isclose(actual, target, rel_tol=1e-8, abs_tol=1e-10):
            result.update(input=args, actual=actual, expected=target)
            break
        else:
            result["passed"] += 1
    return result


if "config_json" in globals():
    try:
        result_json = json.dumps(run(json.loads(config_json)), allow_nan=False)
    except (SyntaxError, ValueError, TypeError, ArithmeticError, RecursionError) as error:
        result_json = json.dumps({"error": str(error), "steps": []})
