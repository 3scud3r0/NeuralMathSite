# NeuralMath

Curso interativo em português para entender a matemática das redes neurais, implementar os mecanismos em Python e testar hipóteses com experimentos reproduzíveis. São cinco atos, 15 lições, 37 modos de laboratório em SVG e um Ginásio com 12 desafios.

## Executar o site

Requer Node.js 20.19+ ou 22.12+. Validação feita com Node.js 24.

```sh
npm ci
npm run dev -- --port 3000 --strictPort
```

Gere a versão estática com `npm run build` e sirva `dist` por HTTP. A compilação inclui KaTeX, fontes e o interpretador Pyodide com a biblioteca padrão do Python. O interpretador é carregado sob demanda e roda em um Web Worker. A aplicação funciona sem API, login ou CDN. O progresso, o tema e os relatórios das mini-missões pertencem ao navegador e à origem HTTP.

A distribuição inclui os avisos de licença do [Pyodide](public/third-party/pyodide-license.txt) e do [CPython](public/third-party/python-license.txt). A versão do runtime e os links de código-fonte constam no [pacote Pyodide](https://github.com/pyodide/pyodide/tree/314.0.8).

## Publicar no GitHub Pages

Em **Settings → Pages**, a origem deve ser **GitHub Actions**. O workflow valida a compilação nos PRs e publica `dist` a cada atualização da `main`. [Abrir o NeuralMath](https://3scud3r0.github.io/NeuralMathSite/)

## Percurso

| Ato | Laboratórios e temas |
| --- | --- |
| 1 · A linguagem da IA | Vetores, L1/L2, produto interno e cosseno. Matrizes de dados e transformações. Autovetores, SVD e PCA. Tangente, gradiente, Jacobiana e regra da cadeia. |
| 2 · Incerteza e aprendizado | Falsos positivos e Bayes. MLE gaussiano e Bernoulli, MSE, entropia cruzada e KL. Generalização, viés-variância, validação cruzada e regularização. |
| 3 · O motor das redes neurais | Camadas densas e ativações. Passagens direta e inversa. Trajetórias em terrenos convexos e não convexos, SGD, Momentum, RMSProp, Adam, Batch Norm e atalhos. |
| 4 · Arquiteturas e viés indutivo | Kernel 2D móvel, equivariância e pooling. RNN, BPTT e portões LSTM. Consulta com atenção e comparação com um gargalo recorrente. |
| 5 · Pesquisa e fronteira | Projeção, decodificação, amostragem latente e fundamentos de VAE. Leitura de artigos e ablações pareadas e reprodutíveis. |

A preparação em Python introduz índices, produtos, logaritmos e sementes. Em cada lição, o estudante lê uma situação, faz uma previsão, compara dois cenários do laboratório, acompanha exemplos e derivações, executa código Python editável e resolve um portão de domínio. As lições incluem uma leitura acadêmica com uma pergunta concreta. Em laboratórios com manipulação direta, arraste um ponto ou selecione a janela ou o token. Os controles por teclado continuam disponíveis.

## Projeto em Python

O projeto integra o percurso numa rede densa para classificar duas meias-luas. O aluno pode editar e executar o código no navegador ou baixar o arquivo e usar CPython 3.10 ou posterior. O script usa apenas a biblioteca padrão.

```sh
python3 python/research.py --intervention activation --epochs 120 --rate 0.5
python3 python/research.py --intervention loss --epochs 60 --json
python3 -m unittest discover -s python
```

A rede usa backward manual, SGD por minilotes e checagem numérica por diferenças centrais. O estudo compara ativação linear com tanh ou meia perda quadrática com entropia cruzada. Cada par compartilha dados, divisão, inicialização e orçamento. O checkpoint usa a validação, e a comparação reporta métricas de teste por semente. O relatório do navegador inclui fronteiras de decisão, curvas de perda, erro da checagem de gradientes e exportação JSON com a interpretação do estudante.

## Ginásio de Pós-Desafios

O Ginásio abre depois dos 15 portões. Inclui quatro exercícios de implementação em Python, quatro diagnósticos, duas deduções ordenáveis e duas mini-missões com sementes pareadas. Os exercícios de implementação avaliam expressões Python em casos numéricos. Todos os desafios incluem dicas progressivas e gabarito comentado. Nas mini-missões, a aplicação confere a conclusão quantitativa e a rubrica orienta a justificativa aberta.

## Estrutura

- `src/lessons.js`, `src/advanced-lessons.js`, `src/deeper-math.js` e `src/guides.js` definem as aulas, derivações, leituras e experimentos.
- `src/labs.js` e `src/advanced-labs.js` desenham os simuladores. `src/plot-interaction.js` liga gestos no SVG a controles acessíveis.
- `src/python-editor.js` e `src/python-worker.js` executam exemplos de `src/python-examples.js` e o projeto `python/research.py`. `python/grade.py` verifica expressões do Ginásio.
- `src/main.js` integra as rotas por fragmento, o tema e o progresso `neuralmath:v1`, mantendo os IDs das lições anteriores.

## Jornada guiada e laboratórios

A rota `#/jornada` organiza 35 etapas. A preparação matemática inclui quatro introduções, os dez portões dos três primeiros atos e dez capítulos de aprofundamento. O progresso dos portões antigos é aproveitado. A sequência prática inclui tensores, autograd, treino, mudança de distribuição, reforço e verificação de sequências. A oficina livre e a trilha original continuam acessíveis separadamente.

- `#/espaco` usa Three.js para geometria e câmera com projeção no Canvas 2D. Arraste ou use as setas nas cinco cenas.
- `#/pratica` traz 75 exercícios, incluindo 15 expressões avaliadas por Python. A revisão usa erros e consultas ao gabarito.
- `#/construtor` gera programas reproduzíveis a partir do desenho e da configuração. O inspetor permite explorar pesos por época.
- `#/memoria` ensina uma cabeça de atenção em uma tarefa de recuperação de cores e ablação de pesos.

O navegador usa Pyodide com a biblioteca padrão. O PyTorch oficial roda no notebook `jornada.ipynb` em Colab ou Jupyter, ou pelo script `python/journey.py` em Python com PyTorch. Sem PyTorch, o script usa o cálculo manual. Para regenerar o notebook, execute `python3 scripts/notebook.py`. O relatório exportado como `jornada.json` pode ser importado nos capítulos de treino e refinamento com as mesmas dimensões do experimento padrão.

A referência em `public/torch-reference.json` foi gerada com PyTorch 2.8.0 CPU, precisão dupla e semente 17. O teste `python/test_academy.py` compara todos os pesos, vieses e métricas obtidos à mão com cada checkpoint da referência. São dados sintéticos para diagnóstico, sem estimativa de desempenho em produção.

## Biblioteca e prática

A rota `#/biblioteca` organiza guias de leitura originais para as ementas de *Mathematics for Machine Learning* (12 capítulos), *The Elements of Statistical Learning* (18), *Pattern Recognition and Machine Learning* (14 e cinco apêndices) e *Deep Learning* (20). Cada unidade trabalha um conceito central com um simulador, um cálculo, uma formalização, Python editável, uma questão corrigida e uma aplicação comentada. As notas e conclusões são locais. Os links das obras levam às respectivas páginas de referência. Consulte as obras para o tratamento integral dos tópicos e provas.

Seis oficinas na biblioteca comparam PCA e classificação, ridge e estabilidade, margem e calibração, variância de conjuntos, estimação por EM e mistura de cadeias de Markov. As curvas das oficinas são produzidas pelo Python executado no navegador. Cada oficina permite alterar parâmetros e editar o programa.

Em `pratica-pytorch.ipynb`, escreva as funções pedidas e execute os testes de cada exercício. O caderno tem dicas e soluções comentadas para seis tarefas. O notebook `jornada.ipynb` apresenta a versão integral executável em ordem. Para regenerar ambos, use Python 3.10 ou superior e `python3 scripts/notebook.py`.

Execute `npm test` com Node 24 e Python 3.10+ para validar os simuladores, portões Python, fórmulas, exemplos de leitura, oficinas, gradientes e equivalência numérica com a referência PyTorch. A suíte padrão usa apenas a biblioteca padrão do Python e as dependências de `npm ci`.

Depois da compilação, `npm run test:browser` verifica navegação móvel, rotas sob `/NeuralMathSite/`, retomada de progresso e execução local em Python. Usa Chrome ou Chromium instalado no sistema. Em outros caminhos, configure a variável `CHROME_PATH` com o executável.

### Da reta à rede neural

Em `#/estufa-1`, arraste as três leituras sintéticas de consumo. A investigação conserva as medições entre as quatro etapas e permite restaurar os valores iniciais. A primeira etapa demonstra a projeção por mínimos quadrados. A segunda usa perturbações opostas para decompor o risco da inclinação em viés quadrático e variância. A terceira mostra intervalos gaussianos para a média e para a próxima leitura sob ruído de variância unitária. A última treina os pesos de uma reta com uma via ReLU opcional e dobra fixa em zero. As duas leituras de validação permanecem fixas.

Cada etapa inclui código Python editável. Na quarta, baixe `estufa-pytorch.ipynb` com os parâmetros do gráfico. O caderno usa PyTorch para conferir o gradiente manual a cada atualização e repetir o treino com a via não linear ligada e desligada. Para executar também os testes do caderno contra o simulador, defina `TORCH_PYTHON` com o caminho para um Python com PyTorch e execute `npm test`.

As 69 unidades da biblioteca incluem uma previsão comparada com o gráfico, um cálculo e um desafio de implementação independente. Para uma nova conclusão, resolva o cálculo e passe nos testes da expressão Python. A primeira falha apresenta o caso de entrada e o resultado esperado. O editor livre e o verificador são separados. O verificador aceita apenas operações numéricas, índices, comparações e funções selecionadas. As conclusões anteriores são preservadas. Tanto os rascunhos quanto o progresso ficam no armazenamento local do navegador.

## Projeto Dígitos

Entre em `#/digitos-1` pela página inicial, pela biblioteca ou pela jornada. O desenho em 8 × 8 acompanha as etapas. Use o mouse, toque ou mova o cursor com as setas e pressione espaço para pintar ou apagar. A consulta desenhada não é adicionada ao treino.

| Etapa | Experimento |
| --- | --- |
| Geometria | Gire a nuvem 3D dos dados de treino, isole uma classe e compare a reconstrução em diferentes dimensões com o resíduo original. |
| Vizinhos | Compare os votos de k vizinhos em diferentes subespaços de PCA. Abra exemplos da matriz de confusão clicando nas células. |
| Evidência | Mude o limiar de presença e a suavização em um modelo de Bernoulli. Inspecione as contribuições de cada pixel para a razão de probabilidades. |
| Rede | Treine uma rede densa com ReLU e SGD em um worker local. Reveja pesos e métricas de qualquer época e compare uma previsão linear do gradiente da imagem com o efeito medido de uma mudança de pixels. |
| Pesquisa | Registre uma hipótese, compare um par de treinos com e sem translação, valide, consulte o teste e exporte um relatório com as decisões por imagem. |

Cada etapa tem uma demonstração, um cálculo e uma função Python para depurar no Pyodide com quatro cenários. A etapa de pesquisa inclui uma reflexão registrada sem avaliação semântica automática. A primeira consulta ao teste fica registrada no armazenamento da origem e do navegador. Isso é uma convenção de estudo. Os exemplos e rótulos estão disponíveis no arquivo local e no caderno para reprodução.

O [caderno de referência](digitos.ipynb) pode ser regenerado com `node scripts/digit-notebook.mjs`. As duas últimas etapas geram um caderno Jupyter com pixels, rótulos e pesos iniciais incorporados. A etapa de rede exporta a largura, taxa e época exibidas. A de pesquisa exporta o protocolo pareado de 12 épocas e o deslocamento escolhido. O PyTorch roda no Colab ou Jupyter com CPU e precisão dupla. O caderno testa a SVD, os gradientes e a comparação pareada. O teste reservado começa desativado.

### Origem e limites dos dados

Usamos a partição `optdigits.tes` de [Optical Recognition of Handwritten Digits](https://doi.org/10.24432/C50P49), Alpaydin e Kaynak, UCI, 1998, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), distribuída como `load_digits` no scikit-learn. O arquivo local é fornecido no repositório e carregado sob demanda. Para regenerá-lo, execute `python3 scripts/digits.py` com NumPy e scikit-learn instalados. Não são necessários para servir o site. A divisão estratificada com semente 491 reserva 30 imagens por classe para validação e outras 30 para teste. A média e a base de PCA usam exclusivamente o novo treino de 1.197 imagens. Os autores de dígitos podem se repetir nas partições. Estas métricas não reproduzem o protocolo original da UCI e não estimam o desempenho em novos escritores.

Em validação, o protocolo de pesquisa com deslocamento de uma coluna à direita produziu 114 e 265 acertos em 300. A segunda rede acertou 152 casos que a primeira errou e perdeu 1 que a primeira acertou. Uma semente e um deslocamento sintético com recorte não bastam para generalizar a conclusão. O teste exato de McNemar supõe pares independentes.
