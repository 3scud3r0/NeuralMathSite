import unittest

from grade import check
from research import Network, bce_from_logit, dataset, experiment, gradient_check


class ResearchTests(unittest.TestCase):
    def test_backward_matches_central_differences(self):
        rows, _, _ = dataset(7, 0.12)
        for activation in ('linear', 'tanh'):
            for objective in ('bce', 'mse'):
                with self.subTest(activation=activation, objective=objective):
                    network = Network(6, activation, 7)
                    original = network.params[:]
                    for row in rows[:6]:
                        self.assertLess(gradient_check(network, row, objective), 1e-8)
                    self.assertEqual(network.params, original)

    def test_splits_are_disjoint_and_ablation_is_reproducible(self):
        train, validation, test = dataset(7, 0.12)
        self.assertEqual(tuple(map(len, (train, validation, test))), (72, 24, 24))
        self.assertFalse(set(train) & (set(validation) | set(test)))
        self.assertFalse(set(validation) & set(test))
        for intervention in ('activation', 'loss'):
            with self.subTest(intervention=intervention):
                first = experiment(seed=7, epochs=10, intervention=intervention)
                self.assertEqual(first, experiment(seed=7, epochs=10, intervention=intervention))
                self.assertEqual([pair['seed'] for pair in first['pairs']], [7, 8, 9])

    def test_cross_entropy_is_stable_for_large_logits(self):
        self.assertEqual(bce_from_logit(1000, 1), 0)
        self.assertEqual(bce_from_logit(-1000, 0), 0)
        self.assertEqual(bce_from_logit(1000, 0), 1000)
        self.assertEqual(bce_from_logit(-1000, 1), 1000)

    def test_grader_evaluates_equivalent_expressions_and_rejects_calls(self):
        item = {'reference': 'a*b', 'cases': [{'a': 2, 'b': 3}, {'a': -1, 'b': .5}]}
        self.assertTrue(check({**item, 'answer': '(b * a)'})['correct'])
        self.assertFalse(check({**item, 'answer': 'a + b'})['correct'])
        self.assertFalse(check({**item, 'answer': '6'})['correct'])
        self.assertFalse(check({**item, 'answer': 'globals()'})['correct'])

    def test_grade_distinguishes_masks_from_scalar_answers(self):
        field = dict(reference='x[0]', cases=[{'x': [0]}, {'x': [1]}])
        self.assertIn('lógico', check(dict(field, answer='x[0]>0'))['why'])
        self.assertIn('Posição', check(dict(field, answer='x[1]'))['why'])
        self.assertTrue(check(dict(field, answer='1*(x[0]>0)'))['correct'])
        self.assertFalse(check(dict(field, answer='x[0]', cases=[]))['correct'])
