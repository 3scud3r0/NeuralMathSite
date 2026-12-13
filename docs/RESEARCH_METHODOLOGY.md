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

O caderno local registra ações de estudo e permite editar notas. Guarde uma exportação antes de medir e outra após a análise. Uma alteração de hipótese precisa de uma nova versão com data e justificativa. A interface nova ainda não implementa o diário de alterações de hipóteses da fase 14. Não ofereça esse registro como pré-registro independente. Originalidade exige busca de trabalhos relacionados e revisão externa.
