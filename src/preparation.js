import { bindEditor, codeEditor } from './python-editor.js';

const source = `from math import log
from random import Random

# 1. Indexação: cada sublista é uma observação.
X = [[2, 1], [4, 3], [1, 0]]
w = [0.5, -1]
b = 0.25
print("forma de X:", (len(X), len(X[0])))
print("segunda observação, primeira característica:", X[1][0])

# 2. Produto linha por peso. strict=True detecta dimensões incompatíveis.
def predict(row):
    return sum(feature * weight
               for feature, weight in zip(row, w, strict=True)) + b

predictions = [predict(row) for row in X]
print("previsões:", predictions)

# 3. O log converte um produto em soma.
a, c = 0.5, 0.25
print("log do produto:", log(a * c))
print("soma dos logs:", log(a) + log(c))

# 4. A semente reproduz a divisão, sem depender do estado aleatório global.
order = list(range(len(X)))
Random(7).shuffle(order)
print("índices embaralhados:", order)
`;

export function preparationMarkup() {
  return `<div class="hero"><div class="eyebrow"><span class="eyebrow-dot"></span> PREPARAÇÃO</div>
    <h1>Python para acompanhar a matemática</h1>
    <p>Aprenda a ler as listas, funções e medidas que aparecem nas implementações. Volte a esta página sempre que a notação atrapalhar a leitura.</p></div>
  <a class="foundation-jump" href="#/programa">Primeiro contato com código? Comece com bits e instruções →</a>
  <a class="foundation-jump" href="#/nomes">De variáveis e laços ao primeiro classificador →</a>
  <div class="learning-card">
    <article>
      <h2>Da tabela à previsão</h2>
      <p>Imagine duas lojas. Cada linha descreve uma loja e cada coluna guarda uma medida. Para dar uma nota a cada loja você multiplica as medidas por pesos e soma uma parcela fixa.</p>
      <p>Rode o código e diga qual linha produz a primeira previsão. Depois troque um peso e veja como todas as previsões mudam.</p>
    </article>
    ${codeEditor(source)}
    <article class="preparation-notes">
      <h3>Índices, formas e funções</h3>
      <p>Em Python os índices começam em zero. Se a primeira loja tem valores 2 e 1, então <code>X[0][0]</code> vale 2 e <code>X[0][1]</code> vale 1. Três lojas com duas medidas formam uma tabela 3 × 2.</p>
      <p>Com pesos 0,5 e −1, os dois produtos para a primeira loja são 1 e −1. Some 1 + (−1) = 0 e acrescente 0,25. A previsão é 0,25. Uma função recebe a linha e retorna esse resultado. <code>zip</code> liga cada medida ao peso correspondente. <code>sum</code> acumula os produtos, como o símbolo de soma que aparece nas lições.</p>
      <h3>Exponencial, logaritmo e aleatoriedade</h3>
      <p>O log natural responde à pergunta “a que potência de e devo elevar para obter este número positivo?”. Ele desfaz a exponencial. Se e elevado a a e e elevado a b forem multiplicados, o expoente vira a+b. Por isso o log passa de produto a soma, um passo que reaparece na derivação das perdas.</p>
      <p>Uma semente inicia um gerador pseudoaleatório. Com os mesmos dados, código, gerador e semente, o embaralhamento pode ser repetido. Em pesquisa, registre as sementes e preserve a divisão quando comparar duas versões.</p>
    </article>
    <form class="prep-question">
      <label class="gym-field">Com pesos 1 e 2 e viés −1, quanto a linha (2, 1) produz?
        <input name="numeric" inputmode="decimal" autocomplete="off" required></label>
      <button class="primary-button">Conferir cálculo</button>
      <p class="prep-feedback" role="status"></p>
    </form>
  </div>
  <footer class="lesson-footer sandbox-footer"><a class="primary-button" href="#/vetores">Começar por vetores →</a></footer>`;
}

export function bindPreparation(section) {
  section.querySelector('.prep-question').addEventListener('submit', event => {
    event.preventDefault();
    const raw = event.target.elements.numeric.value.trim();
    const correct = raw !== '' && Number(raw.replace(',', '.')) === 3;
    section.querySelector('.prep-feedback').textContent = correct ? 'Correto. 2 × 1 + 1 × 2 − 1 = 3.'
      : 'Multiplique cada posição pelo peso correspondente. Some os produtos e acrescente −1.';
  });
  return bindEditor(section.querySelector('.python-editor'), { source, filename: 'preparacao.py' });
}
