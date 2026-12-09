# Evidencia defensiva: BUG-20261209-X5H3

- Origem: inspecao estatica de codigo e politicas em 2026-12-09
- Arquivos analisados: src/views/matriz.ts:210, src/views/audit-log.ts:127, src/views/professor.ts:943, src/views/professor-registrar-aula.ts:314
- Comportamento esperado: Todo texto proveniente do banco inserido em HTML ou textarea deve ser escapado com escapeHTML ou atribuido via DOM.
- Desvio observado: Quatro pontos em views interpolam descricao, acao ou conteudo diretamente no template.
- Onda planejada: Onda 1
