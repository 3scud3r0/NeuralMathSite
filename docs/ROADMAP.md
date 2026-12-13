# Etapas e critérios de continuidade

O estado descreve esta entrega. Módulos anteriores oferecem material aproveitável em fases futuras. A presença de uma demonstração específica não encerra uma disciplina.

| Fase | Estado | Próxima evidência exigida |
| --- | --- | --- |
| 1 · Auditoria e grafo | Implementação inicial testada | Revisar arestas por especialista e descer de unidade para conceitos e símbolos. Completar inventário de fórmulas dinâmicas. |
| 2 · Alfabetização | Percursos até perceptron e combinação de pistas | Aprofundar M0 com estimativa, aproximação e erro. Formalizar sistemas de números, equações e domínio antes da passagem à álgebra. |
| 3 · Fórmulas e provas | Parcial | Estender a decomposição inicial de oito expressões e as quatro provas guiadas. Incluir hipóteses ausentes e revisão por rubrica. Estender o inspetor a funções aninhadas e tensores. |
| 4 · Avaliação | Parcial | Ampliar a sondagem inicial com problemas inéditos, prática intercalada, separação de ajuda por tentativa e cobertura das competências A–K. |
| 5 · Fundamentos universitários | Atos e guias anteriores | M1–M8 em sequência verificável. Álgebra, lógica, geometria, álgebra linear, análise, estatística, informação e otimização, com provas e pré-requisitos auditados. |
| 6 · Python científico e Engine | Planejada | Escalar com JVP e VJP verificados, gradientes por diferenças centrais, depois broadcasting, tensores, módulos, treino e serialização. |
| 7 · ML clássico | Perceptron, recortes dos livros e dígitos | Construir os estimadores por etapas, conferir viés, validação e calibração contra referências. |
| 8 · Redes | Laboratórios anteriores | Reconstruir CNN, RNN e atenção em implementações independentes com propriedades de forma e gradiente. |
| 9 · Linguagem e geração | Transformer de bolso anterior | Tokenização, modelo de texto com MLP e cabeças múltiplas, perplexidade, geração e equivalência do KV cache. Separar VAE, GAN e difusão. |
| 10 · Reforço e alternativas | Bellman e políticas pequenas | Agente com ambiente, trajetórias, estimação de retorno, ablações e generalização. Conectar busca simbólica e grafos. |
| 11 · Especializações | Planejada | M9 opcional por linha de pesquisa. Medida, análise funcional, dinâmica, geometria, simetrias e teoria do aprendizado. |
| 12 · Construtor | Construtor denso anterior | Verificar grafos de blocos, formas, custos e exportação executável. Separar recorrência de ciclos inválidos. |
| 13 · Funções e otimizadores | Planejada | Testar funções propostas em domínios extremos e redes treinadas, com linhas de base comparáveis. |
| 14 · Invenção | Ensaios anteriores, protocolo escrito | Registro de hipóteses por revisão local, custos, incertezas, literatura e defesa de originalidade sem certificação automática. |
| 15 · Sistemas | Planejada | Medir separadamente uso de memória, FLOPs, latência, deriva, privacidade e validação de implantação. |
| 16 · Portfólio | Projetos parciais | Entregas próprias por contrato, reexecução por terceiros, ablações e defesa do projeto aberto. |
| 17 · Revisão e validação | Protocolo proposto | Realizar revisão externa, sessões acessíveis consentidas, retenção e transferência tardia. |

## Próxima execução

Partir do commit integrado. Reexecutar as verificações de TEST_REPORT.md. Abrir `#/decimos`, `#/nomes`, `#/linhas` e `#/primeiro-modelo`. O aluno já pode programar uma época, mas ainda precisa de uma ponte entre representação finita e solução de equações. Construir uma sequência com arredondamento e erro absoluto, notação científica e ordem de grandeza, equações de uma variável, representação na reta e solução de um sistema 2 × 2. Para cada transformação, testar uma igualdade válida, uma equação sem solução e uma com infinitas soluções. Comparar o resultado aproximado com o resíduo da equação original. Evitar divisão por zero e ensinar o caso quase singular antes de usar um solver de biblioteca.

Conectar o percurso ao cálculo de pesos de uma regressão e ao classificador. Manter a possibilidade de explorar um ramo sem terminar os demais. Expandir a inspeção do projeto do treino curto para chamadas aninhadas antes de apresentar o autograd escalar. Atualizar as versões de evidência ao mudar critérios de avaliação e manter legíveis os arquivos v1 já exportados.
