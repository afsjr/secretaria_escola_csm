# Regression Watch: Identificação de Turmas em Gerenciar Alunos

> Identificador: `014-turmas-gerenciar-alunos`
> Data: `2026-11-28`

## Watch principal

| ID | Origem (arquivo, seção) | Regra esperada após mudança | Tipo de verificação | Sinal de violação |
|----|-------------------------|-----------------------------|---------------------|-------------------|
| W001 | `_reversa_sdd/addenda/001-tipos-curso.md#resumo-da-entrega` e `src/lib/alunos-turmas-utils.ts` | Turmas de curso `formacao` exibem rótulo `"Curso Livre"`, turmas `tecnico` ou com `tipo_curso` nulo exibem `"Técnico"`, e alunos com ambos exibem ambos os badges | presença | Aluno com dupla matrícula exibir apenas uma turma ou curso nulo ser omitido/classificado como Curso Livre |
| W002 | `requirements.md#RN-05`, `#RN-06` e `src/components/Tabs/GerenciarAlunosTab.ts` | No filtro padrão `Ativas`, aluno sem matrícula com `status_aluno = 'ativo'` exibe exatamente `"Sem turma associada"`, e falha na consulta exibe `"Turmas indisponíveis"` (nunca `"Sem turma associada"`) | presença | Erro de rede/consulta exibir `"Sem turma associada"` ou texto divergente da spec |
| W003 | `requirements.md#RN-07` | A aba "Gerenciar Alunos" e `getVinculosTurmasPorAlunos` permanecem estritamente somente leitura para vínculos de turma | ausência | Qualquer `insert`, `update` ou `delete` disparado durante listagem ou filtragem de turmas |
| W004 | `requirements.md#RF-09`, `#RN-08` e `src/components/Tabs/GerenciarAlunosTab.ts` | O filtro `#filtro-status-matricula` oferece os 6 modos (`ativo`, `todas`, `concluido`, `trancado`, `evadido`, `sem_turma_ativa`) e atua em interseção com a busca textual (nome, CPF, turma, `"Sem turma associada"`) sem afetar a tabela de inconsistências de CPF | presença | Filtro ignorar busca textual, ocultar linhas do painel de CPF ou deixar de exibir status histórico em matrículas não-ativas |
| W005 | `roadmap.md#3` (D-01) e `src/lib/academic-service.ts` | Carregamento de matrículas em `SecretariaView` usa consulta em lote (com chunking de 200 IDs e 0 consultas quando `alunos.length === 0`), sem N+1 e sem alterar `AdminService.listAlunos()` | presença | Número de queries em `matriculas` crescer linearmente com o número de alunos ou `listAlunos()` ganhar joins acoplados |

## Observações

Regras e pontos originalmente 🟡, sem peso de regressão:

- RN-04: alunos com múltiplas matrículas ativas em Cursos Livres listam todas as turmas sem omissão.
- D-05: listeners da aba `GerenciarAlunosTab` passaram a ser registrados diretamente no `container` (sem `setTimeout(..., 0)`), o que também fez o teste legado `deve filtrar alunos na busca` voltar a passar.
- Baseline de testes pré-existente (mantido sob observação): 3 falhas pré-existentes não relacionadas à feature 014 (`src/views/secretaria.test.ts` — fluxo de estágio / `scrollIntoView` em jsdom; e 2 testes de modais antigos em `src/components/Tabs/GerenciarAlunosTab.test.ts`).

## Histórico de re-extrações

### Re-extração 2026-12-07 12:30

| ID | Veredito | Observação |
|----|----------|------------|
| W001 | 🟢 verde | `alunos-turmas-utils.ts` e `domain.md#RB23` preservam rótulos `"Curso Livre"` / `"Técnico"` e dupla matrícula |
| W002 | 🟢 verde | `"Sem turma associada"` vs `"Turmas indisponíveis"` preservados em `GerenciarAlunosTab.ts` |
| W003 | 🟢 verde | `getVinculosTurmasPorAlunos` e listagem permanecem somente leitura |
| W004 | 🟢 verde | `#filtro-status-matricula` com 6 modos (`FILTRO_STATUS_MATRICULA_OPCOES`) em interseção com busca |
| W005 | 🟢 verde | Consulta em lote com chunking em `academic-service.ts:getVinculosTurmasPorAlunos` |

<!-- Preenchido pelo agente reverso ao rodar /reversa novamente. -->

## Arquivadas

<!-- Nenhuma. -->
