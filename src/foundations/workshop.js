import { codeEditor, bindEditor, escapeHtml as esc } from '../python-editor.js';
import source from '../../python/first_classifier.py?raw';
import { tasks, initial, split, run, compare, seeds, script, logit } from './perceptron.js';
import { project, practiceRows } from './project.js';
import { codePanel, bindCode } from './inspector.js';
import { fmt } from './labs.js';

const key = 'neuralmath:perceptron:v1';
const x = (v) => 166 + 31 * v,
  y = (v) => 159 - 31 * v;
function plane(data, w, focus) {
  const ticks = Array.from({ length: 9 }, (_, i) => i - 4);
  const point = (p, train) => {
    const color = p.label ? '#77f0d7' : '#c2aeff',
      cx = x(p.x),
      cy = y(p.y);
    const shape = p.label
      ? `<circle cx="` + cx + `" cy="` + cy + `" r="5"`
      : `<rect x="` + (cx - 5) + `" y="` + (cy - 5) + `" width="10" height="10"`;
    return (
      `<g><title>` +
      [p.x, p.y].join(', ') +
      ` · ` +
      (train ? 'treino' : 'validação') +
      ` · classe ` +
      p.label +
      `</title>` +
      shape +
      ` stroke="` +
      color +
      `" stroke-width="2" fill="` +
      (train ? color : '#162340') +
      `"/>` +
      (p.id === focus?.id
        ? `<circle cx="` + cx + `" cy="` + cy + `" r="12" fill="none" stroke="#ffcb86" stroke-width="2"/>`
        : '') +
      (p.label !== p.truth
        ? `<path d="M` + (cx - 8) + ' ' + (cy + 8) + `l16 -16" stroke="#ff9faa" stroke-width="2"/>`
        : '') +
      '</g>'
    );
  };
  // Recorte exato da metade positiva do plano pelo quadrado visível.
  const corners = [
      [-4.5, -4.5],
      [4.5, -4.5],
      [4.5, 4.5],
      [-4.5, 4.5],
    ],
    polygon = [],
    cuts = [];
  const z = ([x, y]) => logit(w, { x, y });
  corners.forEach((a, i) => {
    const b = corners[(i + 1) % 4],
      za = z(a),
      zb = z(b);
    if (za >= 0) polygon.push(a);
    if (za >= 0 !== zb >= 0) {
      const t = za / (za - zb),
        cross = a.map((v, i) => v + t * (b[i] - v));
      cuts.push(cross);
      polygon.push(cross);
    }
  });
  const path = (points) => points.map(([u, v]) => x(u) + ',' + y(v)).join(' ');
  return (
    `<svg viewBox="0 0 332 336" role="img" aria-label="Fronteira após a atualização. Pesos ` +
    w.join(', ') +
    `. Consulte a tabela de previsões.">
 <rect x="26.5" y="19.5" width="279" height="279" fill="#33295b"/>` +
    (polygon.length ? '<polygon points="' + path(polygon) + '" fill="#134c50"/>' : '') +
    ticks
      .map(
        (t) =>
          `<path d="M26.5 ` +
          y(t) +
          `h279 M` +
          x(t) +
          ` 19.5v279" stroke="#f0f6ff" stroke-opacity="` +
          (t === 0 ? 0.5 : 0.13) +
          `"/><g fill="#c2cde3" font-size="12" text-anchor="middle"><text x="13" y="` +
          (y(t) + 4) +
          `">` +
          t +
          `</text><text x="` +
          x(t) +
          `" y="315">` +
          t +
          `</text></g>`,
      )
      .join('') +
    (cuts.length ? '<polyline points="' + path(cuts) + '" stroke="#fafaff" stroke-width="1.7"/>' : '') +
    data.train.map((p) => point(p, true)).join('') +
    data.valid.map((p) => point(p, false)).join('') +
    '<g fill="#f8faff" font-size="12"><text x="163" y="331">x</text><text x="12" y="14">y</text></g></svg>'
  );
}
export function workshop(root, nav, dataBook, save) {
  root.innerHTML =
    nav +
    `<div class="nm-head"><div class="eyebrow">PROJETO 01 · APRENDIZADO SUPERVISIONADO</div>
 <h1>Quando uma reta aprende?</h1>
 <p>Uma máquina recebe duas medidas de cada fruta e tenta separá-las em duas classes. Treine um perceptron com exemplos rotulados e investigue se ele precisa deslocar a fronteira para acertar frutas que ficaram fora do treino.</p>
 <div class="nm-tags"><a href="#/pares">Produto interno</a><a href="#/linhas">Pesos e viés</a><a href="#/correcao">Correção de um erro</a></div></div>
 <section class="learning-card nm-plan">
 <h2>1. Escolha o problema</h2>
 <p>Dados sintéticos. Cada ponto tem uma medida horizontal x e uma vertical y. Reservamos 27 dos 81 pontos para validação. O treino usa só os outros 54. Uma época é uma passagem por esses 54 pontos.</p>
 <div class="nm-config">
 <label>Regra das etiquetas<select name="task">` +
    Object.entries(tasks)
      .map(([v, [name]]) => '<option value="' + v + '">' + name + '</option>')
      .join('') +
    `</select></label>
 <label>Etiquetas invertidas no treino<select name="noise"><option>0</option><option>4</option><option>8</option></select></label>
 <label>Épocas <output data-epochs></output><input name="epochs" type="range" min="1" max="15" value="4"></label></div>
 <p data-task></p>
 <details><summary>Como testar o papel do viés?</summary><p>Compare a regra completa com uma versão que mantém b em zero. Essa remoção controlada chama-se ablação. Com b igual a zero, a nota da origem é sempre zero, portanto o palpite ali é sempre 1. Onde está a origem na sua regra?</p>
 <p>Escreva uma previsão que possa falhar. Por exemplo, preveja ao menos dois acertos adicionais na média das cinco ordens e rejeite essa previsão se a média ficar abaixo de dois. Mantenha a regra, o ruído e o número de épocas iguais no par.</p></details>
 <label>Hipótese e condição de refutação<textarea name="hypothesis" maxlength="900" rows="3" placeholder="Espero que… porque… Vou rever a hipótese se…"></textarea></label>
 <div class="nm-actions"><button class="primary-button" data-start>Registrar previsão e treinar</button><button class="secondary-button" data-free>Explorar sem registro</button><button class="secondary-button" data-clear>Restaurar controles</button></div>
 <p role="status" data-message></p>
 </section>
 <div data-experiment hidden>
 <h2>2. Acompanhe cada decisão</h2><p data-prediction></p>
 <div class="nm-config"><label>Ordem dos exemplos<select name="seed">` +
    seeds.map((s) => '<option>' + s + '</option>').join('') +
    `</select></label>
 <label>Regra<select name="bias"><option value="1">Treinar o viés</option><option value="0">Viés fixo em zero</option></select></label></div>
 <div class="nm-lab">
 <div class="nm-net-top"><span data-counter></span><span>REPRODUÇÃO DO TREINO</span></div>
 <div class="nm-grid"><div class="nm-figure" data-plane></div><div><div data-detail></div>
 <div class="nm-readout"><strong data-validation></strong><span>acertos na validação</span></div>
 <p data-training></p></div></div>
 <div class="nm-sliders"><label>Passo <output data-index></output><input name="step" type="range" value="0" min="0"></label></div>
 <div class="nm-actions"><button data-begin>Início</button><button data-prev>← Voltar</button><button data-play>Reproduzir</button><button data-next>Avançar →</button><button data-end>Fim</button></div>
 <p>● Círculo verde indica classe 1. ■ Quadrado lilás indica 0. O fundo mostra o palpite. A linha branca marca a nota zero quando a fronteira cruza o painel. Pontos cheios são de treino, vazados de validação. O anel marca o último exemplo e o risco rosa marca uma etiqueta invertida.</p></div>
 <details class="nm-personal"><summary>Inspecionar os 81 pontos e as previsões</summary><div class="nm-scroll" data-table></div></details>
 <section class="learning-card nm-plan"><h2>3. Compare os resultados finais</h2>
 <p>Os resultados abaixo usam todas as épocas, mesmo se a reprodução estiver pausada. Os dois modelos começam zerados e recebem as mesmas frutas na mesma ordem em cada par. Somente o treino do viés muda. Um modelo de referência prevê a classe mais frequente do treino, escolhendo 1 em empate.</p>
 <div data-report></div>
 <details><summary>Por que a reta falha com sinais opostos?</summary><p>Considere (1,1) e (−1,−1). Seus rótulos são 0, então as duas notas precisariam ser negativas. Ao somá-las, os termos com x e y se anulam e sobra 2b negativo. Já (1,−1) e (−1,1) pedem classe 1. A soma das notas também vale 2b e teria de ser pelo menos zero. As exigências são incompatíveis. Isso prova uma limitação na grade completa, mesmo sem ruído. Experimente criar uma terceira medida x vezes y no Python.</p></details>
 <details><summary>Reproduzir e modificar em Python</summary>
 <p>O código abaixo reproduz o ensaio completo no navegador ou em CPU com Python 3.10+. A edição é livre e não modifica o relatório acima. Baixe suas alterações antes de iniciar outro ensaio. Execute apenas código confiável.</p>
 <p>shuffle copia e troca posições usando uma sequência determinística de inteiros. dataset enumera os pares, separa os conjuntos e inverte os primeiros rótulos de treino escolhidos. predict testa a nota. fit chama essa função uma vez por exemplo e atualiza os pesos. evaluate conta os acertos sem mudar os parâmetros.</p>
 <div data-python></div></details>
 <label>Interpretação, falhas e limites<textarea name="analysis" rows="3" maxlength="1200"></textarea></label>
 <div class="nm-actions"><button class="primary-button" data-interpret>Acrescentar interpretação</button><button class="secondary-button" data-json>Exportar ensaio JSON</button></div><p role="status" data-status></p>
 </section></div>
 <section class="learning-card nm-plan"><h2>Desafio independente · programe uma época</h2>
 <p>Antes de consultar a implementação completa, escreva o treino para uma sequência curta. Cada exemplo tem duas medidas e uma etiqueta. Inspecione o estado após cada erro. Este desafio é separado do ensaio com 54 frutas.</p>
 <details><summary>Resolver em Python</summary><div data-project>
 <p>Treino de inspeção · [[2, 1, 0], [1, 1, 1], [2, 1, 0]]. A saída do código é comparada com 24 casos. A execução guiada não concede crédito.</p>
 <label>Parâmetro observado<select name="coefficient"><option value="0">u · peso horizontal</option><option value="1">v · peso vertical</option><option value="2">b · viés</option></select></label>
 <details><summary>Pista · primeiro exemplo</summary><p>A nota inicial é zero. O empate gera palpite 1 e a primeira etiqueta vale 0. O erro é −1. Os novos pesos são 0 − 2 = −2 e 0 − 1 = −1. O novo viés é −1.</p></details>
 ${codePanel(project)}</div></details></section>
 <section class="learning-card nm-plan"><h2>Diário de hipóteses</h2><p>Cada registro recebe uma nova entrada. Este histórico local pode ser alterado fora do site. Não equivale a um pré-registro independente.</p><div data-history></div></section>`;
  const el = (s) => root.querySelector(s),
    field = (n) => el('[name="' + n + '"]'),
    panel = el('[data-experiment]'),
    msg = el('[data-message]'),
    step = field('step');
  let frames,
    data,
    index = 0,
    timer,
    dispose,
    session;
  const config = () => ({
    task: field('task').value,
    epochs: +field('epochs').value,
    noise: +field('noise').value,
  });
  function pause() {
    clearInterval(timer);
    timer = null;
    el('[data-play]').textContent = 'Reproduzir';
  }
  function cleanup() {
    pause();
    dispose?.();
    dispose = null;
  }
  function setup() {
    cleanup();
    panel.hidden = true;
    const c = config();
    msg.textContent = '';
    el('[data-epochs]').value = c.epochs;
    el('[data-task]').textContent = tasks[c.task][1];
  }
  function table() {
    const { w } = frames[index];
    el('[data-table]').innerHTML =
      '<table><thead><tr><th>Conjunto</th><th>(x, y)</th><th>Rótulo usado</th><th>Nota</th><th>Palpite</th></tr></thead><tbody>' +
      [...data.train, ...data.valid]
        .map(
          (p, i) =>
            '<tr><td>' +
            (i < 54 ? 'Treino' : 'Validação') +
            '</td><td>(' +
            p.x +
            ', ' +
            p.y +
            ')</td><td>' +
            p.label +
            (p.label !== p.truth ? ' *' : '') +
            '</td><td>' +
            logit(w, p) +
            '</td><td>' +
            Number(logit(w, p) >= 0) +
            '</td></tr>',
        )
        .join('') +
      '</tbody></table>';
  }
  function draw(i) {
    index = Math.min(frames.length - 1, Math.max(0, i));
    step.value = index;
    const { epoch, w, p, z, error, guess, delta, train, valid } = frames[index];
    el('[data-counter]').textContent = 'ÉPOCA ' + epoch + ' / ' + session.config.epochs;
    el('[data-index]').value = index + ' / ' + (frames.length - 1);
    el('[data-plane]').innerHTML = plane(data, w, p);
    const old = frames[index - 1]?.w;
    el('[data-detail]').innerHTML =
      (p
        ? `<b>Entrada (` +
          p.x +
          ', ' +
          p.y +
          `) · alvo ` +
          p.label +
          `</b><p>Nota anterior<br>` +
          old[0] +
          ' × (' +
          p.x +
          ') + ' +
          old[1] +
          ' × (' +
          p.y +
          ') + (' +
          old[2] +
          ') = ' +
          z +
          `<br>Erro · ` +
          p.label +
          ' − ' +
          guess +
          ' = ' +
          error +
          `</p><p>Pesos e viés<br>[` +
          old.join(', ') +
          '] + [' +
          delta.join(', ') +
          ']</p>'
        : '<p>Pesos zerados. A nota empata em zero para todos os pontos, logo todos recebem palpite 1.</p>') +
      '<b>Estado atual · [' +
      w.join(', ') +
      ']</b>' +
      (p ? '<p>Nova nota desse exemplo · ' + logit(w, p) + '</p>' : '');
    el('[data-training]').textContent = train + ' / 54 acertos no treino';
    el('[data-validation]').textContent = valid + ' / 27';
    el('[data-prev]').disabled = index === 0;
    el('[data-next]').disabled = index === frames.length - 1;
    if (index === frames.length - 1) pause();
    if (el('[data-table]').closest('details').open) table();
  }
  function replay(i) {
    pause();
    frames = run(session.config, +field('seed').value, field('bias').value === '1');
    step.max = frames.length - 1;
    draw(i);
  }
  function report({ majority, baseline, rows, avg, sd }) {
    return (
      '<p>Classe majoritária ' +
      majority +
      ' · ' +
      baseline +
      ' de 27 acertos na validação.</p><div class="nm-scroll"><table><thead><tr><th>Ordem</th><th>Com viés</th><th>Sem viés</th><th>Diferença</th></tr></thead><tbody>' +
      rows
        .map(
          (r) =>
            '<tr><td>' +
            r.seed +
            '</td><td>' +
            r.withBias +
            '</td><td>' +
            r.without +
            '</td><td>' +
            r.diff +
            '</td></tr>',
        )
        .join('') +
      '</tbody></table></div><p>Diferença média · <b>' +
      fmt(avg) +
      '</b> acertos em 27. Desvio padrão amostral · ' +
      fmt(sd) +
      '.</p><p>Subtraia em cada linha e divida a soma das cinco diferenças por cinco. Para medir dispersão, subtraia a média de cada diferença, eleve ao quadrado, some, divida por quatro e tome a raiz quadrada, o valor não negativo cujo quadrado dá esse resultado. Isso mede sensibilidade à ordem nesta divisão fixa. Reutilizar a validação para escolher regras impede tratá-la como teste final independente.</p>'
    );
  }
  function history() {
    const rows = JSON.parse(localStorage.getItem(key) ?? '[]');
    if (!Array.isArray(rows)) throw Error();
    return rows;
  }
  function showHistory() {
    const host = el('[data-history]');
    try {
      const rows = history();
      host.innerHTML =
        rows
          .slice()
          .reverse()
          .map(
            (r, i) =>
              '<details><summary>Ensaio ' +
              (rows.length - i) +
              ' · ' +
              esc(tasks[r.config.task][0]) +
              ' · ' +
              esc(new Date(r.date).toLocaleString('pt-BR')) +
              '</summary><p>' +
              esc(r.hypothesis) +
              '</p><p>' +
              esc(r.config.epochs) +
              ' épocas · ' +
              esc(r.config.noise) +
              ' inversões</p><p>Diferença média · ' +
              esc(r.result.avg) +
              '</p>' +
              r.notes
                .map(
                  (n) => '<p>' + esc(new Date(n.date).toLocaleString('pt-BR')) + ' · ' + esc(n.text) + '</p>',
                )
                .join('') +
              '</details>',
          )
          .join('') || '<p>Nenhum ensaio registrado neste navegador.</p>';
    } catch {
      host.textContent = 'Histórico local indisponível. Use a exportação JSON.';
    }
  }
  function store(entry, append) {
    const rows = history();
    if (append) rows.push(entry);
    else {
      const pos = rows.findIndex((r) => r.id === entry.id);
      if (pos < 0 || rows[pos].notes.length !== entry.notes.length - 1) throw Error();
      rows[pos].notes.push(entry.notes.at(-1));
    }
    localStorage.setItem(key, JSON.stringify(rows));
    showHistory();
  }
  function begin(register) {
    const hypothesis = field('hypothesis').value.trim();
    if (register && !hypothesis) {
      msg.textContent = 'Registre uma previsão ou use a exploração livre.';
      field('hypothesis').focus();
      return;
    }
    cleanup();
    const c = config();
    data = split(c);
    session = {
      version: 1,
      id: crypto.randomUUID?.() ?? Array.from(crypto.getRandomValues(new Uint32Array(4))).join('-'),
      date: Date.now(),
      config: c,
      hypothesis: register ? hypothesis : 'Exploração livre',
      notes: [],
      result: compare(c),
      registered: false,
    };
    if (register) {
      try {
        session.registered = true;
        store(session, true);
        msg.textContent = 'Previsão registrada. Alterar o formulário inicia outro ensaio.';
      } catch {
        session.registered = false;
        msg.textContent = 'Falha ao gravar. Ensaio disponível para exportação.';
      }
    } else msg.textContent = 'Exploração livre. O diário permanece inalterado.';
    panel.hidden = false;
    el('[data-prediction]').textContent = 'Previsão deste ensaio · ' + session.hypothesis;
    field('analysis').value = '';
    el('[data-status]').textContent = '';
    el('[data-report]').innerHTML = report(session.result);
    const python = script(c, source);
    el('[data-python]').innerHTML = codeEditor(python);
    dispose = bindEditor(el('[data-python]'), { source: python, filename: 'primeiro_classificador.py' });
    replay(0);
    panel.scrollIntoView({ block: 'start' });
  }
  for (const n of ['task', 'epochs', 'noise']) field(n).oninput = setup;
  el('[data-start]').onclick = () => begin(true);
  el('[data-free]').onclick = () => begin(false);
  el('[data-clear]').onclick = () => {
    for (const k in initial) field(k).value = initial[k];
    field('seed').selectedIndex = field('bias').selectedIndex = 0;
    field('hypothesis').value = '';
    setup();
  };
  el('[data-interpret]').onclick = () => {
    const text = field('analysis').value.trim(),
      status = el('[data-status]');
    if (!text) {
      status.textContent = 'Escreva uma interpretação antes de acrescentar ao ensaio.';
      return;
    }
    session.notes.push({ date: Date.now(), text });
    field('analysis').value = '';
    status.textContent = 'Interpretação disponível no arquivo do ensaio.';
    if (session.registered)
      try {
        store(session, false);
        status.textContent = 'Interpretação acrescentada ao diário.';
      } catch {
        status.textContent = 'Diário indisponível ou modificado. Exporte o ensaio para guardar o texto.';
      }
  };
  el('[data-json]').onclick = () => {
    const a = document.createElement('a');
    a.download = 'ensaio-perceptron.json';
    a.href = URL.createObjectURL(
      new Blob([JSON.stringify({ ...session, data }, null, 2)], { type: 'application/json' }),
    );
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  };
  step.oninput = () => {
    pause();
    draw(+step.value);
  };
  field('hypothesis').oninput = () => {
    if (!panel.hidden)
      msg.textContent = 'Rascunho para o próximo ensaio. A hipótese da execução anterior foi preservada.';
  };
  field('seed').onchange = field('bias').onchange = () => replay(index);
  el('[data-table]').closest('details').ontoggle = (e) => {
    if (e.target.open && frames) table();
  };
  for (const [key, i] of [
    ['begin', () => 0],
    ['prev', () => index - 1],
    ['next', () => index + 1],
    ['end', () => frames.length - 1],
  ]) {
    el('[data-' + key + ']').onclick = () => {
      pause();
      draw(i());
    };
  }
  el('[data-play]').onclick = () => {
    if (timer) return pause();
    if (index === frames.length - 1) draw(0);
    timer = setInterval(() => draw(index + 1), 360);
    el('[data-play]').textContent = 'Pausar';
  };
  const projectHost = el('[data-project]');
  function record(kind, pass) {
    dataBook.events.push({
      id: 'correcao',
      kind: kind === 'python' ? 'projeto' : kind,
      version: 1,
      variant: 0,
      date: Date.now(),
      pass,
    });
    save();
  }
  projectHost.querySelector('details').ontoggle = (e) => {
    if (e.target.open) record('pista', false);
  };
  const runner = bindCode(
    projectHost,
    project,
    () => [practiceRows, +field('coefficient').value],
    (code) => {
      dataBook.drafts['primeiro-modelo'] = code;
      save();
    },
    record,
    dataBook.drafts['primeiro-modelo'],
  );
  field('coefficient').onchange = runner.changed;
  runner.changed();
  setup();
  showHistory();
  return () => {
    cleanup();
    runner.dispose();
  };
}
