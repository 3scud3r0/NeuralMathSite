import json
import unittest
from math import exp, log1p
from pathlib import Path

import attention
import builder
import journey


class AcademyTests(unittest.TestCase):
    def test_builder_backprop(self):
        row = [.5, -.1, 1]
        for activation in ['relu', 'tanh']:
            for hidden in [[], [4], [4, 3], [3, 2, 2]]:
                layers = builder.initialize([2, *hidden, 1], 7)
                # Avoid the non-differentiable ReLU kink at zero in the numerical check.
                for layer in layers:
                    for unit in layer:
                        unit[-1] = .137
                grad = builder.gradients(layers, row, activation)

                def loss():
                    _, z = builder.forward(layers, row, activation)
                    return log1p(exp(-z))

                for i, layer in enumerate(layers):
                    for j, unit in enumerate(layer):
                        for k, weight in enumerate(unit):
                            unit[k] = weight+1e-6
                            plus = loss()
                            unit[k] = weight-1e-6
                            minus = loss()
                            unit[k] = weight
                            self.assertAlmostEqual(grad[i][j][k], (plus-minus)/2e-6, places=7)

    def test_retrieval(self):
        trace = attention.train()
        self.assertAlmostEqual(trace[0]['accuracy'], 1/3)
        self.assertGreater(trace[-1]['accuracy'], .9)
        self.assertLess(trace[-1]['loss'], trace[0]['loss'])

    def test_policy_and_verifier(self):
        self.assertEqual(journey.policy(.5)[-1][0], .5)
        self.assertLess(journey.policy(.1)[-1][0], .5)
        self.assertGreater(journey.policy(.9)[-1][0], .5)
        self.assertEqual(journey.verify(3, [2, -1, 4], [6, 4, 8]),
                         dict(steps=[False, False, True], valid=False, final=True))

    def test_match_pytorch_reference(self):
        reference = json.loads((Path(__file__).parents[1]/'public/torch-reference.json').read_text())
        self.assertEqual(set(reference), {'linear', 'clean', 'noisy', 'shortcut', 'paired'})
        for mode, expected in reference.items():
            actual = journey.train(mode)
            self.assertEqual(actual['train'], expected['train'])
            self.assertEqual(actual['evaluation'], expected['evaluation'])
            for a, b in zip(actual['trace'], expected['trace'], strict=True):
                self.assertEqual(a['epoch'], b['epoch'])
                for u, v in zip(a['w'] + [a['v'], a['train'], a['evaluation']],
                                b['w'] + [b['v'], b['train'], b['evaluation']], strict=True):
                    for x, y in zip(u, v, strict=True):
                        self.assertAlmostEqual(x, y, places=9)
