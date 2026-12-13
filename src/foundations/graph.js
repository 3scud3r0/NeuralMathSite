// Ordem pedagógica explícita. Os links opcionais nunca entram na ordenação.
export function buildGraph(nodes, routes, exercises) {
  const graph = new Map();
  for (const node of nodes) {
    if (!node.id || graph.has(node.id)) throw Error('Identificador duplicado ou vazio ' + node.id);
    if (!routes.has(node.id)) throw Error('Rota ausente ' + node.id);
    if (!node.exercises.length || node.exercises.some((k) => !exercises.has(k)))
      throw Error('Exercício ausente ' + node.id);
    if (
      ![node.title, node.aim, node.description, node.lab, node.criteria, ...node.formulas].every(
        (v) => typeof v === 'string' && v.trim(),
      ) ||
      !node.formulas.length ||
      !Number.isInteger(node.level) ||
      node.level < 0
    )
      throw Error('Competência incompleta ' + node.id);
    graph.set(node.id, { ...node, dependents: [], related: [] });
  }
  const visiting = new Set(),
    ordered = new Set();
  function visit(id) {
    if (visiting.has(id)) throw Error('Ciclo em ' + id);
    if (ordered.has(id)) return;
    const node = graph.get(id);
    visiting.add(id);
    for (const key of [...node.requires, ...node.recommended]) {
      const parent = graph.get(key);
      if (!parent) throw Error('Dependência ausente ' + key);
      if (node.requires.includes(key)) {
        visit(key);
        if (parent.level > node.level) throw Error('Nível incompatível ' + id);
        parent.dependents.push(id);
      } else parent.related.push(id);
    }
    visiting.delete(id);
    ordered.add(id);
  }
  for (const id of graph.keys()) visit(id);
  return graph;
}
export function itinerary(graph, id, stop = () => false) {
  const path = new Set();
  function include(key) {
    if (path.has(key) || stop(key)) return;
    graph.get(key).requires.forEach(include);
    path.add(key);
  }
  include(id);
  return [...path];
}
