import { workshops, workshopCode } from './workshops.js';
import { codeEditor, bindEditor } from '../python-editor.js';

const fmt = (value) => Number(value.toPrecision(5)).toLocaleString('pt-BR', { maximumFractionDigits: 7 });
export const sessions = workshops.map((w, i) => ['oficina-' + (i + 1), w.title]);
export const sessionIndex = (id) => sessions.findIndex(([key]) => key === id);

export function workshopPage(i, progress) {
  const w = workshops[i],
    [key] = sessions[i];
  const [label, min, max, start] = w.control;
  return `<div class="hero"><a href="#/biblioteca" class="eyebrow">← BIBLIOTECA · OFICINA 0${i + 1}</a>
    <h1>${w.title}</h1><p>${w.intro}</p></div>
    <section class="learning-card field-guide workshop">
      <h2>Teste uma hipótese</h2><p>${w.hypothesis}</p>
      <div class="workshop-controls">
        <label>${label}<output>${start}</output><input name="parameter" type="range" min="${min}" max="${max}" value="${start}"></label>
        <button class="primary-button" data-run>Rodar experimento</button>
      </div>
      <div class="workshop-status" role="status"></div>
      <div class="workshop-results" hidden>
        <div class="plot-frame"><div class="plot"></div><div class="workshop-values"></div></div>
        <label>${w.axis}<output></output><input name="point" type="range" min="0"></label>
      </div>
      <details><summary>Editar o programa e baixar o arquivo Python</summary>${codeEditor(workshopCode(w))}</details>
      <h2>Faça a conta antes de generalizar</h2>
      <p>${w.example}</p>$$${w.formula}$$<p>${w.derivation}</p>
      <h2>Mude uma hipótese</h2><p>${w.mission}</p>
      <details><summary>Comparar com a análise do experimento</summary><p>${w.solution}</p></details>
      <form class="prep-question"><label class="gym-field">${w.gate[0]}<input name="answer" inputmode="decimal" required autocomplete="off"></label>
      <div class="flex-buttons"><button class="primary-button">Conferir resposta</button></div><p role="status">${progress[key]?.passed ? 'Oficina concluída.' : ''}</p>
      <details><summary>Gabarito comentado</summary><p>${w.gate[3]}</p></details></form>
      <div class="journey-next"><a href="#/biblioteca">Biblioteca</a><a href="#/${sessions[i + 1]?.[0] ?? 'projeto'}">${sessions[i + 1]?.[1] ?? 'Projeto de pesquisa'} →</a></div>
    </section>`;
}

export function bindWorkshop(root, i, record, save, parse) {
  const w = workshops[i],
    el = (s) => root.querySelector(s);
  const range = el('[name=parameter]'),
    cursor = el('[name=point]'),
    form = el('form'),
    launch = el('[data-run]');
  const feedback = form.querySelector('[role=status]'),
    status = el('.workshop-status');
  let rows = [];
  function draw() {
    const min = Math.min(0, ...rows.flatMap((r) => r.slice(1))),
      max = Math.max(1, ...rows.flatMap((r) => r.slice(1)));
    const x0 = rows[0][0],
      x1 = rows.at(-1)[0];
    const X = (x) => 64 + (410 * (x - x0)) / (x1 - x0),
      Y = (y) => 215 - (185 * (y - min)) / (max - min);
    const point = rows[cursor.valueAsNumber];
    const labels = [0, 1, 2, 3, 4]
      .map((j) => {
        const y = min + (j * (max - min)) / 4,
          x = x0 + (j * (x1 - x0)) / 4;
        return `<path stroke="#395563" d="M64 ${Y(y)}H474"/><text x="3" y="${Y(y) + 4}">${fmt(y)}</text>
        <text x="${X(x)}" y="238" text-anchor="middle">${fmt(x)}</text>`;
      })
      .join('');
    el('.plot').innerHTML =
      `<svg viewBox="0 0 500 254" fill="#dae9ff" font-size="11" aria-label="${w.labels.join(' e ')}">${labels}
      <path stroke="#eee" stroke-dasharray="4 4" d="M${X(point[0])} 24V215"/>
      ${['#60efcf', '#ffbf7f']
        .map(
          (
            color,
            j,
          ) => `<polyline stroke-width="2.5" stroke="${color}" fill="none" points="${rows.map((r) => X(r[0]) + ',' + Y(r[j + 1])).join(' ')}"/>
        <circle cx="${X(point[0])}" cy="${Y(point[j + 1])}" r="5" fill="${color}"/>`,
        )
        .join('')}</svg>`;
    cursor.previousElementSibling.value = fmt(point[0]);
    el('.workshop-values').innerHTML = w.labels
      .map((label, j) => `<span>${label} · ${fmt(point[j + 1])}</span>`)
      .join('');
  }
  function clear() {
    rows = [];
    el('.workshop-results').hidden = true;
    status.textContent = 'Rode novamente para conferir a alteração.';
  }
  range.oninput = () => {
    range.previousElementSibling.value = range.value;
    const editor = el('.python-code');
    if (!/^param = .*$/m.test(editor.value)) {
      status.textContent = 'Restaure a linha param = no editor para usar o controle.';
      return;
    }
    editor.value = editor.value.replace(/^param = .*$/m, 'param = ' + range.value);
    clear();
  };
  el('.python-code').oninput = clear;
  el('.python-reset').addEventListener('click', () => {
    range.value = startValue();
    range.oninput();
  });
  function startValue() {
    return w.control[3];
  }
  cursor.oninput = draw;
  launch.onclick = () => el('.python-run').click();
  const observer = new MutationObserver(() => {
    launch.disabled = el('.python-run').disabled;
    range.disabled = launch.disabled;
    status.textContent = el('.python-status').textContent;
  });
  observer.observe(el('.python-status'), { childList: true });
  form.onsubmit = (e) => {
    e.preventDefault();
    if (!rows.length) {
      feedback.textContent = 'Rode o experimento e inspecione os resultados antes de conferir.';
      return;
    }
    const correct = Math.abs(parse(form.elements.answer.value) - w.gate[1]) < 1e-6;
    feedback.textContent = correct ? 'Correto! ' + w.gate[3] : w.gate[2];
    if (correct) {
      record[sessions[i][0]] = { passed: true };
      save();
    }
  };
  const dispose = bindEditor(root, {
    source: workshopCode(w),
    filename: sessions[i][0] + '.py',
    onRun() {
      rows = [];
      el('.workshop-results').hidden = true;
    },
    onResult(data) {
      if (
        !Array.isArray(data) ||
        data.length < 2 ||
        data.length > 5000 ||
        !data.every(
          (r, j) =>
            Array.isArray(r) &&
            r.length === 3 &&
            r.every((v) => Number.isFinite(v) && Math.abs(v) < 1e12) &&
            (!j || r[0] > data[j - 1][0]),
        )
      )
        throw Error('Retorne uma lista de trios numéricos com primeira coordenada crescente.');
      rows = data;
      cursor.max = rows.length - 1;
      cursor.value = cursor.max;
      el('.workshop-results').hidden = false;
      draw();
    },
  });
  return () => {
    observer.disconnect();
    dispose();
  };
}
