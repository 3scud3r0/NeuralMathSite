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
  await el('[data-guess="-1"]').click();
  assert.match(await el('.predict-verdict').textContent(), /marcadores|confirmada/);
  await el('[data-pin]').click();
  await el('[name=experiment]').press('End');
  assert.match(await el('.difference').textContent(), /Variação/);
  await visit('mml-1', '.reading-code');
  await el('.prep-question input').fill('1');
  await el('.prep-question .primary-button').click();
  assert.equal(await el('.chapter-checks .solved').count(), 1);
  assert.equal(await el('.progress-card progress').getAttribute('value'), '0');
  await el('[data-clue]').click();
  await el('[data-clue]').click();
  assert.ok(await el('.clues p').last().isVisible());
  await el('.expression input').fill('4');
  await el('.expression .primary-button').click();
  await el('.test-result').filter({ hasText: 'esperado era 0' }).waitFor({ timeout: 45000 });
  await page.reload();
  assert.equal(await el('.expression input').inputValue(), '4');
  await el('.expression input').fill('((a+b)/2-p)**2');
  await el('.expression .primary-button').click();
  await el('.test-result.accepted').waitFor({ timeout: 45000 });
  assert.equal(await el('.chapter-checks .solved').count(), 2);
  await page.reload();
  await el('.chapter-checks strong').waitFor();
  assert.equal(await el('.progress-card progress').getAttribute('value'), '1');
  await visit('estufa-1', '[data-point]');
  const box = await el('[data-point="1"]').boundingBox();
  const x = box.x + box.width / 2,
    y = box.y + box.height / 2;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x, y - 35, { steps: 4 });
  await page.mouse.up();
  const reading = await el('[name=y1]').inputValue();
  assert.ok(Number(reading) > 1);
  await el('.prep-question input').fill('4');
  await el('.prep-question .primary-button').click();
  await visit('estufa-2', '[name=noise]');
  assert.equal(await el('[name=y1]').inputValue(), reading);
  assert.equal(await el('.progress-card progress').getAttribute('value'), '1');
  await el('[data-restore]').click();
  await visit('estufa-3', '[name=query]');
  await el('[name=query]').press('End');
  await visit('estufa-4', '[name=epochs]');
  await el('[name=epochs]').press('Home');
  await el('[data-next-step]').click();
  assert.equal(await el('[name=epochs]').inputValue(), '1');
  await el('[name=hidden]').uncheck();
  assert.match(await el('.live-study').textContent(), /congelado/);
  const notebook = page.waitForEvent('download');
  await el('[data-notebook]').click();
  assert.equal((await notebook).suggestedFilename(), 'estufa-pytorch.ipynb');
  await el('.reproduce summary').click();
  await el('[data-sync]').click();
  assert.match(await el('.python-code').inputValue(), /1, 0.6, False/);
  await el('.python-run').click();
  await el('.python-output').filter({ hasText: 'Validação 0.25' }).waitFor({ timeout: 45000 });
  await visit('digitos-1', '.space-digits canvas');
  await el('[data-group="4"]').click();
  assert.match(await el('[data-origin]').textContent(), /REAL 4/);
  await el('[name=keep]').press('End');
  await el('.restore-view').filter({ hasText: '100%' }).waitFor();
  await el('[data-action=clear]').click();
  await el('.digit-pad').press('Space');
  assert.match(await el('[data-origin]').textContent(), /DESENHO LIVRE/);
  await el('.prep-question input').fill('4');
  await el('.prep-question .primary-button').click();
  await el('.python-run').click();
  await el('.python-output').filter({ hasText: 'Resultado esperado' }).waitFor({ timeout: 45000 });
  await el('.python-code').fill(
    'def codificar(x, media, eixos):\n    return [sum((a-b)*c for a,b,c in zip(x,media,u)) for u in eixos]',
  );
  await el('.python-run').click();
  await el('.digit-verdict').filter({ hasText: 'quatro cenários passaram' }).waitFor({ timeout: 45000 });
  await visit('digitos-2', '.digit-matrix');
  assert.equal(await el('.progress-card progress').getAttribute('value'), '1');
  assert.match(await el('[data-origin]').textContent(), /DESENHO LIVRE/);
  await el('.case-list button').first().click();
  assert.match(await el('[data-origin]').textContent(), /VALIDAÇÃO/);
  await visit('digitos-3', '.evidence');
  await el('[data-action=peak]').click();
  await el('[name=alpha]').press('End');
  await visit('digitos-4', '.train-status');
  await el('.train-status').filter({ hasText: 'Treino concluído' }).waitFor();
  assert.match(await el('.validation-view').textContent(), /277 de 300/);
  await el('[name=target]').press('Home');
  await el('[name=amount]').press('End');
  assert.match(await el('.sensitivity-result').textContent(), /Probabilidade de 0/);
  await el('[name=epoch]').press('Home');
  assert.match(await el('.training-detail').textContent(), /época 0/);
  await visit('digitos-5', '[data-testar]');
  assert.equal(await el('[data-testar]').isDisabled(), true);
  await el('.trial-field textarea')
    .first()
    .fill('B deve reconhecer mais dígitos porque praticou o deslocamento.');
  await el('[data-validar]').click();
  await el('.trial-out').filter({ hasText: '265 / 300' }).waitFor();
  await el('[data-testar]').click();
  await el('.trial-notes textarea').fill(
    'O treino mudou o resultado. Testaria novas pessoas para conferir o efeito.',
  );
  await el('[data-register]').click();
  const report = page.waitForEvent('download');
  await el('[data-report]').click();
  assert.equal((await report).suggestedFilename(), 'relatorio-digitos.json');
  await page.reload();
  await el('.trial-out').filter({ hasText: 'Teste reservado' }).waitFor();
  assert.ok(await el('[data-testar]').isDisabled());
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
