let interpreter;

self.onmessage = async ({ data: { code, config, runtime } }) => {
  let outstanding = 100000;
  const output = (line, stream) => {
    if (outstanding <= 0) return;
    const text = String(line).slice(0, outstanding);
    outstanding -= text.length + 1;
    self.postMessage({ type: 'output', stream, text });
  };
  let namespace;
  try {
    if (!interpreter) {
      const { loadPyodide } = await import(/* @vite-ignore */ runtime + 'pyodide.mjs');
      interpreter = await loadPyodide({ indexURL: runtime });
    }
    interpreter.setStdout({ batched: line => output(line, 'stdout') });
    interpreter.setStderr({ batched: line => output(line, 'stderr') });
    self.postMessage({ type: 'running' });
    const dict = interpreter.globals.get('dict');
    try { namespace = dict(); } finally { dict.destroy(); }
    namespace.set('__name__', '__main__');
    if (config) namespace.set('config_json', JSON.stringify(config));
    const result = await interpreter.runPythonAsync(code, { globals: namespace, filename: 'neuralmath.py' });
    if (result?.destroy) result.destroy();
    self.postMessage({ type: 'done', results: namespace.get('result_json') ?? null });
  } catch (error) {
    self.postMessage({ type: 'error', text: error.message });
  } finally {
    namespace?.destroy();
  }
};
