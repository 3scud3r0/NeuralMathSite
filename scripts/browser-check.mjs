import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { chromium } from 'playwright-core';
import { preview } from 'vite';

const executablePath =
  process.env.CHROME_PATH ||
  ['/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser'].find(existsSync);
if (!executablePath) throw new Error('Defina CHROME_PATH para o navegador Chrome ou Chromium.');
const base = '/NeuralMathSite/';
const server = await preview({ base, preview: { host: '127.0.0.1', port: 4129 } });
const url = 'http://127.0.0.1:' + server.httpServer.address().port + base;
let browser;
try {
  browser = await chromium.launch({ executablePath });
  const page = await browser.newPage({ viewport: { width: 390, height: 850 } });
  const errors = [];
  page.setDefaultTimeout(12000);
  page.on('pageerror', (err) => errors.push(err.message));
  page.on('response', (r) => {
    if (r.status() >= 400) errors.push(r.url());
  });
  await page.route('**/*', (r) => (r.request().url().startsWith(url) ? r.continue() : r.abort()));
  const el = (s) => page.locator(s);
  async function visit(id, selector) {
    await page.goto(url + '#/' + id);
    await el(selector).first().waitFor({ state: 'attached' });
    assert.equal(await el('.katex-error').count(), 0, id);
    assert.equal(await page.evaluate(() => document.body.scrollWidth), 390, id);
    assert.deepEqual(errors, []);
  }
  await visit('inicio', '.compact canvas');
  await visit('jornada', '.journey-list');
  assert.equal(await el('.journey-list a').count(), 35);
  await visit('treino', '.journey-next');
  assert.match(await el('main').textContent(), /Conclua as etapas/);
  await visit('base-0', '.basic-fields');
  await visit('pratica', '.problem input');
  await el('.problem input').fill('5');
  await el('.problem form button').click();
  assert.equal(await el('.progress-card progress').getAttribute('value'), '1');
  await page.reload();
  await el('.problem').waitFor();
  assert.equal(await el('.progress-card progress').getAttribute('value'), '1');
  await visit('construtor', '[data-train]');
  await visit('biblioteca', '.book-card');
  assert.equal(await el('.book-card').count(), 4);
  await visit('mml-4', '[data-pin]');
  await el('[data-pin]').click();
  await el('[name=experiment]').press('End');
  assert.match(await el('.difference').textContent(), /Variação/);
  await visit('oficina-1', '.workshop');
  await el('[data-run]').click();
  await el('.workshop-results svg').waitFor({ timeout: 45000 });
  await visit('espaco-3', '.spatial-fields');
  await visit('vetores', '.gate-card');
  await visit('memoria', '.memory-plot svg');
  assert.deepEqual(errors, []);
  console.log('Navegação, conteúdo, progresso e Python validados no Chromium.');
} finally {
  await browser?.close();
  await server.close();
}
