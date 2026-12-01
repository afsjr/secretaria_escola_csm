# Medição Antes e Depois: OPP-20261030-OFZQ

## Resumo executivo

A otimização eliminou as consultas redundantes a `AcademicService.getAlunosDaTurma(turmaId)` na montagem de `ProfessorTurmasView`, compartilhando uma única Promise por turma entre todas as chamadas de notas (`loadAlunosDaDisciplina`) e frequência (`loadFrequenciaAlunos`).

## Complexidade assintótica

Sejam `T` o número de turmas, `D` o número total de disciplinas exibidas (soma de `N` por turma) e `A` a quantidade média de matrículas por turma:

| Dimensão | Antes | Depois | Ganho |
|---|---|---|---|
| Consultas a `getAlunosDaTurma` | `O(D + T)` (`N + 1` por turma) | `O(T)` (`1` por turma) | Elimina `D` consultas redundantes |
| Memória em voo (payloads) | `O((D + T) * A)` | `O(T * A)` | Apenas 1 resposta por turma |

## Medição observada na suíte (Vitest)

| Cenário medido | Antes (`safety-net/before.txt`) | Depois (`safety-net/after.txt`) | Redução |
|---|---|---|---|
| 1 turma com 5 disciplinas | `6` chamadas | `1` chamada | `-83,3%` |
| 2 turmas (3 e 2 disciplinas) | `7` chamadas | `2` chamadas | `-71,4%` |
| Fallback direto (chamador isolado) | `1` chamada por invocação | `1` chamada por invocação | Compatibilidade mantida |

## Política de fallback de medição

A suíte do projeto executa sobre `jsdom` com mocks do cliente Supabase e dos serviços, sem banco PostgreSQL ativo no ambiente de teste. Portanto, não há benchmark de latência de rede em runtime contra banco real neste harness; a prova objetiva é a contagem exata de chamadas a `AcademicService.getAlunosDaTurma` durante a composição real de `ProfessorTurmasView`, em conjunto com a complexidade assintótica declarada.

## Prova de equivalência de saída

| Caso e edge case | Antes | Depois | Evidência |
|---|---|---|---|
| Turma com 5 disciplinas, alunos ativos, trancados e matrícula tardia | Renderiza ativos na ordem recebida, exibe badge de matrícula tardia e omite trancados | Saída HTML e `notasContexto` idênticos | `professor-turmas.test.ts` (verde antes e depois) |
| Múltiplas turmas (`turma-a` e `turma-b`) | Cada turma recebe apenas seus alunos | Mapa `matriculasPorTurma` isola por `turma.id` | `professor-turmas.test.ts` (verde antes e depois) |
| Lista vazia `[]` ou `null` | Notas e frequência exibem `"Nenhum aluno matriculado."` | Saída idêntica | `professor-turmas.test.ts` (verde antes e depois) |
| Erro estruturado `{ data: null, error }` | Notas e frequência tratam como vazio | Saída idêntica | `professor-turmas.test.ts` (verde antes e depois) |
| Promise rejeitada | `try/catch` individuais exibem mensagem de erro sem unhandled rejection | Saída idêntica | `professor-turmas.test.ts` (verde antes e depois) |
| Chamadores diretos sem o parâmetro opcional | Chamam `getAlunosDaTurma` internamente | Fallback `?? AcademicService.getAlunosDaTurma(...)` preserva comportamento | `professor-turmas-notas.test.ts` (8/8) e `professor-turmas-frequencia.test.ts` (2/2) |
| Integridade do array compartilhado | Consumidores não mutam o array | Apenas `.map` e `.filter` não destrutivos | Revisão estática + testes verdes |
