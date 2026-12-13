import { challenges } from './challenges.js';
// Cada pergunta exige uma testemunha dentro do domínio, sem correção por palavras-chave.
const examples = {
  ...challenges,
  contar: [
    'Toda lista de fichas contém pelo menos uma ficha.',
    ['Quantidade de fichas'],
    (n) => [n, 1],
    (a, b) => a >= b,
    [0],
    'A lista vazia também é uma lista. A palavra “toda” inclui esse caso.',
  ],
  somar: [
    'Juntar duas caixas sempre dá mais fichas que a primeira caixa sozinha.',
    ['Primeira caixa', 'Segunda caixa'],
    (a, b) => [a + b, a],
    (x, y) => x > y,
    [3, 0],
    'Com a segunda caixa vazia, o total é igual à quantidade inicial. Para exigir aumento, a segunda precisa conter pelo menos uma ficha.',
  ],
  subtrair: [
    'Se eu trocar a meta e a contagem, o erro com sinal ficará igual.',
    ['Contagem', 'Meta'],
    (a, b) => [a - b, b - a],
    (x, y) => x === y,
    [3, 5],
    'As diferenças têm sinais opostos quando os valores são distintos. A distância sem sinal permanece igual.',
  ],
  grupos: [
    'Multiplicar dois naturais sempre produz mais que o primeiro número.',
    ['Pontos por linha', 'Linhas'],
    (a, b) => [a * b, a],
    (x, y) => x > y,
    [3, 1],
    'Uma linha mantém o total. Zero linhas e largura zero também exigem cuidado. Para aumento estrito, a largura deve ser positiva e o número de linhas maior que um.',
  ],
  programa: [
    'Trocar a posição dos bits nunca altera o número.',
    ['Bit esquerdo', 'Bit direito'],
    (a, b) => [2 * a + b, 2 * b + a],
    (x, y) => x === y,
    [1, 0],
    'O bit da esquerda vale duas unidades. Os padrões 10 e 01 têm o mesmo número de luzes, mas valores diferentes.',
  ],
  dividir: [
    'Basta multiplicar o número de lotes completos pela capacidade para recuperar todas as imagens.',
    ['Imagens', 'Capacidade'],
    (n, b) => [Math.floor(n / b) * b, n],
    (x, y) => x === y,
    [5, 2],
    'O produto deixa de fora o resto. A igualdade exige divisão exata.',
  ],
  fracao: [
    'Acrescentar uma foto correta sempre aumenta estritamente a fração de acertos.',
    ['Fotos', 'Acertos'],
    (n, a) => [(a + 1) / (n + 1), a / n],
    (x, y) => x > y,
    [2, 2],
    'Se a taxa já era um, a nova taxa também vale um. Para aumento estrito, precisa existir pelo menos um erro.',
  ],
  potencia: [
    'Para qualquer base inteira positiva, aumentar o expoente em um sempre aumenta a potência.',
    ['Base', 'Expoente natural'],
    (a, b) => [a ** (b + 1), a ** b],
    (x, y) => x > y,
    [1, 2],
    'A base um preserva todos os valores em um. Para bases inteiras positivas maiores que um, multiplicar pelo novo fator aumenta o produto.',
  ],
  exponencial: [
    'A exponencial da soma de duas notas é sempre a soma dos pesos exponenciais.',
    ['Nota A', 'Nota B'],
    (a, b) => [Math.exp(a + b), Math.exp(a) + Math.exp(b)],
    (x, y) => Math.abs(x - y) < 1e-10,
    [0, 0],
    'Com notas zero, o peso da soma vale um e a soma dos pesos vale dois. A lei dos expoentes usa o produto.',
  ],
  softmax: [
    'Dobrar ambas as notas sempre preserva a primeira fração da softmax.',
    ['Nota A', 'Nota B'],
    (a, b) => [1 / (1 + Math.exp(2 * (b - a))), 1 / (1 + Math.exp(b - a))],
    (x, y) => Math.abs(x - y) < 1e-10,
    [1, 0],
    'Dobrar as notas dobra também a diferença entre elas. Somar uma mesma constante às duas preservaria a diferença.',
  ],
  mistura: [
    'A pista A, com peso de três quartos, sempre acrescenta mais à soma que B, com um quarto.',
    ['Valor de A', 'Valor de B'],
    (a, b) => [0.75 * a, 0.25 * b],
    (x, y) => x > y,
    [1, 4],
    'Uma contribuição é o produto do peso pelo valor. Para a primeira ser maior, três vezes o valor de A precisa superar o valor de B.',
  ],
};

export function refutation(id) {
  const [claim, labels, pair, holds, witness, why] = examples[id];
  const valid = (values) =>
    values.length === labels.length &&
    values.every((n) => Number.isInteger(n) && n >= 0 && n <= (id === 'programa' ? 1 : 9)) &&
    (id !== 'correcao' || values[1] > 0) &&
    (id !== 'dividir' || values[1] > 0) &&
    (id !== 'fracao' || (values[0] > 0 && values[1] <= values[0])) &&
    (id !== 'potencia' || values[0] > 0);
  function check(values) {
    if (!valid(values)) return { valid: false };
    const [left, right] = pair(...values);
    return { valid: true, refuted: !holds(left, right), left, right };
  }
  const domain = {
    correcao: 'Use uma magnitude de viés positiva.',
    dividir: 'A capacidade é positiva.',
    fracao: 'Use pelo menos uma foto e no máximo um acerto por foto.',
    potencia: 'A base é positiva.',
  };
  return {
    claim,
    labels,
    check,
    witness,
    why,
    domain: id === 'programa' ? 'Use apenas os bits 0 e 1.' : 'Use inteiros de 0 a 9. ' + (domain[id] ?? ''),
  };
}

const num = (x) => x.toLocaleString('pt-BR', { maximumFractionDigits: 9 });
export function bindRefutation(host, id, record) {
  const { claim, labels, check, witness, why, domain } = refutation(id);
  const result = check(witness);
  const verdict = (r) => 'Primeira quantidade · ' + num(r.left) + '   /   Segunda · ' + num(r.right) + '.';
  host.innerHTML = `<h3>Encontre um contraexemplo</h3><p>Uma afirmação sobre todos os casos cai se você encontrar um único caso permitido em que ela falhe. Um exemplo favorável, sozinho, não prova uma afirmação universal.</p>
 <form class="nm-question"><b>${claim}</b><p>${domain}</p>
 <div class="nm-actions">${labels.map((s) => `<label>${s}<input inputmode="numeric" required maxlength="3"></label>`).join('')}</div>
 <button class="primary-button">Testar contraexemplo</button>
 <p role="status"></p>
 <details><summary>Ver uma refutação</summary><p>Use ${labels.map((s, i) => s.toLowerCase() + ' igual a ' + witness[i]).join(' e ')}. ${verdict(result)} ${why}</p></details></form>`;
  host.querySelector('details').ontoggle = (e) => {
    if (e.target.open) record('solucao', false);
  };
  host.querySelector('form').onsubmit = (e) => {
    e.preventDefault();
    const values = [...host.querySelectorAll('input')].map((input) =>
      /^\d+$/.test(input.value.trim()) ? Number(input.value) : NaN,
    );
    const r = check(values);
    host.querySelector('[role=status]').textContent = !r.valid
      ? 'Fora das hipóteses. ' + domain
      : verdict(r) +
        (r.refuted
          ? ' A afirmação falhou. ' + why
          : ' A afirmação se confirma aqui. Tente uma entrada diferente ou examine os extremos permitidos.');
    if (r.valid) record('refutacao', r.refuted);
  };
}
