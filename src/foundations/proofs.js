import katex from 'katex';
const t = String.raw;
// Cada exercício pede uma cadeia específica. Uma prova livre exigiria outra rubrica.
export const chains = {
  acumular: {
    goal: 'Após k leituras, o acumulador vale a soma das k primeiras entradas.',
    premise:
      'A lista tem n inteiros. O laço visita cada posição em ordem e a soma é exata. Construa uma indução, começando pelo caso vazio.',
    steps: [
      [
        'Fixar o acumulador inicial e comparar com a soma vazia.',
        t`S_0=0`,
        'O algoritmo começa com zero antes de qualquer visita.',
      ],
      [
        'Admitir o resultado para k leituras com k menor que n.',
        t`S_k=\sum_{i=0}^{k-1}x_i`,
        'Esta é a hipótese de indução. Ela só será usada para estabelecer o passo seguinte.',
      ],
      [
        'Executar uma atualização usando a hipótese.',
        t`S_{k+1}=S_k+x_k=\sum_{i=0}^{k-1}x_i+x_k`,
        'O item de índice k é o próximo ainda não visitado.',
      ],
      [
        'Estender o limite superior e aplicar a indução até o fim.',
        t`S_{k+1}=\sum_{i=0}^{k}x_i\implies S_n=\sum_{i=0}^{n-1}x_i\ \text{por indução}`,
        'A base e o passo juntos cobrem também n igual a zero.',
      ],
    ],
    trap: [
      'Como funcionou para três leituras, vale para qualquer comprimento.',
      'Verificar três leituras deixa sem justificativa a passagem de k para k mais um.',
    ],
  },
  pares: {
    premise:
      'x e w têm n entradas reais com n positivo. Só a primeira medida cresce h. Isole a primeira parcela e chame o restante de R.',
    goal: 'A mudança da nota vale h vezes o primeiro peso.',
    steps: [
      [
        'Separar os termos da nota original.',
        t`R=\sum_{i=1}^{n-1}x_iw_i,\quad z=x_0w_0+R`,
        'Se n vale um, R é a soma vazia.',
      ],
      [
        'Substituir a primeira medida e conservar R.',
        t`z'=(x_0+h)w_0+R`,
        'Os demais índices e todos os pesos permanecem iguais.',
      ],
      [
        'Distribuir o peso pelo parêntese.',
        t`z'=x_0w_0+hw_0+R`,
        'A multiplicação distribui sobre a soma de números reais.',
      ],
      [
        'Subtrair a nota antiga e cancelar os termos comuns.',
        t`z'-z=x_0w_0+hw_0+R-x_0w_0-R=hw_0`,
        'O sinal negativo afeta as duas parcelas da nota original.',
      ],
    ],
    trap: [
      'Multiplicar h também por cada peso dentro de R.',
      'A hipótese restringe a mudança à primeira medida.',
    ],
  },
  linhas: {
    premise:
      'Duas linhas reais de mesmo comprimento compartilham pesos e um viés b. Some a mesma constante h ao viés em ambas.',
    goal: 'A diferença entre as previsões permanece igual.',
    steps: [
      [
        'Nomear o produto interno de cada linha.',
        t`p_r=\sum_i X_{r,i}w_i`,
        'Separar os produtos identifica o que permanece fixo.',
      ],
      [
        'Escrever as notas antes e depois da alteração.',
        t`z_r=p_r+b,\qquad z_r'=p_r+b+h=z_r+h`,
        'A mudança é idêntica em cada linha.',
      ],
      [
        'Substituir as duas notas na diferença nova.',
        t`z'_1-z'_0=(z_1+h)-(z_0+h)`,
        'O segundo parêntese deve ser subtraído inteiro.',
      ],
      [
        'Distribuir o sinal negativo e cancelar.',
        t`z_1+h-z_0-h=z_1-z_0`,
        'O cancelamento exige a mesma mudança em ambas.',
      ],
    ],
    trap: [
      'Como a diferença se conserva, cada previsão individual também fica igual.',
      'As notas podem variar juntas. Uma translação preserva diferenças.',
    ],
  },
  correcao: {
    premise:
      'Uma entrada real x, viés fixo, passo unitário. Use a regra de correção baseada no erro anterior.',
    goal: 'A mudança da nota é o erro vezes o quadrado da medida.',
    steps: [
      [
        'Fixar o erro antes de alterar o modelo.',
        t`z=wx+b,\quad e=y-H_0(z)`,
        'Usar uma nova previsão durante a atualização mudaria a regra.',
      ],
      [
        'Substituir o peso atualizado na nova nota.',
        t`w'=w+ex,\qquad z'=(w+ex)x+b`,
        'O viés é o mesmo por hipótese.',
      ],
      [
        'Distribuir x e agrupar os fatores iguais.',
        t`z'=wx+exx+b=wx+ex^2+b`,
        'A escrita ao quadrado representa duas cópias de x no produto.',
      ],
      [
        'Cancelar o produto antigo e o viés.',
        t`z'-z=wx+ex^2+b-(wx+b)=ex^2`,
        'Se x for zero, a mudança também é zero.',
      ],
    ],
    trap: [
      'Concluir que a correção sempre elimina o erro de classificação.',
      'A mudança pode ser menor que a distância até o limiar.',
    ],
  },
};

export function bindProof(host, id, record) {
  const proof = chains[id];
  if (!proof) return;
  const { steps, trap } = proof;
  let done = 0;
  host.innerHTML =
    `<h3>Reconstrua a demonstração</h3><p>` +
    proof.premise +
    `</p><p><b>Objetivo</b> · ` +
    proof.goal +
    `</p>
 <p>Escolha a próxima justificativa nesta dedução guiada. Há um argumento inválido. O corretor compara a sequência proposta. Outras demonstrações podem existir.</p>
 <div data-chain></div><div data-choices></div><p role="status"></p><button class="secondary-button" data-again>Recomeçar a prova</button>`;
  const choices = host.querySelector('[data-choices]'),
    status = host.querySelector('[role=status]');
  function draw() {
    host.querySelector('[data-chain]').innerHTML = steps
      .slice(0, done)
      .map(
        ([title, math, why], i) =>
          '<b>' +
          (i + 1) +
          '. ' +
          title +
          '</b>' +
          katex.renderToString(math, { displayMode: true }) +
          '<p>' +
          why +
          '</p>',
      )
      .join('');
    choices.innerHTML =
      done === steps.length
        ? ''
        : [2, 4, 0, 3, 1]
            .filter((i) => i >= done)
            .map(
              (i) =>
                '<button class="secondary-button" data-choice="' +
                i +
                '">' +
                (steps[i] ?? trap)[0] +
                '</button>',
            )
            .join('');
    choices.querySelectorAll('button').forEach(
      (b) =>
        (b.onclick = () => {
          const i = +b.dataset.choice;
          if (i !== done) {
            status.textContent =
              i === steps.length ? trap[1] : 'Falta justificar uma etapa anterior. ' + steps[done][2];
            record('prova', false, done);
            return;
          }
          done++;
          status.textContent =
            done === steps.length
              ? 'Cadeia reconstruída. Tente escrevê-la sem olhar e identifique onde usou cada hipótese.'
              : 'Passo justificado. Escolha o próximo.';
          if (done === steps.length) record('prova', true, done);
          draw();
          (choices.querySelector('button') ?? host.querySelector('[data-again]')).focus({
            preventScroll: true,
          });
        }),
    );
  }
  host.querySelector('[data-again]').onclick = () => {
    done = 0;
    status.textContent = '';
    draw();
  };
  draw();
}
