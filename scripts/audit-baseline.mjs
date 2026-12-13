import { createServer, preview } from 'vite';
import { chromium } from 'playwright-core';
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
const git = (...args) => execFileSync('git', args, { encoding: 'utf8' }).trim();
const ref = git('rev-parse', 'HEAD');
const files = git('ls-files')
  .split('\n')
  .map((path) => {
    const raw = readFileSync(path),
      text = raw.toString('utf8'),
      lines = text.split('\n'),
      symbols = [],
      tests = [];
    if (path.endsWith('.json')) JSON.parse(text);
    const cells = path.endsWith('.ipynb')
      ? JSON.parse(text).cells.map((c, i) => [i + 1, c.cell_type, c.source[0]?.slice(0, 90).trim()])
      : undefined;
    for (const [i, line] of lines.entries()) {
      const m = line.match(/^\s*(?:export )?(?:async )?(?:(?:function|def|class) (\w+)|const (\w+) = .*?=>)/);
      if (m) symbols.push([i + 1, m[1] || m[2]]);
      if (/\btest\(['"]|def test_|await visit\(/.test(line)) tests.push([i + 1, line.trim().slice(0, 130)]);
    }
    return {
      path,
      bytes: raw.length,
      sha256: createHash('sha256').update(raw).digest('hex'),
      symbols,
      tests,
      cells,
    };
  });
const s = await createServer({ server: { middlewareMode: true }, appType: 'custom' });
const mod = (name) => s.ssrLoadModule('/src/' + name + '.js');
const { journeyLinks } = await mod('journey'),
  { libraryLinks } = await mod('library/view'),
  { acts } = await mod('curriculum'),
  { basics } = await mod('basics'),
  { scenes } = await mod('spatial'),
  { problems } = await mod('problems'),
  { gymTracks } = await mod('gym-content');
const labs = { ...(await mod('labs')).labs, ...(await mod('advanced-labs')).advancedLabs };
const lessons = { ...(await mod('lessons')).lessons, ...(await mod('advanced-lessons')).advancedLessons };
const chapters = (await mod('library/catalog')).chapters,
  tasks = (await mod('library/problems')).problems;
const rows = [
  ...journeyLinks,
  ...libraryLinks,
  ...acts.flatMap((a) => a.lessons),
  ...basics.map((v, i) => ['base-' + i, v.title]),
  ...scenes.map((v, i) => ['espaco-' + i, v.title]),
  ...acts.flatMap((a) => [
    ['ato-' + a.id, a.title],
    [a.id === 1 ? 'sandbox' : 'sandbox-' + a.id, 'Livre ' + a.id],
  ]),
  ...Object.entries(problems).flatMap(([id, list]) =>
    list.map((v, i) => ['pratica-' + id + '-' + i, v.title]),
  ),
  ...['inicio', 'memoria', 'construtor', 'ginasio', 'projeto', 'preparacao', 'pratica', 'espaco'].map(
    (id) => [id, id],
  ),
];
if (existsSync('src/foundations/catalog.js')) {
  const { graph } = await mod('foundations/catalog');
  const { learningLinks } = await mod('foundations/index');
  rows.push(...learningLinks, ...[...graph.values()].map((n) => ['mapa/' + n.id, 'Mapa · ' + n.title]));
}
const records = Object.fromEntries(rows.map(([id, title]) => [id, { title }]));
for (const [id, lesson] of Object.entries(lessons))
  Object.assign(records[id], {
    lab: labs[id].map((m) => m.title),
    gate: lesson.gate.prompt,
    investigation: (await mod('guides')).investigations[id].question,
  });
for (const ch of chapters)
  Object.assign(records[ch.id], {
    bridge: ch.bridge,
    gate: ch.gate[0],
    lab: ch.metric,
    implementation: tasks[ch.id].title,
  });
for (const [name, prop, prefix] of [
  ['basics', 'basics', 'base-'],
  ['training', 'training'],
  ['mathematics', 'mathematics'],
  ['digits/course', 'course', 'digitos-'],
  ['transformer/course', 'units', 'transformer-'],
  ['library/workshops', 'workshops', 'oficina-'],
  ['library/study', 'study', 'estufa-'],
  ['spatial', 'scenes', 'espaco-'],
]) {
  (await mod(name))[prop].forEach((ch, i) =>
    Object.assign(records[ch.id ?? prefix + (i + Number(!['base-', 'espaco-'].includes(prefix)))], {
      lab: ch.task ?? ch.explore ?? ch.action ?? ch.hypothesis,
      gate: ch.gate?.[0],
      implementation: ch.coding ?? ch.challenge ?? ch.exercise?.[0],
    }),
  );
}
records.ginasio.challenges = gymTracks.flatMap((t) =>
  t.challenges.map(({ id, title, type }) => ({ id, title, type })),
);
await s.close();
const server = await preview({ base: '/NeuralMathSite/', preview: { host: '127.0.0.1', port: 4166 } });
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH ?? '/usr/bin/chromium' });
const page = await browser.newPage({ viewport: { width: 390, height: 850 } });
const state = {
  completed: Object.keys(lessons),
  basics: basics.map((_, i) => i),
  journey: journeyLinks.map(([id]) => id),
};
await page.addInitScript((data) => localStorage.setItem('neuralmath:v1', JSON.stringify(data)), state);
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));
const addr = 'http://127.0.0.1:' + server.httpServer.address().port + '/NeuralMathSite/';
try {
  await page.goto(addr);
  await page.waitForSelector('main');
  for (const [id, record] of Object.entries(records)) {
    const info = await page.evaluate(async (key) => {
      if (location.hash !== '#/' + key)
        await new Promise((resolve) => {
          addEventListener('hashchange', () => setTimeout(resolve, 5), { once: true });
          location.hash = '/' + key;
        });
      const main = document.querySelector('main');
      for (let i = 0; i < 100 && !main.querySelector('h1'); i++)
        await new Promise((resolve) => setTimeout(resolve, 20));
      return {
        heading: main.querySelector('h1')?.textContent,
        formulas: [...main.querySelectorAll('annotation')].map((el) => el.textContent),
        links: [...new Set([...main.querySelectorAll('a[href^="#/"]')].map((a) => a.hash.slice(2)))],
        mathErrors: main.querySelectorAll('.katex-error').length,
        overflow: document.body.scrollWidth > 390,
        controls: main.querySelectorAll('input,textarea,select').length,
      };
    }, id);
    Object.assign(record, info);
  }
} finally {
  await browser.close();
  await server.close();
}
writeFileSync(
  process.argv[2] ?? 'inventory.json',
  JSON.stringify({ ref, files, records, errors }, null, 1) + '\n',
);
console.log(
  files.length,
  rows.length,
  Object.keys(records).length,
  errors,
  Object.values(records).flatMap((r) => r.formulas).length,
);
for (const [k, v] of Object.entries(records))
  if (!v.heading || v.mathErrors || v.overflow || v.links.some((i) => !records[i]))
    console.log(
      k,
      v.mathErrors,
      v.overflow,
      v.links.filter((i) => !records[i]),
    );
