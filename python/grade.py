"""Avalia expressões numéricas de um exercício sem executar comandos."""
import ast
import json
import math
import operator


BINARY = {
    ast.Add: operator.add, ast.Sub: operator.sub, ast.Mult: operator.mul,
    ast.Div: operator.truediv, ast.Pow: operator.pow,
}
UNARY = {ast.UAdd: operator.pos, ast.USub: operator.neg}
FUNCTIONS = {'log': math.log, 'log1p': math.log1p, 'exp': math.exp,
             'sqrt': math.sqrt, 'pow': math.pow}


def calculate(node, numbers):
    match node:
        case ast.Constant(value=value) if type(value) in (int, float) and abs(value) < 1e6:
            return value
        case ast.Name(id=name) if name in numbers:
            return numbers[name]
        case ast.Subscript(value=array, slice=index):
            position = calculate(index, numbers)
            if type(position) is not int:
                raise ValueError('O índice precisa ser inteiro.')
            return calculate(array, numbers)[position]
        case ast.UnaryOp(op=op, operand=value) if type(op) in UNARY:
            return UNARY[type(op)](calculate(value, numbers))
        case ast.BinOp(left=left, op=op, right=right) if type(op) in BINARY:
            a, b = calculate(left, numbers), calculate(right, numbers)
            if isinstance(op, ast.Pow) and abs(b) > 200:
                raise ValueError('O expoente está fora do intervalo deste exercício.')
            return BINARY[type(op)](a, b)
        case ast.Call(func=ast.Attribute(value=ast.Name(id='math'), attr=name), args=args, keywords=[]) if name in FUNCTIONS:
            return FUNCTIONS[name](*(calculate(arg, numbers) for arg in args))
        case _:
            raise ValueError('Use as variáveis do trecho, índices e operações numéricas.')


def run(expression, cases):
    expression = expression.strip()
    if len(expression) > 180:
        raise ValueError('Use uma expressão curta.')
    tree = ast.parse(expression, mode='eval').body
    return [calculate(tree, case) for case in cases]


def check(item):
    try:
        observed = run(item['answer'], item['cases'])
        reference = run(item['reference'], item['cases'])
        correct = all(math.isclose(a, b, abs_tol=1e-9, rel_tol=1e-8)
                      for a, b in zip(observed, reference, strict=True))
        return {'correct': correct}
    except SyntaxError:
        return {'correct': False, 'why': 'A expressão não é sintaxe Python válida.'}
    except (TypeError, ValueError, ArithmeticError, IndexError, RecursionError):
        return {'correct': False, 'why': 'A expressão não retornou um número em todos os casos.'}


if 'config_json' in globals():
    config = json.loads(config_json)
    result_json = json.dumps([check(field) for field in config['fields']])
