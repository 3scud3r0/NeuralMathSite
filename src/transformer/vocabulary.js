export const terminology = {
  'Atenção causal':
    'Cada posição pode ler a si mesma e as anteriores. Os valores futuros ficam fora do cálculo da média.',
  RMSNorm:
    'Divide uma linha pela raiz da média de seus quadrados com uma pequena constante de segurança. Mantém a direção do vetor.',
  'Caminho residual':
    'A entrada passa adiante somada à atualização do bloco. Mesmo uma atualização nula preserva a entrada.',
  'Matriz de leitura': 'Converte a última representação interna em uma pontuação por resposta possível.',
  Margem:
    'Diferença entre as pontuações de duas opções. Se valer zero, a rede atribui a mesma probabilidade às duas.',
  Semente: 'Número usado para reproduzir sorteios. Aqui define os pesos iniciais e a sequência de lotes.',
  DPO: 'Otimização direta de preferências. Ajusta a vantagem relativa de uma opção preferida sobre uma rejeitada em comparação com uma política fixa.',
  Política: 'Distribuição de probabilidade que transforma o contexto em chances para cada ação possível.',
  Intervenção:
    'Mudança deliberada em uma parte da execução para medir como a saída reage com o restante do procedimento controlado.',
  'Desvio amostral':
    'Raiz da soma dos desvios quadráticos em relação à média dividida por n menos um. Mede dispersão nas unidades da observação.',
  Covariância:
    'Média do produto dos desvios em relação às respectivas médias. É positiva quando desvios no mesmo sentido predominam em magnitude.',
  'Máscara causal':
    'Restringe a leitura da posição i ao prefixo que termina em i. Nenhuma posição futura recebe probabilidade.',
  Embedding: 'Vetor treinável que a rede consulta pelo índice de um símbolo ou de uma posição.',
  Temperatura:
    'Divisor positivo aplicado aos escores antes da softmax. Aumentá-lo reduz as diferenças entre probabilidades.',
};
const keys = [
  ...Object.keys(terminology),
  'Softmax',
  'Adam',
  'Logit',
  'Gradiente',
  'Atenção',
  'Divergência KL',
  'Ablação',
];
const lookup = new Map(keys.map((key) => [key.toLowerCase(), key]));
const pattern = new RegExp('(?<![\\p{L}])(' + keys.join('|') + ')(?![\\p{L}])', 'giu');
export function explain(text) {
  const seen = new Set();
  return text.replace(pattern, (label) => {
    const key = lookup.get(label.toLowerCase());
    if (seen.has(key)) return label;
    seen.add(key);
    return `<button type="button" class="term" data-term="${key}">${label}</button>`;
  });
}
