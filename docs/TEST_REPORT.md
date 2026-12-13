# Relatório de execução · 13/12/2026

Linux, Node 24.22.3, npm 11.19.1, CPython 3.12.14, Chromium 156.0.8078.79, PyTorch 2.8.0+cpu no ambiente opcional. A referência é 607e5dd. Os resultados abaixo foram observados no computador de desenvolvimento.

| Comando | Referência | Após as alterações |
| --- | --- | --- |
| `npm ci` | 24 pacotes | 24 pacotes |
| `npm test` | 25 Node passaram, 1 opcional omitido, 8 Python passaram | 32 Node passaram, 1 opcional omitido, 11 Python passaram |
| `python3 -m unittest discover -s python` | 8 passaram | 11 passaram |
| `TORCH_PYTHON=/tmp/nm-pytorch/bin/python npm test` | 26 Node e 8 Python passaram | 33 Node e 11 Python passaram, nenhuma omissão |
| `npm run build` | Build concluído | Build concluído. Entrada de 476,00 kB e módulo carregado sob demanda de 74,19 kB antes de compressão |
| `npm run test:browser` | Passou | Passou, incluindo as atividades novas |
| Quatro notebooks em CPU | Executados em sequência | Executados novamente com `/tmp/nm-pytorch/bin/python scripts/check-notebooks.py` |
| Inspeção com Chromium | 228 rotas, 605 anotações KaTeX | 376 rotas, 936 anotações incluindo repetições no mapa |

O caminho de TORCH_PYTHON é local. Substitua por um Python com PyTorch. O ambiente opcional emitiu aviso sobre NumPy ausente. Os testes executados usam operações Torch que funcionaram sem NumPy. A execução do notebook de prática injeta seis soluções oficiais em memória antes dos respectivos testes. O bloco reservado dos dígitos conserva a configuração padrão. Não houve treino em GPU, inspeção da interface Jupyter ou validação de execução no Colab.

## Cobertura e correções

- A varredura `node scripts/audit-baseline.mjs /tmp/scan.json` percorre o build em 390 × 850. No segundo levantamento o script inicialmente identificou destinos novos fora do catálogo anterior. Passou a enumerar as onze aulas, mapa, caderno e 135 focos do mapa. Na última execução não houve exceções de página, destino desconhecido nos links internos do conteúdo, falha de KaTeX ou largura corporal superior ao viewport na abertura das páginas.
- As capturas locais a 360 e 1350 px expuseram uma lista sendo formatada como número em contar. A leitura agora usa a quantidade. Um teste verifica quatro fichas e a coleção vazia. Corrigido o deslocamento padrão dos casos Python de softmax, dois subscritos textuais fora do modo texto e uma justificativa curta demais na multiplicação.
- Os sete novos testes Node cobrem o grafo real e exemplos inválidos, extremos de controles, relações numéricas, os 56 casos de Python e soluções constantes incorretas, serialização, evidências e refutações. Os três testes Python cobrem traços de laço, filtragem do subconjunto e limites.
- O roteiro E2E bloqueia solicitações fora da origem do site, usa a subpasta de Pages, navega por fórmula via Enter, procura uma unidade, altera notas, percorre as quatro partes das onze aulas, cancela o Worker, inspeciona o retorno, verifica progressão, testa hipóteses, exporta e restaura um arquivo e confronta a chave antiga byte a byte.
- As verificações não estabelecem desempenho em aparelhos lentos ou com pouca memória. Faltam ensaios com tecnologias assistivas, outros motores de navegador, validação formal de provas, revisão independente da matriz e estudo pedagógico real. Não se mediu benefício educacional.
