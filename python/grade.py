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
             'sqrt': math.sqrt, 'pow': math.pow, 'log2': math.log2}
BUILTINS = {'abs': abs, 'min': min, 'max': max}
COMPARE = {ast.Gt: operator.gt, ast.GtE: operator.ge, ast.Lt: operator.lt,
           ast.LtE: operator.le, ast.Eq: operator.eq, ast.NotEq: operator.ne}


def scalar(value):
    if not isinstance(value, (int, float)) or not math.isfinite(value):
        raise ValueError('Use um número real finito.')
    return value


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
            a, b = scalar(calculate(left, numbers)), scalar(calculate(right, numbers))
            if isinstance(op, ast.Pow) and abs(b) > 200:
                raise ValueError('O expoente está fora do intervalo deste exercício.')
            return scalar(BINARY[type(op)](a, b))
        case ast.Attribute(value=ast.Name(id='math'), attr='pi'):
            return math.pi
        case ast.Compare(left=left, ops=[op], comparators=[right]) if type(op) in COMPARE:
            return COMPARE[type(op)](scalar(calculate(left, numbers)), scalar(calculate(right, numbers)))
        case ast.Call(func=ast.Name(id=name), args=args, keywords=[]) if name in BUILTINS:
            return BUILTINS[name](*(scalar(calculate(arg, numbers)) for arg in args))
        case ast.Call(func=ast.Attribute(value=ast.Name(id='math'), attr=name), args=args, keywords=[]) if name in FUNCTIONS:
            return FUNCTIONS[name](*(calculate(arg, numbers) for arg in args))
        case _:
            raise ValueError('Use as variáveis do trecho, índices e operações numéricas.')


def check(item):
    try:
        answer = item['answer'].strip()
        if len(answer) > 180:
            return {'correct': False, 'why': 'Use no máximo 180 caracteres.'}
        tree = ast.parse(answer, mode='eval').body
        reference = ast.parse(item['reference'], mode='eval').body
        if not item.get('cases'):
            return {'correct': False, 'why': 'Nenhum caso de avaliação disponível.'}
        for case in item['cases']:
            expected = scalar(calculate(reference, case))
            failure = {'correct': False, 'case': case, 'expected': expected}
            try:
                actual = scalar(calculate(tree, case))
                # As comparações continuam válidas como máscaras dentro de produtos.
                if type(actual) is bool and type(expected) is not bool:
                    return {**failure, 'why': 'A comparação retorna um valor lógico. Falta calcular a quantidade numérica.'}
            except IndexError:
                return {**failure, 'why': 'Posição inexistente. Confira o comprimento da lista e o índice inicial zero.'}
            except ZeroDivisionError:
                return {**failure, 'why': 'O denominador ficou igual a zero.'}
            except (TypeError, ValueError, ArithmeticError, RecursionError):
                return {**failure, 'why': 'Revise as variáveis, operações permitidas e o domínio das funções.'}
            if not math.isclose(actual, expected, abs_tol=1e-9, rel_tol=1e-8):
                return {**failure, 'actual': actual}
        return {'correct': True}
    except (SyntaxError, ValueError, RecursionError):
        return {'correct': False, 'why': 'A expressão não é sintaxe Python válida.'}


if 'config_json' in globals():
    config = json.loads(config_json)
    result_json = json.dumps([check(field) for field in config['fields']])
