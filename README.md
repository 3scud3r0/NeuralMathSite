# NeuralMath

Curso interativo em português para estudar a matemática das redes neurais, da álgebra linear à prática de pesquisa. A trilha tem cinco atos, 15 lições, 37 modos de laboratório em SVG e um Ginásio com 12 desafios.

## Executar

Requer Node.js 20.19+ ou 22.12+. Validação feita com Node.js 24.

```sh
npm ci
npm run dev -- --port 3000 --strictPort
```

Gere a versão estática com `npm run build`. Sirva `dist` por HTTP ou rode `npm run preview` para verificar a compilação. A saída inclui código, fontes e KaTeX e roda sem API, login ou CDN. O progresso, o tema e os relatórios de ablação são locais ao navegador e à origem HTTP.

## Publicar no GitHub Pages

Em **Settings → Pages**, a origem de publicação deve ser **GitHub Actions**. O workflow valida a compilação nos PRs e publica a pasta `dist` a cada atualização de `main`. O endereço é [3scud3r0.github.io/NeuralMathSite](https://3scud3r0.github.io/NeuralMathSite/).

## Percurso

| Ato | Laboratórios e temas |
| --- | --- |
| 1 · A linguagem da IA | Vetores, L1/L2, produto interno e cosseno. Matrizes de dados e transformações. Autovetores, SVD e PCA. Tangente, gradiente, Jacobiana e regra da cadeia. |
| 2 · Incerteza e aprendizado | Falsos positivos e Bayes. MLE gaussiano e Bernoulli, MSE, entropia cruzada e KL. Generalização, viés-variância, validação cruzada e regularização. |
| 3 · O motor das redes neurais | Camadas densas e ativações. Passagens direta e inversa. Trajetórias em terrenos convexos e não convexos, SGD, Momentum, RMSProp, Adam, Batch Norm e atalhos. |
| 4 · Arquiteturas e viés indutivo | Kernel 2D móvel, equivariância e pooling. RNN, BPTT e portões LSTM. Consulta com atenção e comparação com um gargalo recorrente. |
| 5 · Pesquisa e fronteira | Projeção, decodificação, amostragem latente e fundamentos de VAE. Leitura de artigos e ablações pareadas e reprodutíveis. |

Cada lição começa com uma situação concreta, passa pelo laboratório e pelo exemplo numérico com formalização, e termina no portão. As respostas aceitam vírgula ou ponto decimal. O portão exige todos os itens corretos antes de registrar a conclusão. Cada ato tem um Laboratório Livre para revisitar seus simuladores. O Glossário Vivo define termos e símbolos ao passar o mouse ou focar com o teclado.

## Ginásio de Pós-Desafios

Conclua as 15 lições para acessar as quatro trilhas.

- **Do zero na mão**, quatro exercícios de completar expressões de multiplicação matricial, backward de camada densa, entropia cruzada e Adam. O verificador reconhece as formas previstas para cada lacuna sem executar código digitado.
- **Clínica de modelos quebrados**, quatro diagnósticos com seleções guiadas por medições.
- **Papel e caneta**, duas deduções ordenáveis sobre a saturação da sigmoide e a variância do PCA.
- **Mini-missões de pesquisa**, duas ablações em três sementes pareadas que registram hipótese, parâmetros, evidência e justificativa. A aplicação verifica o sentido da diferença medida. A análise qualitativa usa uma rubrica de autoavaliação.

Todos os desafios incluem dicas progressivas e gabarito comentado.

## Estrutura

- `src/curriculum.js` mantém os atos e IDs estáveis. `src/lessons.js` e `src/advanced-lessons.js` definem as quatro camadas das lições. `src/symbols.js` reúne definições de símbolos por contexto.
- `src/labs.js` e `src/advanced-labs.js` ligam parâmetros a desenhos SVG calculados e métricas. `src/math-models.js` contém as simulações reprodutíveis e cálculos reutilizados pelas missões.
- `src/gym-content.js` define exercícios, dicas, critérios e soluções. `src/gym.js` implementa a interface, a validação e o registro de pares de experimentos.
- `src/main.js` monta os componentes, rotas por fragmento e o estado `neuralmath:v1`. O formato preserva o progresso da primeira entrega. `src/style.css` reúne estilos responsivos e temas.
