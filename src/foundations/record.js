import { start } from './index.js';
export const storageKey = 'neuralmath:fundamentos:v1';
const day = 86400000;
const known = new Set(start.map(([id]) => id));
export const empty = () => ({ version: 1, events: [], notes: {}, drafts: {}, bookmarks: [] });
const actions = [
  'calculo',
  'transferencia',
  'python',
  'pista',
  'solucao',
  'refutacao',
  'prova',
  'projeto',
  'sondagem',
  'pular',
];
export function restore(text) {
  if (text.length > 2000000) throw Error('Arquivo maior que 2 MB.');
  const data = JSON.parse(text);
  if (
    data?.version !== 1 ||
    !Array.isArray(data.events) ||
    !Array.isArray(data.bookmarks) ||
    [data.drafts, data.notes].some((x) => !x || typeof x !== 'object' || Array.isArray(x))
  )
    throw Error('Formato ou versão incompatível.');
  const out = empty();
  for (const e of data.events) {
    if (
      !known.has(e.id) ||
      !actions.includes(e.kind) ||
      typeof e.pass !== 'boolean' ||
      !Number.isSafeInteger(e.date) ||
      e.date < 0 ||
      e.date > Date.now() + day ||
      !Number.isInteger(e.variant) ||
      e.variant < 0 ||
      e.variant > 100000 ||
      e.version !== 1
    )
      throw Error('Tentativa incompatível.');
    const { id, kind, pass, date, variant, version } = e;
    out.events.push({ id, kind, pass, date, variant, version });
  }
  for (const key of ['notes', 'drafts']) {
    for (const [id, s] of Object.entries(data[key])) {
      if (
        (!known.has(id) && !(key === 'drafts' && id === 'primeiro-modelo')) ||
        typeof s !== 'string' ||
        s.length > 5000
      )
        throw Error('Texto incompatível.');
      out[key][id] = s;
    }
  }
  for (const id of data.bookmarks) {
    if (!known.has(id)) throw Error('Marcador desconhecido.');
    if (!out.bookmarks.includes(id)) out.bookmarks.push(id);
  }
  return out;
}
export function evidence(data, id, now = Date.now()) {
  const events = data.events.filter((e) => e.id === id);
  const attempted = events.filter((e) =>
    ['calculo', 'transferencia', 'python', 'refutacao', 'prova', 'projeto'].includes(e.kind),
  );
  const passed = (k) => attempted.some((e) => e.kind === k && e.pass);
  const completed = ['calculo', 'transferencia', 'python'].every(passed);
  let due = null,
    retained = 0,
    assisted = false,
    previousPass = false;
  for (const e of events) {
    if (e.kind === 'pista' || e.kind === 'solucao') {
      assisted = true;
      continue;
    }
    if (['refutacao', 'prova', 'projeto', 'sondagem', 'pular'].includes(e.kind)) continue;
    if (!e.pass) {
      due = e.date + day;
      retained = 0;
      previousPass = false;
      continue;
    }
    if (e.kind !== 'transferencia') continue;
    if (previousPass && due !== null && e.date >= due && !assisted) retained++;
    previousPass = true;
    due = e.date + [1, 3, 7, 14, 30][Math.min(retained, 4)] * day;
    assisted = false;
  }
  return {
    events,
    attempted,
    passed,
    completed,
    due,
    retained,
    review: due !== null && due <= now,
    errors: attempted.filter((e) => !e.pass).length,
  };
}
export function legacyDone(state, id) {
  return !!(
    state.reading[id]?.passed ||
    state.completed.includes(id) ||
    state.journey.includes(id) ||
    (id.startsWith('base-') && state.basics.includes(Number(id.slice(5))))
  );
}
