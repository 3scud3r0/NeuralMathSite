import { writeFileSync } from 'node:fs';
import { createServer } from 'vite';
const server = await createServer({
  server: { middlewareMode: true },
  appType: 'custom',
  logLevel: 'silent',
  optimizeDeps: { noDiscovery: true },
});
try {
  const { graph } = await server.ssrLoadModule('/src/foundations/catalog.js');
  const rows = [...graph.values()];
  const cell = (s) => String(s).replaceAll('|', '\\|').replace(/\s+/g, ' ').trim();
  const project = (n) => {
    if (['nomes', 'decisao', 'indices', 'acumular', 'pares', 'linhas', 'correcao'].includes(n.id))
      return 'Primeiro classificador';
    if (n.group === 'Primeiros passos')
      return n.id === 'programa' ? 'Codificação binária' : 'Leitura de duas pistas';
    if (n.group === 'Transformer' || n.group === 'Dígitos' || n.group === 'Estufa') return n.group;
    if (['MML', 'PRML', 'ESL', 'DL'].includes(n.group)) {
      const related = n.related.concat(n.dependents).filter((k) => k.startsWith('oficina-'));
      return related.join(', ') || 'Sem oficina específica';
    }
    return n.group === 'Oficinas' ? n.title : 'Jornada guiada';
  };
  let text = `# Matriz curricular

Gerada com \`node scripts/curriculum.mjs\`. O mapa cobre ${rows.length} unidades por rota. A rota pública do conteúdo usa \`#/ID\` e a da vizinhança usa \`#/mapa/ID\`. O índice representa a granularidade efetivamente cadastrada. As habilidades ainda sem unidade aparecem no [roteiro](ROADMAP.md).

As bases são requisitos de compreensão propostos. Recomendações aparecem entre parênteses. A coluna de avaliação indica a tarefa ou pergunta observável. Exercícios com sufixos são atividades dentro da página. Para uma lição de ato, o banco adicional usa \`pratica-ID-0\` a \`pratica-ID-4\`. A passagem indicada pode ser uma derivação, exemplo ou demonstração local. O campo não implica prova formal de todo o tema.

| Código | Situação | Limite |
| --- | --- | --- |
| F | Implementado e testado por cenários, referências de apoio e revisão interna de relações selecionadas | Falta revisão acadêmica independente e validação com participantes |
| L | Legado preservado, portão e rota catalogados, TeX e grafo verificados | Cobertura semântica parcial, sem revalidação individual das obras ou dos pré-requisitos externos |

`;
  for (const group of new Set(rows.map((n) => n.group))) {
    text +=
      '## ' +
      group +
      '\n\n| Unidade / ID | Bases (opcionais) | Laboratório | Primeira passagem | Projeto ou percurso | Evidência pedida | Atividades | Estado |\n| --- | --- | --- | --- | --- | --- | --- | --- |\n';
    for (const n of rows.filter((n) => n.group === group)) {
      const pass = n.proof[0];
      const items = [
        n.title + ' · `' + n.id + '`',
        n.requires.join(', ') + (n.recommended.length ? ' (' + n.recommended.join(', ') + ')' : '') ||
          'Nenhuma',
        n.lab,
        pass,
        project(n),
        n.criteria,
        n.exercises.join(', '),
        group === 'Primeiros passos' ? 'F' : 'L',
      ];
      text += '| ' + items.map(cell).join(' | ') + ' |\n';
    }
    text += '\n';
  }
  writeFileSync('docs/CURRICULUM.md', text.trimEnd() + '\n');
} finally {
  await server.close();
}
