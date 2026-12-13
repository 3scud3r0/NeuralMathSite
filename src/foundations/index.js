// Apenas nomes e rotas vão no pacote de entrada.
export const start = [
  ['contar', 'Quantidade e zero'],
  ['somar', 'Adição e igualdade'],
  ['subtrair', 'Subtração e números negativos'],
  ['grupos', 'Multiplicação em grupos'],
  ['programa', 'Bits, nomes e instruções'],
  ['dividir', 'Divisão e resto'],
  ['fracao', 'Frações e proporções'],
  ['potencia', 'Potências e inversos'],
  ['exponencial', 'Função exponencial'],
  ['softmax', 'Softmax estável'],
  ['mistura', 'Atenção com duas pistas'],
];
export const learningLinks = [['mapa', 'Mapa do conhecimento'], ['caderno', 'Caderno de estudos'], ...start];
export function learningTitle(id) {
  if (id.startsWith('mapa/')) return 'Mapa do conhecimento';
  return learningLinks.find(([key]) => id === key)?.[1];
}
