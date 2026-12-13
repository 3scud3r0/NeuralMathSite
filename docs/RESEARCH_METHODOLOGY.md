# Como transformar uma conta em um ensaio

## Protocolo de exemplo para a aula de softmax

1. **Pergunta e motivação**. Ao adicionar um mesmo deslocamento às duas notas, a fração atribuída à primeira pista depende da origem da escala? Um sistema que mude de resposta por causa da origem merece investigação. Consulte as fontes sobre exp e softmax em [validação matemática](MATHEMATICAL_VALIDATION.md).
2. **Hipótese e previsão**. Para os nove inteiros entre −4 e 4 em cada posição e deslocamentos −1000, 0 e 1000, a versão estabilizada produzirá a mesma fração, com erro absoluto de até 10⁻¹² em relação ao cálculo sem deslocamento. Uma saída não finita ou um erro maior refuta a hipótese de implementação nesse domínio.
3. **Desenho e orçamento**. Fixar o navegador e as notas originais. Cruzar 81 pares com os três deslocamentos. Comparar a fórmula direta com a que subtrai a maior nota. Registrar a versão, o hardware, as entradas e a precisão. A fórmula direta é o controle. Não selecionar somente casos com falha.
4. **Resultados a registrar**. Para cada par, anotar as duas saídas, se são finitas e o erro. Classificar falhas separando estouro numérico, arredondamento a zero e perda de precisão. A grade é finita e determinística. Não há incerteza entre sementes a estimar nessa comparação. O ensaio proposto aqui não corresponde a 243 medições humanas já coletadas.
5. **Análise**. Compare com a identidade algébrica, explique discrepâncias e tente um deslocamento que apague a diferença ao arredondar a própria entrada. Evite extrapolar o resultado para desempenho de um modelo treinado.

## Transferência para pesquisas com treino

Na página de dígitos registre a hipótese antes de revelar a avaliação reservada. No Transformer separe a mudança líquida dos ganhos e perdas pareados. Para novas arquiteturas, registre pergunta, motivação, fontes, hipótese alternativa, sucesso e refutação, variáveis, controles, divisões, sementes, métricas, orçamento e versões antes da execução. Diferencie ensaio inspirado, replicação conceitual, reprodução parcial e reprodução integral. Compare pelo mesmo orçamento e registre decisões após ver resultados como análises exploratórias.

Preserve observações por unidade experimental. Para treinamento, condições pareadas compartilham exemplos e sementes. Distinga variação entre sementes da variação entre exemplos. Informe tamanho de efeito, método de intervalo, tratamento de comparações múltiplas quando pertinente, limitações internas e externas, ensaios negativos, instruções de reprodução e conclusão proporcional à evidência.

O caderno local registra ações de estudo e permite editar notas. Guarde uma exportação antes de medir e outra após a análise. Uma alteração de hipótese precisa de uma nova versão com data e justificativa. O primeiro classificador preserva hipóteses em registros separados. Um diário transversal a todos os projetos, com controle de versões entre dispositivos, continua pendente. Não ofereça esse registro como pré-registro independente. Originalidade exige busca de trabalhos relacionados e revisão externa.

## Primeiro classificador · ensaio didático

A pergunta operacional é se treinar o viés altera o número de acertos de validação em relação a mantê-lo zerado. Os dados são uma grade sintética de 81 pares inteiros de −4 a 4. Um embaralhamento com semente 911 determina 54 exemplos para treino e 27 para validação. O ruído inverte os rótulos dos primeiros 0, 4 ou 8 exemplos dessa ordem de treino. O usuário escolhe entre limiar deslocado, fronteira pela origem ou sinais opostos. Em cada par, a ordem de cada época é determinada pela soma da semente de ordem com o número da época a partir de um. O protocolo usa cinco sequências com sementes 7, 19, 31, 43 e 59.

O formulário permite registrar uma previsão e refutação antes de visualizar os resultados. Também há exploração livre. O registro local guarda o texto enviado e o resultado calculado no mesmo acionamento. Uma edição posterior do campo não muda o registro. As interpretações ficam em entradas datadas separadas. O sistema não valida semanticamente as previsões e tampouco prova que o usuário não viu resultados antes.

Na configuração padrão, a maioria prevê zero e acerta 20 de 27. O modelo com viés acerta 27 nas cinco ordens. Sem viés os acertos são 18, 17, 17, 18 e 20. As diferenças 9, 10, 10, 9 e 7 têm média 9 e desvio padrão amostral √1,5. A grade foi construída para permitir uma solução linear deslocada. A dispersão mede somente sensibilidade à ordem neste protocolo, com uma mesma divisão pequena. Os resultados não estimam o efeito populacional do viés nem garantem benefício em outras tarefas. A avaliação é de validação e pode ser consultada repetidamente. Não existe conjunto de teste reservado neste experimento.
