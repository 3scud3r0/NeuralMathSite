export const escapeHtml = value => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');

export const pythonRuntimeUrl = () => new URL(import.meta.env.BASE_URL + 'python/', document.baseURI).href;

export function codeEditor(source) {
  return `<div class="python-editor">
    <div class="editor-header"><span><i></i> Python</span><span>Biblioteca padrão</span></div>
    <label class="sr-only" for="python-code">Código Python</label>
    <textarea id="python-code" class="python-code" spellcheck="false" autocapitalize="off" autocomplete="off" rows="13">${escapeHtml(source)}</textarea>
    <div class="editor-toolbar">
      <button type="button" class="primary-button python-run">Executar em Python</button>
      <button type="button" class="secondary-button python-stop" hidden>Interromper</button>
      <button type="button" class="secondary-button python-reset">Restaurar exemplo</button>
      <button type="button" class="secondary-button python-download">Baixar .py</button>
    </div>
    <div class="python-status" role="status">Pronto para editar e executar.</div>
    <pre class="python-output" aria-label="Saída do Python" tabindex="0" hidden></pre>
  </div>`;
}

export function bindEditor(container, { source, filename = 'exemplo.py', prepare, onResult, onRun, runner } = {}) {
  const textarea = container.querySelector('.python-code');
  const output = container.querySelector('.python-output');
  const status = container.querySelector('.python-status');
  const run = container.querySelector('.python-run');
  const stop = container.querySelector('.python-stop');
  const reset = container.querySelector('.python-reset');
  let worker;
  let timer;
  let running = false;
  const runtime = pythonRuntimeUrl();

  function finish(message) {
    running = false;
    if (runner) textarea.readOnly = false;
    clearTimeout(timer);
    run.disabled = false;
    reset.disabled = false;
    stop.hidden = true;
    status.textContent = message;
  }

  function append(text) {
    output.hidden = false;
    output.append(document.createTextNode(text + '\n'));
  }

  function terminate(message) {
    worker?.terminate();
    worker = undefined;
    finish(message);
  }

  function receive({ data }) {
    if (data.type === 'output') {
      append(data.text);
    } else if (data.type === 'running') {
      status.textContent = 'Executando…';
    } else if (data.type === 'error') {
      append(data.text);
      finish('A execução encontrou um erro. A saída indica a linha que precisa de revisão.');
    } else if (data.type === 'done') {
      finish('Execução concluída.');
      if (onResult) {
        try {
          if (typeof data.results !== 'string') throw new Error('Preencha result_json para gerar o relatório.');
          onResult(JSON.parse(data.results));
        } catch (error) {
          append(error.message);
          status.textContent = 'O código terminou. O relatório precisa seguir o formato do exemplo.';
        }
      }
    }
  }

  run.addEventListener('click', () => {
    if (running) return;
    const config = prepare?.();
    if (prepare && !config) return;
    output.textContent = '';
    output.hidden = true;
    status.textContent = worker ? 'Preparando o código…' : 'Carregando o interpretador Python…';
    if (!worker) {
      worker = new Worker(new URL('./python-worker.js', import.meta.url), { type: 'module' });
      worker.addEventListener('message', receive);
      worker.addEventListener('error', () => terminate('O interpretador não pôde iniciar. Tente executar novamente.'));
    }
    onRun?.();
    running = true;
    if (runner) textarea.readOnly = true;
    run.disabled = true;
    reset.disabled = true;
    stop.hidden = false;
    timer = setTimeout(() => terminate('Execução interrompida após 60 segundos.'), 60000);
    worker.postMessage({ code: runner ?? textarea.value, config, runtime });
  });

  stop.addEventListener('click', () => terminate('Execução interrompida.'));
  reset.addEventListener('click', () => {
    textarea.value = source;
    output.textContent = '';
    output.hidden = true;
    status.textContent = 'Exemplo restaurado.';
  });
  container.querySelector('.python-download').addEventListener('click', () => {
    const url = URL.createObjectURL(new Blob([textarea.value], { type: 'text/x-python;charset=utf-8' }));
    const download = document.createElement('a');
    download.href = url;
    download.download = filename;
    download.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });
  textarea.addEventListener('keydown', event => {
    if (textarea.readOnly || event.key !== 'Enter' || event.isComposing) return;
    event.preventDefault();
    if (event.ctrlKey || event.metaKey) {
      run.click();
      return;
    }
    const start = textarea.selectionStart;
    const lineStart = start === 0 ? 0 : textarea.value.lastIndexOf('\n', start - 1) + 1;
    const line = textarea.value.slice(lineStart, start);
    const indent = line.match(/^ */)[0] + (line.trimEnd().endsWith(':') ? '    ' : '');
    textarea.setRangeText('\n' + indent, start, textarea.selectionEnd, 'end');
  });
  return () => {
    clearTimeout(timer);
    worker?.terminate();
  };
}
