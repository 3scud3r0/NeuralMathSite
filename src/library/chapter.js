export const tex = String.raw;
export function chapter(title, bridge, intuition, lab, numeric, formula, reasoning, gate, transfer) {
  const [input, min, max, step, start, metric, f, python] = lab;
  return {
    title,
    bridge,
    intuition,
    input,
    min,
    max,
    step,
    start,
    metric,
    f,
    python,
    numeric,
    formula,
    reasoning,
    gate,
    transfer,
  };
}
