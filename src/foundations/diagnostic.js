import { courses } from './lessons.js';
import { itinerary } from './graph.js';
import { graph } from './catalog.js';
import { evidence } from './record.js';
const probes = [
  'somar',
  'subtrair',
  'grupos',
  'programa',
  'fracao',
  'decimos',
  'nomes',
  'decisao',
  'indices',
  'acumular',
  'pares',
  'linhas',
  'correcao',
];
export function recommendation(answers, history) {
  const missed = probes.filter((id) => answers.get(id) === false);
  const strengths = probes.filter((id) => answers.get(id) === true);
  const need = new Set();
  for (const id of missed) {
    const path = itinerary(
      graph,
      id,
      (k) =>
        k !== id && (answers.get(k) === true || (answers.get(k) !== false && evidence(history, k).completed)),
    );
    path.forEach((k) => need.add(k));
  }
  return { missed, strengths, path: [...need] };
}
export function diagnostic(root, nav, data, save) {
  const answers = new Map();
  const number = data.events.filter((e) => e.kind === 'sondagem').length;
  let i = 0;
  root.innerHTML =
    nav +
    `<div class="nm-head"><div class="eyebrow">ORIENTAÇÃO · PRIMEIRO CLASSIFICADOR</div>
 <h1>Por onde começar?</h1><p>Responda de memória. Você pode pular uma conta ou encerrar a qualquer momento. Cada questão é uma pista para escolher o próximo estudo. Este diagnóstico não conclui aulas.</p></div>
 <section class="learning-card nm-plan"><div data-probe></div><button class="secondary-button" data-finish>Ver recomendação agora</button></section>`;
  const host = root.querySelector('[data-probe]'),
    finish = root.querySelector('[data-finish]');
  function report() {
    const { strengths, missed, path } = recommendation(answers, data);
    const link = (id) => '<a href="#/' + id + '">' + graph.get(id).title + '</a>';
    const entry = path[0] ?? probes[i] ?? 'correcao';
    host.innerHTML =
      '<div class="eyebrow">ORIENTAÇÃO DE ESTUDO</div><h2>' +
      strengths.length +
      ' acertos em ' +
      answers.size +
      ' questões respondidas ou puladas</h2>' +
      (missed.length
        ? '<p>Itens a retomar, incluindo questões puladas</p><div class="nm-tags">' +
          missed.map(link).join('') +
          '</div><p>Roteiro com bases ainda sem evidência suficiente, na ordem das dependências</p><div class="nm-tags">' +
          path.map(link).join('') +
          '</div>'
        : '<p>Continue com a próxima competência ou experimente o projeto. A sondagem não mede implementação independente.</p>') +
      '<div class="nm-actions"><a class="primary-button" href="#/' +
      entry +
      '">Estudar ' +
      graph.get(entry).title +
      '</a><a href="#/primeiro-modelo" class="secondary-button">Experimentar o projeto</a></div>';
    finish.hidden = true;
  }
  function draw() {
    if (i === probes.length) return report();
    const id = probes[i],
      u = courses.find((c) => c.id === id),
      variant = (number + i) % 6;
    const [prompt, target, reason] = u.exercise(variant + 3);
    host.innerHTML =
      `<div class="eyebrow">QUESTÃO ` +
      (i + 1) +
      ' / ' +
      probes.length +
      `</div><form class="nm-question"><label>` +
      prompt +
      `<input maxlength="25" autocomplete="off" required></label><div class="nm-actions"><button class="primary-button">Responder</button><button class="secondary-button" type="button" data-skip>Ainda não sei</button></div></form><p role="status"></p><button class="primary-button" data-continue hidden>Continuar →</button>`;
    const form = host.querySelector('form'),
      input = host.querySelector('input'),
      next = host.querySelector('[data-continue]'),
      status = host.querySelector('[role=status]');
    function answer(skip) {
      if (answers.has(id)) return;
      const raw = input.value.trim().replace('−', '-').replace(',', '.');
      if (!skip && !/^[+-]?(?:\d+\.?\d*|\.\d+)$/.test(raw)) {
        status.textContent = 'Digite um número ou escolha Ainda não sei.';
        return;
      }
      const ok = !skip && Math.abs(Number(raw) - target) < 1e-8;
      answers.set(id, ok);
      data.events.push({
        id,
        kind: skip ? 'pular' : 'sondagem',
        date: Date.now(),
        version: u.version,
        pass: ok,
        variant,
      });
      save();
      form.querySelectorAll('input,button').forEach((b) => (b.disabled = true));
      status.textContent = (ok ? 'Correto. ' : 'Para revisar. ') + reason + ' Resultado · ' + target + '.';
      next.hidden = false;
      next.focus();
      i++;
    }
    form.onsubmit = (e) => {
      e.preventDefault();
      answer(false);
    };
    host.querySelector('[data-skip]').onclick = () => answer(true);
    next.onclick = draw;
    if (i) input.focus();
  }
  finish.onclick = report;
  draw();
}
