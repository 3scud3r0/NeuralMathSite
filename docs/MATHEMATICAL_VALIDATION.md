# Validação matemática interna

## Domínios e verificações

| Objeto | Hipóteses e argumento | Verificação |
| --- | --- | --- |
| Quantidade | Contagem de posições numa coleção finita. Reordenação preserva cardinalidade. Duplicatas contam como posições distintas. | Casos vazios, elementos repetidos e fichas com valor diferente de um. |
| Adição e subtração | Adição natural pelo sucessor, extensão a inteiros para diferenças. A volta soma o termo subtraído. | Troca dos termos, zero, diferenças com sinal. |
| Produto e bits | Grade retangular de grupos iguais. Transposição preserva o número de pontos. Dois bits, cada um em {0,1}, mapeiam em 2a+b. | Enumeração de todos os pares e colisão fora do contrato. |
| Divisão | n natural e b inteiro positivo. O intervalo bq ≤ n < b(q+1) determina q e o resto é n − bq. | Todos os pares n de 0 a 24 e b de 1 a 6. Verificação do resto e do contraexemplo com divisor inválido. |
| Fração | Inteiros com 0 ≤ a ≤ n e n positivo. Subdivisão por fator inteiro positivo preserva a/n. | Escala comum, bordas e comparação com divisão Python. |
| Potência | Base positiva e índice inteiro. O inverso segue de exigir a lei dos expoentes também para índices opostos. | Índice nulo e negativo, base unitária. Não se utiliza zero elevado a potência negativa. |
| Exponencial | A constante e e a extensão real são resultados externos. A prova usa expoentes inteiros. | Sinais dos argumentos, valores pequenos e grandes. Não constitui demonstração da construção via limites. |
| Softmax de dois escores | As notas são finitas. Subtrair o máximo multiplica ambos os pesos pelo mesmo fator positivo. O novo denominador é de 1 a 2. | Grade de notas de −4 a 4, deslocamento de 1000, normalização e comparação Python. Em aritmética finita, diferenças pequenas podem se perder em deslocamentos muito grandes. |
| Mistura | Valores escalares na mesma unidade. Pesos não negativos com soma um. A saída é combinação convexa antes da projeção. | Troca simultânea de notas e valores, limites do intervalo e valores idênticos. |
| Camada densa anterior | n exemplos por d atributos, m neurônios. XWᵀ tem forma n × m. O viés de m entradas é somado a cada linha. | Texto corrigido em lessons.js. Os testes anteriores de gradientes permanecem ativos. |

O código de atividade em Python é confrontado com funções JavaScript, com tolerâncias absoluta 10⁻¹⁰ e relativa 10⁻⁸. Os exercícios escalares em JavaScript usam erro absoluto inferior a 10⁻⁸. Os testes verificam relações e testemunhas concretas. Dois programas podem repetir a mesma hipótese incorreta. Testes de pontos finitos não substituem argumento geral. Os botões de contraexemplo com exponenciais usam tolerância 10⁻¹⁰ no pequeno domínio inteiro exibido.

## Fontes consultadas

As consultas diretas aos sites de documentação, OpenStax e arXiv encontraram HTTP 403 no proxy. Foram lidos os arquivos originais e avisos de licença abaixo via API do GitHub. O site aponta para o material de apoio, com texto e exercícios de autoria própria.

- [Lean 4 v4.15.0, Prelude](https://github.com/leanprover/lean4/blob/v4.15.0/src/Init/Prelude.lean#L1538-L1578). Definições de Nat.add, Nat.mul e Nat.pow. Apache 2.0. Não foi executado um verificador Lean.
- [Mathlib v4.15.0, SpecialFunctions/Exp](https://github.com/leanprover-community/mathlib4/blob/v4.15.0/Mathlib/Analysis/SpecialFunctions/Exp.lean). Uso de exp_add e positividade. Apache 2.0.
- [CPython 3.12, tutorial de introdução](https://github.com/python/cpython/blob/3.12/Doc/tutorial/introduction.rst) e [módulo math](https://github.com/python/cpython/blob/3.12/Doc/library/math.rst). Tipos, expressões, divisão e exp. Termos da Python Software Foundation e avisos históricos do projeto.
- [PyTorch v2.8.0, functional.py](https://github.com/pytorch/pytorch/blob/v2.8.0/torch/nn/functional.py#L2100) e [atenção escalonada](https://github.com/pytorch/pytorch/blob/v2.8.0/torch/nn/functional.py#L5813). A leitura de dois valores isola um subproblema. Licença estilo BSD e avisos dos autores no projeto.

Não houve revisão bibliográfica integral dos 69 guias ou reprodução de artigos nesta etapa.

## Segundo incremento

- Em `pares`, listas reais de comprimentos iguais produzem um escalar pela soma de produtos. Comprimento zero dá soma zero. Um comprimento diferente, em qualquer direção, exige erro de valor explícito. Os testes incluem o caso em que um índice inválido geraria uma exceção genérica e uma solução que devolve uma constante.
- A simetria do produto usa a comutatividade dos fatores reais. O efeito de somar h à primeira entrada mantém os outros termos constantes, de modo que a nota muda em h vezes o primeiro peso. Uma parcela fixa comum cancela ao subtrair duas notas. Essas relações foram conferidas em entradas inteiras de −5 a 5.
- Para o perceptron, o palpite é um quando a nota é maior ou igual a zero. O erro e é o alvo menos o palpite. Simultaneamente somamos ex e ey aos dois pesos. A mudança da nota no próprio exemplo é e(x² + y²) com viés fixo ou e(x² + y² + 1) com viés treinável. Nos eixos e na origem a identidade continua valendo. O teste compara essa diferença a cada atualização, inclusive os dois zeros com sinal da aritmética de máquina. Nenhuma garantia de correção em uma única etapa.
- A referência independente de implementação é o programa em CPython com aritmética inteira, mesma ordem de visitas e mesma regra de empate. Os 90 treinos comparados exercitam três regimes, três quantidades de inversões, cinco ordens e duas condições de viés. Cada regime usa um orçamento específico de épocas. As duas versões compartilham o desenho experimental, portanto a concordância não demonstra validade externa.
- Conferimos o [tutorial de controle de fluxo do CPython 3.12](https://github.com/python/cpython/blob/3.12/Doc/tutorial/controlflow.rst), a documentação de [dot no NumPy 2.2.0](https://github.com/numpy/numpy/blob/v2.2.0/numpy/_core/multiarray.py#L762-L800) e a definição do [Perceptron do scikit-learn 1.6.1](https://github.com/scikit-learn/scikit-learn/blob/1.6.1/sklearn/linear_model/_perceptron.py) nos repositórios primários. CPython usa termos da PSF. NumPy e scikit-learn incluem licenças BSD com avisos próprios. O último link oferece contexto sobre a família do algoritmo. Não reivindicamos equivalência de atualizações, empates ou resultados com scikit-learn.
