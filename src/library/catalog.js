import mml from './mml.js';
import esl from './esl.js';
import prml from './prml.js';
import dl from './dl.js';

export const books = [
  {
    id: 'mml',
    name: 'Mathematics for Machine Learning',
    author: 'M. P. Deisenroth, A. A. Faisal e C. S. Ong',
    edition: '2020',
    url: 'https://mml-book.github.io/',
    parts: { 1: 'Fundamentos matemáticos', 8: 'Problemas centrais de aprendizado' },
    chapters: mml,
  },
  {
    id: 'esl',
    name: 'The Elements of Statistical Learning',
    author: 'T. Hastie, R. Tibshirani e J. Friedman',
    edition: '2ª edição',
    url: 'https://hastie.su.domains/ElemStatLearn/',
    parts: {
      1: 'Decisão e modelos lineares',
      5: 'Flexibilidade e inferência',
      9: 'Árvores, redes e métodos locais',
      14: 'Estrutura, conjuntos e alta dimensão',
    },
    chapters: esl,
  },
  {
    id: 'prml',
    name: 'Pattern Recognition and Machine Learning',
    author: 'Christopher M. Bishop',
    edition: '2006',
    url: 'https://www.microsoft.com/en-us/research/publication/pattern-recognition-machine-learning/',
    parts: {
      1: 'Probabilidade e modelos lineares',
      5: 'Redes, kernels e grafos',
      9: 'Inferência e variáveis latentes',
      15: 'Apêndices',
    },
    chapters: prml,
  },
  {
    id: 'dl',
    name: 'Deep Learning',
    author: 'I. Goodfellow, Y. Bengio e A. Courville',
    edition: '2016',
    url: 'https://www.deeplearningbook.org/',
    parts: {
      1: 'Introdução',
      2: 'Matemática aplicada',
      6: 'Redes profundas na prática',
      13: 'Pesquisa em aprendizado profundo',
    },
    chapters: dl,
  },
];
export const chapters = books.flatMap((book) =>
  book.chapters.map((ch, i) => ({
    ...ch,
    book,
    index: i,
    id: book.id + '-' + (i + 1),
    number: book.id === 'prml' && i >= 14 ? 'Apêndice ' + 'ABCDE'[i - 14] : 'Capítulo ' + (i + 1),
  })),
);
export const readingPaths = [
  [
    'Uma direção pode resumir dados?',
    'Compare erro de projeção, fatores não observados e invariância temporal.',
    ['mml-3', 'mml-4', 'mml-10', 'esl-14', 'prml-12', 'dl-13', 'dl-14'],
  ],
  [
    'Quando penalizar um modelo?',
    'Relacione projeção, precisão da priori e seleção fora da amostra.',
    ['mml-9', 'esl-3', 'prml-3', 'esl-7', 'dl-7', 'esl-18'],
  ],
  [
    'Que fronteira separa as classes?',
    'Compare separação, probabilidade e margem com uma rede para XOR.',
    ['esl-4', 'prml-4', 'mml-12', 'esl-12', 'prml-7', 'dl-6'],
  ],
  [
    'Como combinar especialistas?',
    'Compare média de previsões, correção de resíduos e roteamento.',
    ['esl-8', 'esl-9', 'esl-10', 'esl-15', 'esl-16', 'prml-14'],
  ],
  [
    'Como inferir uma causa oculta?',
    'Passe de misturas finitas à inferência variacional e à geração.',
    ['mml-11', 'prml-9', 'prml-10', 'dl-19', 'dl-20'],
  ],
  [
    'Como somar sobre muitos estados?',
    'Conecte grafos, cadeias, amostragem e normalização.',
    ['prml-8', 'esl-17', 'prml-13', 'prml-11', 'dl-16', 'dl-17', 'dl-18'],
  ],
];
export const chapterById = (id) => chapters.find((ch) => ch.id === id);
export const pythonSource = (
  ch,
  value = ch.start,
) => `from math import exp, log, log1p, log2, sin, cos, tanh, radians, pi

# x representa o controle "${ch.input}".
def medida(x):
    return ${ch.python}

# Varie o ponto ou a própria regra e compare com a curva.
x = ${value}
for ponto in [${ch.min}, x, ${ch.max}]:
    print("x =", ponto, "→", round(medida(ponto), 6))
`;
