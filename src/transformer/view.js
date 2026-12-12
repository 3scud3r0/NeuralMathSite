import { explain } from './vocabulary.js';
import { units, routes } from './course.js';
import { codeEditor, bindEditor, escapeHtml } from '../python-editor.js';
import grade from './grade.py?raw';
import './style.css';

export function transformerPage(index, progress) {
  const s = units[index];
  return `<div class="tx">
   <div class="tx-mast"><a href="#/inicio">NeuralMath</a> / Transformer de bolso <span>${index + 1} de 5</span></div>
   <nav class="tx-nav" aria-label="Transformer de bolso">${units.map((u, i) => `<a href="#/${routes[i][0]}" ${i === index ? 'aria-current="step"' : ''}><b>${progress[routes[i][0]]?.passed ? '✓' : '0' + (i + 1)}</b>${u.tab}</a>`).join('')}</nav>
   <h1>${s.title}</h1><p class="tx-lead">${s.lead}</p>
   <section class="tx-lab" aria-label="Experimento do Transformer"><p role="status">Preparando o laboratório local…</p></section>
   <div class="tx-prompt"><strong>Experimente</strong> · ${explain(s.task)}</div>
   <details class="tx-method"><summary>O que está sendo treinado?</summary>
   <p>O modelo prevê um símbolo entre quatro. Cada frase contém três pares nome–símbolo e um nome repetido. Há quatro nomes disponíveis. A rede tem 1.380 parâmetros ajustáveis, duas camadas de atenção causal de uma cabeça, dimensão 12, RMSNorm sem ganho e conexões residuais. Para isolar a atenção, omitimos as camadas não lineares densas dos Transformers maiores.</p>
   <p>As associações vêm de permutações de quatro símbolos. Usamos regras de paridade par no treino e as ímpares para avaliação. O treino completo usa 864 sequências. As duas alternativas menores usam os mesmos 288 contextos, uma com a pergunta sempre na primeira posição e a outra com 96 perguntas por posição. A avaliação é sempre a mesma lista de 864 perguntas. A semente 42 mostra um caso de sucesso e as sementes 17 e 23 ajudam a testar a estabilidade.</p>
   <p>O navegador calcula pesos e gradientes localmente. O caderno reproduz o experimento em PyTorch com CPU, precisão dupla e as mesmas sequências pseudoaleatórias. O modelo aprende uma tarefa sintética de vocabulário fechado. Ele não produz texto livre.</p></details>
   <section class="learning-card field-guide tx-proof">
    <div class="tx-kicker">MATEMÁTICA · ${s.derivation.length} PASSOS</div>
    <h2>Comece com os números</h2><p>${explain(s.hand)}</p>
    <div class="tx-fold"><button class="secondary-button" data-fold>Abrir todos os passos</button><span>Leia na ordem ou escolha uma passagem.</span></div>
    ${s.derivation.map(([title, body, math], j) => `<details class="tx-step" ${j === 0 ? 'open' : ''}><summary><b>${j + 1}</b>${title}</summary><p>${explain(body)}</p>$$${math}$$</details>`).join('')}
    <aside class="tx-warning"><b>Limite da interpretação</b><p>${explain(s.caution)}</p></aside>
   </section>
   <section class="learning-card field-guide tx-code">
    <div class="tx-kicker">PORTÃO DE DOMÍNIO</div><div class="tx-checks" role="status"></div>
    <form class="prep-question"><label class="gym-field">${s.gate[0]}<input inputmode="decimal" name="answer" autocomplete="off" required></label>
      <div class="flex-buttons"><button class="primary-button">Conferir cálculo</button><button type="button" class="secondary-button" data-hint>Uma dica</button></div>
      <p role="status"></p><details><summary>Ver o cálculo resolvido</summary><p>${s.gate[3]}</p></details></form>
    <h2>Corrija a implementação</h2><p>${s.challenge}</p>
    <p>Execute o código inicial. Leia o primeiro caso que falhou e edite a função mantendo seu nome. O verificador roda quatro cenários em Python.</p>
    ${codeEditor(s.starter)}
    <div class="tx-message" role="status"></div>
    <details><summary>Primeira pista</summary><p>${s.help[0]}</p><details><summary>Segunda pista</summary><p>${s.help[1]}</p></details></details>
    <details class="solution"><summary>Gabarito comentado</summary><code>${escapeHtml(s.solution)}</code><p>${s.why}</p></details>
   </section>
   <section class="learning-card field-guide tx-reading"><div class="tx-kicker">LEITURA DE PESQUISA</div><h2><a href="${s.paper[1]}" target="_blank" rel="noreferrer">${s.paper[0]}</a></h2><p>${s.paper[2]}</p>
   <div class="tx-links">Revisar conceitos ${s.links.map((id) => `<a href="#/${id}">${id.replace('-', ' · ').toUpperCase()}</a>`).join('')}</div>
   <div class="journey-next"><a href="#/${routes[index - 1]?.[0] ?? 'memoria'}">← ${units[index - 1]?.tab ?? 'Memória e atenção'}</a><a href="#/${routes[index + 1]?.[0] ?? 'biblioteca'}">${units[index + 1]?.tab ?? 'Biblioteca'} →</a></div>
   </section></div>`;
}

export function bindTransformer(root, index, progress, save, parse) {
  const el = (s) => root.querySelector(s);
  const lab = el('.tx-lab'),
    unit = units[index],
    record = (progress[routes[index][0]] ??= {});
  const checks = [
    ['number', 'Cálculo'],
    ['coding', 'Python'],
  ];
  if (index === 4) checks.push(['run', 'Relatório']);
  function update() {
    record.passed = checks.every(([key]) => record[key]);
    el('.tx-checks').innerHTML = checks
      .map(
        ([key, label]) =>
          `<span class="${record[key] ? 'tx-solved' : ''}">${record[key] ? '✓' : '○'} ${label}</span>`,
      )
      .join('');
    if (record.passed) el('.tx-nav [aria-current] b').textContent = '✓';
    if (!save()) el('.tx-checks').append('Armazenamento indisponível neste navegador.');
  }
  update();
  const form = el('.tx-code form'),
    response = form.querySelector('[role=status]');
  el('[data-hint]').onclick = () => (response.textContent = unit.gate[2]);
  form.onsubmit = (e) => {
    e.preventDefault();
    const ok = Math.abs(parse(form.elements.answer.value) - unit.gate[1]) < 1e-6;
    response.textContent = ok ? 'Correto! ' + unit.gate[3] : unit.gate[2];
    if (ok) {
      record.number = true;
      update();
    }
  };
  for (const term of root.querySelectorAll('.tx [data-term]')) {
    const place = () =>
      term.classList.toggle('tx-edge', term.getBoundingClientRect().left + 230 > window.innerWidth);
    term.onpointerenter = term.onfocus = place;
  }
  const steps = [...root.querySelectorAll('.tx-step')],
    btn = el('[data-fold]');
  const allOpen = () => steps.every((d) => d.open);
  btn.onclick = () => {
    const open = !allOpen();
    steps.forEach((d) => (d.open = open));
  };
  steps.forEach(
    (d) =>
      (d.ontoggle = () => {
        btn.textContent = allOpen() ? 'Recolher passos' : 'Abrir todos os passos';
      }),
  );
  const code = el('.python-code');
  code.value = record.draft ?? unit.starter;
  code.oninput = () => {
    record.draft = code.value;
    el('.tx-message').textContent = '';
    save();
  };
  const dispose = bindEditor(root, {
    filename: routes[index][0] + '.py',
    source: unit.starter,
    runner: grade,
    prepare: () => ({ name: unit.starter.match(/def (\w+)/)[1], source: code.value, cases: unit.cases }),
    onResult: (r) => {
      const ok = r.passed === unit.cases.length;
      el('.tx-message').textContent = ok ? 'Passou nos quatro cenários. ' + unit.why : unit.help[0];
      if (ok) {
        record.coding = true;
        update();
      }
    },
  });
  el('.python-reset').addEventListener('click', code.oninput);
  let stop;
  import('./lab.js')
    .then(({ mount }) => {
      if (lab.isConnected)
        stop = mount(lab, index, progress, save, () => {
          record.run = true;
          update();
        });
    })
    .catch((error) => {
      lab.textContent = 'Não foi possível iniciar a simulação. ' + error.message;
      console.error(error);
    });
  return () => {
    stop?.();
    dispose();
  };
}
