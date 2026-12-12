export function notebook(source) {
  const cells = source
    .split(/^# %%/m)
    .slice(1)
    .map((part, i) => {
      const md = part.startsWith(' [markdown]');
      const body = part.slice(part.indexOf('\n') + 1).trimEnd();
      return {
        id: 'transformer-' + i,
        cell_type: md ? 'markdown' : 'code',
        metadata: {},
        source: (md ? body.replace(/^# ?/gm, '') : body).split(/(?<=\n)/),
        ...(md ? {} : { outputs: [], execution_count: null }),
      };
    });
  return {
    cells,
    metadata: { kernelspec: { name: 'python3', display_name: 'Python 3', language: 'python' } },
    nbformat: 4,
    nbformat_minor: 5,
  };
}
