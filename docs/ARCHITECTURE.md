# Arquitetura e decisões

A aplicação continua estática, em JavaScript modular e Python. O roteador por hash em `src/main.js` mantém o ciclo de criação e descarte por rota. `src/foundations/index.js` fornece apenas nomes para a navegação e a busca. O módulo `view.js` é importado ao entrar no mapa, no caderno ou em uma das novas aulas. A checagem de conexão ao DOM evita montar uma importação tardia numa tela substituída. Abrir o mapa consulta o catálogo antigo, que já fazia parte das importações da página inicial. A separação completa dos livros continua pendente.

| Componente | Responsabilidade e contrato |
| --- | --- |
| `lessons.js`, `refutations.js` | Contratos independentes de DOM para domínios, exemplos, deduções, parâmetros, funções, casos e refutações. |
| `catalog.js`, `graph.js` | Adaptam os catálogos antigos por referência e validam as arestas, os exercícios e os níveis. Sem copiar o inventário de auditoria para o site. |
| `labs.js` | Converte parâmetros em uma figura e leitura textual. A nota deslocada é aplicada apenas no ensaio direto da softmax, pois o modelo estável usa a igualdade demonstrada. |
| `inspector.js`, `python/foundation_runner.py` | Worker descartável com runtime local, contrato de função única e registro dos eventos reais da chamada. Botões de linha e de fórmula selecionam o mesmo evento. |
| `record.js` | Eventos tipados, cálculo de evidências e leitura validada do arquivo do caderno. |
| `scripts/curriculum.mjs` | Usa a API SSR do Vite já instalado para atualizar a matriz. |
| `scripts/audit-baseline.mjs` | Lê a árvore rastreada e o catálogo. Visita rotas do build num contexto descartável com portões anteriores liberados. |

## Dados locais

A chave antiga `neuralmath:v1` não mudou. O mapa lê as conclusões antigas pelos identificadores originais. Uma instalação anterior sem caderno recebe uma estrutura vazia em memória. Não há conversão de visitas antigas em domínio. O novo caderno utiliza `neuralmath:fundamentos:v1`. Os dados contêm versão, tentativas, notas, marcadores e textos de código, sem telemetria. Não execute código importado sem lê-lo.

Em `#/caderno`, exporte antes de mudar de origem ou limpar o navegador. A importação lê JSON, restringe chaves conhecidas e exige confirmação de substituição. Mantém uma cópia anterior em `:backup`. O teto de entrada é 2 MB e a capacidade efetiva depende do navegador. Não há sincronização entre origens, mesclagem entre abas nem exportação de toda a chave antiga. A cota pode impedir gravação. Não use o arquivo como credencial ou dado inviolável.

## Limites do avaliador

`python/grade.py` permanece responsável por expressões numéricas antigas. A nova modalidade exige uma função resolver com assinatura fixa e aceita apenas o subconjunto indicado na interface. A árvore sintática admite no máximo 240 elementos. Há verificação de operandos, módulo do expoente de até 100, resultado numérico finito de módulo até 10¹⁰⁰, até 120 eventos de linha por chamada e tempo de 30 s por execução, incluindo carga. O cancelamento encerra o Worker. A instrumentação envolve operações numéricas com verificações e usa sys.settrace no frame da função. Os pontos visíveis representam linhas executadas, sem prometer um passo por operação da máquina.

Sem importações, acesso a atributos, chamadas arbitrárias ou funções de entrada e saída no subconjunto. O ambiente Python geral das outras rotas continua mais permissivo. Não há isolamento de sistema operacional, cota de RAM garantida, proteção contra inspeção das respostas ou firewall independente no Worker. Os testes com requisições externas bloqueadas são verificações de funcionamento local. Evite executar código não confiável e use infraestrutura isolada em avaliações formais.

## Primeiro modelo

As unidades em `programming.js` seguem os contratos das demais aulas. `challenges.js` especifica as refutações adicionais, `proofs.js` contém sequências de justificativas, `symbols.js` relaciona subexpressões e fundamentos e `diagnostic.js` consulta as dependências e o histórico. O núcleo de Primeiros passos é carregado sob demanda como um módulo compartilhado pelas aulas. O projeto tem importação dinâmica própria em `workshop.js`. A lógica numérica em `perceptron.js` independe do DOM. O arquivo `python/first_classifier.py` é incluído como texto no projeto para edição e download com a configuração selecionada. Sem alteração de dependências ou infraestrutura.

O desafio de `project.js` usa o avaliador restrito. A única nova forma de levantar exceção é `raise ValueError()`, distinguida internamente de erros aritméticos e de indexação. O editor de reprodução do projeto usa o Worker geral, com limite de 60 segundos e sem essas restrições. Ambos oferecem interrupção. O treino em JavaScript produz os estados antecipadamente. Os controles navegam pelo registro de cálculos. Pausar interrompe sua reprodução. Até 810 atualizações por condição e ordem. A validação de cada quadro custa uma passagem adicional pelas 81 observações.

O arquivo do caderno v1 continua aceitando arquivos antigos. Adicionamos tipos de evento opcionais e uma chave de rascunho específica para o projeto. Instalações anteriores podem recusar estes arquivos mais recentes. O diário `neuralmath:perceptron:v1` registra configurações, hipótese, data local, resultados e interpretações anexadas. O botão de exportar ensaio guarda o ensaio corrente em JSON com os pontos. Não há restauração do diário por arquivo, autenticação do horário nem garantia contra edição externa. O código editado no editor de reprodução deve ser salvo em arquivo Python antes de trocar o ensaio.
