# Mapa do conhecimento

Abra `#/mapa/transformer-1`. Selecione as bases da esquerda até chegar à contagem ou use os atalhos do roteiro completo. Uma seta indica que uma habilidade é usada na seguinte. As recomendações aparecem fora das setas. A busca considera nome, descrição, atividade de implementação e texto TeX das fórmulas indexadas. O filtro por percurso restringe a lista. A busca geral do cabeçalho continua com seu próprio índice.

O exemplo tem entre seus caminhos a cadeia contar → somar → grupos → potencia → exponencial → softmax → mistura → atencao → transformer-1. Aritmética de frações e matrizes entram por outros ramos. Ler o DAG como currículo mínimo proposto. Na jornada anterior, o acesso a algumas práticas ainda segue os portões lineares. Os links dos livros reaproveitam o campo bridge como uma base inicial. Uma base por guia pode ser insuficiente para ler o capítulo inteiro.

## Contrato

Cada unidade tem um identificador igual à rota, nome, descrição, percurso, grau, versão, objetivo, lista de bases obrigatórias, lista de recomendações, fórmulas, atividade de laboratório, critérios, exercícios e passagens de raciocínio. Referência, implementação e aplicação dependem da disponibilidade no catálogo original. Nos itens antigos, o objetivo pode ser expresso pela própria pergunta do portão. No percurso novo as definições e hipóteses estão nas etapas de dedução. O histórico e a data de revisão são consultados pelo ID, fora do conteúdo estático.

A escala vai de 0 para contagem e aritmética até 4 para projetos e oficinas. Ela ordena material didático. Não expressa exigência de diploma ou medição de dificuldade empírica. O algoritmo visita primeiro os pré-requisitos obrigatórios, mantém uma pilha ativa para detectar ciclos e só então emite o nó uma vez. Percorrer todos os nós e arestas obrigatórias custa O(V + E) para listas de grau limitado. Inversas dependents e related permitem a navegação de volta. Recomendações podem ser recíprocas. O cálculo da proposta de retomada para ao encontrar uma unidade já completada.

## Adicionar uma unidade

1. Escolha um ID permanente e inclua o título em index.js. Evite colisões com o inventário e as rotas do aplicativo.
2. Escreva a unidade em lessons.js. Inclua exemplos com solução e casos de fronteira independentes. Adicione cena e refutação com testemunha válida.
3. Declare as bases e recomendações. Modifique as relações de unidades existentes somente se a nova habilidade for utilizada nelas. Preserve os IDs, incremente a versão com migração de dados se o contrato mudar.
4. Execute `node scripts/curriculum.mjs`, confira a matriz e atualize as contagens esperadas nos testes. A validação cobre inconsistências estruturais. A exigência pedagógica de cada aresta precisa de revisão humana.

## Ramo de programação

O percurso de atribuições se ramifica para decisão e indexação. A soma em laço usa indexação. O produto combina acumulação, multiplicação e teste de dimensões. A previsão por linha requer o produto e números decimais. A primeira atualização combina previsão e decisão. Os atos sobre vetores, matrizes e camadas agora sugerem as atividades correspondentes. Essas sugestões preservam o caminho matemático independente.

As rotas `#/diagnostico` e `#/primeiro-modelo` são ferramentas de prática. As evidências de código do projeto ficam associadas à habilidade de atualização em `correcao`. Os oito leitores de símbolos destacam uma expressão por unidade. A decomposição seletiva oferece links aos nós do mapa. Uma ocorrência de um símbolo em outra expressão pode ter significado diferente.
