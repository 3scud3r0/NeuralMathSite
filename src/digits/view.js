import { course, pageKeys, vocabulary } from './course.js';
import { escapeHtml, codeEditor, bindEditor } from '../python-editor.js';
import evaluator from './evaluate.py?raw';
import './style.css';

export function digitIntro() {
  return `<a class="digit-invite" href="#/digitos-1">
    <div><small>PROJETO DE PESQUISA · 5 ETAPAS</small><h2>Como a rede lê sua letra?</h2>
    <p>Desenhe um dígito, explore 1.797 exemplos reais e teste sua rede em outro cenário.</p></div>
    <span>Abrir projeto →</span></a>`;
}

export function digitsPage(i, progress) {
  const s = course[i];
  return `<div class="digits">
    <div class="digit-heading"><span>PROJETO DÍGITOS</span><a href="#/biblioteca">Biblioteca</a></div>
    <nav class="digit-nav" aria-label="Etapas do Projeto Dígitos">${course.map(({ tab, book }, j) => `<a ${i === j ? 'aria-current="step"' : ''} href="#/${pageKeys[j][0]}"><small>${progress[pageKeys[j][0]]?.passed ? '✓' : '0' + (j + 1)} · ${book}</small>${tab}</a>`).join('')}</nav>
    <div class="hero"><h1>${s.title}</h1><p>${s.intro}</p></div>
    <section class="digit-lab" aria-label="Laboratório de dígitos"><div role="status">Carregando as imagens locais…</div></section>
    <p class="digit-explore"><strong>Experimente</strong> · ${s.explore}</p>
    <details class="digit-origin"><summary>De onde vêm as imagens? Como separamos os dados?</summary>
    <p>Usamos 1.797 imagens de 8 × 8 pixels, obtidas por contagem de pixels acesos em blocos de 4 × 4 de uma imagem de 32 × 32. Cada nível varia de 0 a 16. O conjunto local é a partição optdigits.tes da UCI, redistribuída pelo scikit-learn. Embaralhamos por classe e separamos 1.197 imagens de treino, 300 de validação e 300 de teste. Cada classe tem 30 imagens em cada um dos dois últimos grupos.</p>
    <p>A média, os eixos principais, as distribuições de pixels e os parâmetros da rede são ajustados só com o treino. O desenho livre é uma consulta e nunca altera o treino. A separação é por imagem, sem controle por autor. As medidas são específicas desta divisão didática.</p>
    <a href="https://doi.org/10.24432/C50P49" target="_blank" rel="noreferrer">Alpaydin e Kaynak · Optical Recognition of Handwritten Digits · UCI (1998) ↗</a> · <a href="./third-party/digits.txt">CC BY 4.0 e transformações</a></details>
    <section class="learning-card field-guide">
      <div class="digit-heading"><span>DO EXEMPLO À DEMONSTRAÇÃO</span></div>
      <h2>Faça a conta à mão</h2><p>${s.hand}</p>
      <div class="digit-dictionary"><strong>Como ler a notação</strong>
      <div>${vocabulary[i].map(([name], j) => `<button data-word="${j}" aria-pressed="${j === 0}">${name}</button>`).join('')}</div>
      <p role="status">${vocabulary[i][0][1]}</p></div>
      ${s.proof.map(([title, p, math], j) => `<div class="proof-step"><span>${j + 1}</span><div><h3>${title}</h3><p>${p}</p>$$${math}$$</div></div>`).join('')}
      <div class="digit-caution"><strong>Onde o argumento pode falhar</strong><p>${s.caution}</p></div>
    </section>
    <section class="learning-card field-guide digit-gate">
      <h2>Portão de domínio</h2>
      <div class="digit-checks" aria-live="polite"></div>
      <form class="prep-question"><label class="gym-field">${s.gate[0]}<input name="answer" inputmode="decimal" required autocomplete="off"></label>
        <div class="flex-buttons"><button class="primary-button">Conferir cálculo</button><button type="button" class="secondary-button" data-hint>Dica</button></div>
        <p role="status"></p><details><summary>Resolução numérica</summary><p>${s.gate[3]}</p></details></form>
      <h2>Encontre o erro no código</h2><p>${s.coding}</p>
      <p>Execute o programa como está para localizar a primeira falha. Edite o corpo da função sem mudar o nome e execute de novo. A correção usa quatro entradas diferentes.</p>
      ${codeEditor(s.starter)}
      <div class="digit-verdict" role="status"></div>
      <details><summary>Primeira dica</summary><p>${s.hints[0]}</p><details><summary>Segunda dica</summary><p>${s.hints[1]}</p></details></details>
      <details class="solution"><summary>Gabarito comentado em Python</summary><code>${escapeHtml(s.solution)}</code><p>${s.reason}</p></details>
      <div class="digit-ref"><b>Leituras relacionadas</b> ${s.related.map((link) => `<a href="#/${link}">${link.toUpperCase()}</a>`).join(' ')}</div>
      <div class="journey-next"><a href="#/${i === 0 ? 'biblioteca' : pageKeys[i - 1][0]}">← ${i === 0 ? 'Biblioteca' : course[i - 1].tab}</a>
      <a href="#/${pageKeys[i + 1]?.[0] ?? 'construtor'}">${course[i + 1]?.tab ?? 'Criar uma rede'} →</a></div>
    </section>
  </div>`;
}

export function bindDigits(root, i, progress, save, parse) {
  const s = course[i],
    key = pageKeys[i][0],
    record = (progress[key] ??= {});
  const el = (selector) => root.querySelector(selector);
  const lab = el('.digit-lab');
  const entries = root.querySelectorAll('[data-word]');
  for (const button of entries) {
    button.onmouseenter =
      button.onfocus =
      button.onclick =
        () => {
          for (const entry of entries) entry.setAttribute('aria-pressed', String(button === entry));
          el('.digit-dictionary p').textContent = vocabulary[i][Number(button.dataset.word)][1];
        };
  }
  const code = el('.python-code');
  const form = el('.digit-gate form');
  const message = form.querySelector('[role=status]');
  const checks = [
    ['number', 'Cálculo'],
    ['code', 'Python'],
  ];
  if (i === 4) checks.push(['study', 'Teste e interpretação']);
  function update() {
    record.passed = checks.every(([field]) => record[field]);
    el('.digit-checks').innerHTML = checks
      .map(
        ([field, label]) =>
          `<span class="${record[field] ? 'achieved' : ''}">${record[field] ? '✓' : '○'} ${label}</span>`,
      )
      .join('');
    if (record.passed) el('[aria-current=step] small').textContent = '✓ · ' + s.book;
    if (!save()) el('.digit-checks').append('Sem armazenamento local.');
  }
  update();
  el('[data-hint]').onclick = () => (message.textContent = s.gate[2]);
  form.onsubmit = (e) => {
    e.preventDefault();
    const ok = Math.abs(parse(form.elements.answer.value) - s.gate[1]) < 1e-6;
    message.textContent = ok ? 'Correto! ' + s.gate[3] : s.gate[2];
    if (ok) {
      record.number = true;
      update();
    }
  };
  code.value = record.draft ?? s.starter;
  function draft() {
    record.draft = code.value;
    el('.digit-verdict').textContent = '';
    save();
  }
  code.oninput = draft;
  const stopEditor = bindEditor(root, {
    source: s.starter,
    filename: key + '.py',
    runner: evaluator,
    prepare: () => ({ source: code.value, name: s.starter.match(/def (\w+)/)[1], cases: s.cases }),
    onRun: () => {
      el('.digit-verdict').textContent = '';
    },
    onResult: (result) => {
      const ok = result.passed === s.cases.length;
      el('.digit-verdict').textContent = ok ? 'Os quatro cenários passaram. ' + s.reason : s.hints[0];
      if (ok) {
        record.code = true;
        update();
      }
    },
  });
  el('.python-reset').addEventListener('click', draft);
  let stopLab;
  Promise.all([import('./lab.js'), import('./samples.json')])
    .then(([module, { default: samples }]) => {
      if (lab.isConnected)
        stopLab = module.mount(lab, i, samples, progress, save, () => {
          record.study = true;
          update();
        });
    })
    .catch((error) => {
      lab.textContent = 'Não foi possível iniciar o laboratório. ' + error.message;
      console.error(error);
    });
  return () => {
    stopLab?.();
    stopEditor();
  };
}
