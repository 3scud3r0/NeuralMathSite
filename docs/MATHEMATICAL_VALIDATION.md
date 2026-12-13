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
