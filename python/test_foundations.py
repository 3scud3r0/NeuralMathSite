import sys
import unittest

from foundation_runner import run


class TraceTest(unittest.TestCase):
    def execute(self, body):
        return run(dict(args=['a'], source='def resolver(a):\n    ' + body,
                        sample=[3], cases=[[[0], 0], [[5], 10]]))

    def test_loop_and_context(self):
        trace = sys.gettrace()
        r = self.execute('s = 0\n    for i in range(a):\n        s = s + 2\n    return s')
        self.assertIs(trace, sys.gettrace())
        self.assertEqual(r['passed'], 2)
        steps = [s for s in r['steps'] if s['line'] == 4]
        self.assertEqual([s['before']['s']['value'] for s in steps], [0, 2, 4])
        self.assertEqual([s['after']['s']['value'] for s in steps], [2, 4, 6])

    def test_fail_closed_on_out_of_scope_programs(self):
        for body in ('import math', 'return print(a)', 'return a.real', 'return "três"',
                     'return [a]', 'return _number(a)', 'while True:\n        a += 1'):
            with self.assertRaises(ValueError):
                self.execute(body)

    def test_domain_and_budgets(self):
        for body, message in [('return 1/0', 'ZeroDivisionError'), ('return 2**500', 'Expoente'),
                              ('return a > 0', 'número real'), ('return exp(1000)', 'OverflowError'),
                              ('for i in range(500):\n        a = a + 1\n    return a', '120')]:
            self.assertIn(message, self.execute(body)['error'])

    def test_dimension_rejection_is_explicit(self):
        def check(body):
            return run(dict(source='def resolver(x, w):\n    ' + body, args=['x', 'w'],
                            sample=[[2], [3]], cases=[[[[2], [3]], 6], [[[2], []], 'ValueError']]))
        self.assertEqual(check('if len(x) != len(w):\n        raise ValueError()\n    return x[0]*w[0]')['passed'], 2)
        self.assertEqual(check('return 6')['passed'], 1)
        self.assertIn('IndexError', check('return x[0]*w[0]')['error'])
        self.assertIn('ValueError', check('raise ValueError()')['error'])
        for code in ['raise Exception()', 'raise ValueError(2)', 'return ValueError()', 'raise']:
            with self.assertRaises(ValueError):
                check(code)
