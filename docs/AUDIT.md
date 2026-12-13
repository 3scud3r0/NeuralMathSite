# Auditoria de entrada · 13/12/2026

Referência de trabalho em `origin/main`, commit `607e5ddd54d092416ce6a6bc9ef509b8f2a92dd6`, após a integração do PR 6. O checkout anterior tinha a mesma árvore. Nenhum arquivo de aplicação foi alterado antes da coleta.

## Como consultar as evidências

O [inventário do commit](inventory-607e5dd.json) registra a leitura programática integral dos 109 arquivos rastreados, com SHA-256, bytes, índice de funções nomeadas e testes por linha, células dos quatro cadernos e catálogo por chave de rota. Em `records`, consulte `title`, `gate`, `lab`, `implementation`, `formulas`, `links` e `challenges` conforme o tipo de página. A chave `pratica-<lição>-<índice>` identifica cada um dos 75 exercícios. A reconstrução desse retrato exige uma cópia do script desta revisão no checkout do commit auditado, após instalar e compilar.

```sh
node --input-type=module < scripts/audit-baseline.mjs
```

O script usa Vite SSR para ler os catálogos, depois Chromium a 390 × 850 com progresso sintético completo para alcançar o conteúdo protegido por portões. Observamos 228 rotas distintas, incluindo a variante `espaco`, 605 ocorrências de TeX em anotações KaTeX, nenhuma exceção de página e nenhuma rota com largura do corpo acima de 390 naquele instante. A contagem inclui símbolos e repetições. A inspeção da abertura de cada rota não percorre cada combinação de parâmetros, diálogo, trecho em texto puro ou código gerado. O índice de símbolos usa padrões de sintaxe e pode omitir métodos anônimos ou confundir callbacks. A revisão semântica foi dirigida a fluxos e expressões selecionados. Não há certificação linha por linha.

## Sistema e lacunas

| Área observada | Evidência e consequência | Prioridade e aceite |
| --- | --- | --- |
| Entrada | `basics.js` apresenta 3/4 e 75% juntos. `preparation.js` começa com listas de listas e usa compreensão, índices, zip e importação. | P0. Ensinar a contar, operar, atribuir e devolver um valor antes de exigir um programa. Verificar a aplicação em contextos diferentes. |
| Progressão | `journey.js` intercala 4 bases, 15 lições, 10 extensões e 6 práticas em 35 etapas. O bloqueio usa todo o prefixo. `curriculum.js` agrupa atos e não expressa dependências. | P0. Oferecer caminhos alternativos sem desativar o percurso existente. Rejeitar ciclos, alvos órfãos e exercícios ausentes. |
| Matemática | Em `lessons.js` a camada densa mencionava o viés embora escrevesse apenas XWᵀ. A inversão para expoentes negativos era exigida em `base-2` após apenas dobrar naturais. Em `base-0` a palavra acurácia se refere à fração de acertos de classificação. | P0. Explicitar dimensões e operação de somar por linha. Derivar o recíproco e tratar zero. Testar limites. |
| Profundidade | `mathematics.js` explora cortes de funções, `deeper-math.js` acrescenta deduções. `advanced-lessons.js` introduz KL e ELBO em poucas passagens. Vetores usam Pitágoras sem prévia demonstração. Não há curso sistemático de análise real ou escola completa de provas. | P1. Antepor hipóteses, construção e contraexemplos. Exigir reconstrução independente com rubrica. |
| Repetição | `base-1`, `estufa-1`, `projecao` e MML 9 trabalham a reta sob hipóteses diferentes. `atencao`, `memory.js` e `transformer/` distinguem leitura, tabela treinável e atenção causal. | Manter e conectar. Não contar uma retomada como evidência independente. |
| Prática | `practice.js`, `problems.js`, `gym.js`, `gym-content.js`, `guides.js` e `investigation.js` combinam respostas fixas, expressões e hipóteses. O Ginásio abre após 15 portões. Na biblioteca há 69 guias, quatro estudos e seis oficinas. | P0. Registrar tentativas, consulta de pistas, transferência e revisão tardia em separado. Os capítulos são recortes das obras. |
| Implementações | `training.js`, `builder.js`, `research.js`, `python/`, `digits/` e `transformer/` oferecem treino e estudo pareado, com dimensões e orçamentos pequenos. O construtor aceita redes densas. A tarefa de símbolos tem 4 saídas e omite MLP. | P1. Conferir com autograd externo. Preservar resultados reprodutíveis. Desenvolver tensores e autodiferenciação antes de ampliar arquiteturas. |
| Acesso e execução | `main.js` injeta HTML por rota, progresso local v1. Vite separa arquivos mas o catálogo de livros é importado de forma síncrona. `python-editor.js` permite cancelar e limita a 60 s, o Worker executa código arbitrário. `python/grade.py` interpreta expressões via AST e `scalar` aceita booleanos como inteiros. | P0. Carregar conteúdo novo sob demanda. Isolar as novas atividades com subconjunto explícito e limites. Testar cancelamento. Preservar as comparações usadas em exercícios antigos. |
| Acessibilidade | O mapa de atenção já oferece botões com pesos. O SVG de `basics.js` tem rótulo sem papel explícito. `plot-interaction.js` usa ponteiro e a leitura de estados no canvas exige alternativa textual. Não existe estudo com leitores de tela. | P0. Teclado, nomes, leitura numérica e movimento reduzido no fluxo novo. P1. Avaliação manual assistiva do restante. |
| Publicação | `.github/workflows/pages.yml` valida PR com Node 24 e só publica em main. `prepare-python.mjs` leva runtime para o build. O bundle inicial de entrada media 473,55 kB sem compressão. | Manter caminhos relativos e testar sob subdiretório sem rede externa. |

Consulte o [relatório de testes](TEST_REPORT.md) e a [matriz](CURRICULUM.md) para distinguir código exercitado, conhecimento avaliado e lacunas.

## Segundo incremento · 9897b0b → 135019b

A árvore do PR 7 integrado era idêntica à versão testada no primeiro incremento. A verificação inicial repetiu instalação, suíte padrão, compilação e roteiro de navegador. A lacuna documentada entre a atribuição e a preparação em Python motivou as oito novas unidades e o primeiro projeto supervisionado. O mapa passa de 135 para 143 unidades. O total de rotas cresce por duas rotas auxiliares e oito pares de aula e mapa. O inventário do primeiro commit é histórico e permanece inalterado.

Na revisão de `python/grade.py`, uma expressão booleana podia ser aceita como resultado numérico se o conjunto de testes contivesse apenas zero e um. A resposta final agora distingue esses tipos e os testes preservam o uso de uma comparação multiplicada por um escalar em uma derivada de ReLU. Um conjunto vazio de casos não concede crédito. A indicação de índice inexistente é específica. O texto do índice de saída da convolução em `src/deeper-math.js` passou a usar modo de texto do KaTeX.
