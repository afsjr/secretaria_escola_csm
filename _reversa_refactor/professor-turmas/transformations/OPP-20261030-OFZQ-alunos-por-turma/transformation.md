---
schema_version: 1
id: OPP-20261030-OFZQ
verb: optimize
state: applied
safety_net:
  kind: characterization
  green_before: true
  green_after: true
preservation:
  method: equivalence-proof
  evidence:
    - safety-net/before.txt
    - safety-net/after.txt
    - safety-net/type-check-after.txt
    - before-after/measurement.md
measurement:
  before: "O(D + T) consultas getAlunosDaTurma (N + 1 por turma: 6 para 1 turma x 5 disciplinas; 7 para 2 turmas x 3+2 disciplinas), O((D + T) * A) memoria em voo"
  after: "O(T) consultas getAlunosDaTurma (1 por turma: 1 para 1 turma x 5 disciplinas [-83,3%]; 2 para 2 turmas x 3+2 disciplinas [-71,4%]), O(T * A) memoria em voo"
change_set:
  - chg: CHG-001
    file: src/views/professor-turmas.test.ts
    purpose: caracterizacao de saida (incluindo edge cases) e medicao de consultas getAlunosDaTurma
  - chg: CHG-002
    file: src/views/professor-turmas-types.ts
    purpose: tipo MatriculasTurmaResultado para compartilhamento tipado
  - chg: CHG-002
    file: src/views/professor-turmas-notas.ts
    purpose: parametro opcional matriculasCarregadas com fallback em loadAlunosDaDisciplina
  - chg: CHG-002
    file: src/views/professor-turmas-frequencia.ts
    purpose: parametro opcional matriculasCarregadas com fallback em loadFrequenciaAlunos
  - chg: CHG-002
    file: src/views/professor-turmas.ts
    purpose: mapa matriculasPorTurma iniciando 1 chamada getAlunosDaTurma por turma e repassando a promise
approval:
  by: user
  at: 2026-12-01T10:49:36-03:00
reversible_via: [CHG-001.diff, CHG-002.diff]
---

## O que foi feito

1. **CHG-001**: criada a rede de segurança em `src/views/professor-turmas.test.ts` com 5 testes de caracterização (ativos ordenados, matrícula tardia, exclusão de trancados, isolamento multi-turma, lista vazia, erro estruturado e rejeição) e 2 testes de medição de chamadas a `AcademicService.getAlunosDaTurma`. Antes da otimização, os 5 testes de caracterização e os 10 testes existentes passaram (15 verdes), enquanto os 2 testes de contagem falharam registrando 6 chamadas (1 turma x 5 disciplinas) e 7 chamadas (2 turmas com 3 e 2 disciplinas), conforme [safety-net/before.txt](safety-net/before.txt).
2. **CHG-002**: criado o tipo `MatriculasTurmaResultado` em `src/views/professor-turmas-types.ts`, adicionado o parâmetro opcional `matriculasCarregadas` com fallback para `AcademicService.getAlunosDaTurma` em `loadAlunosDaDisciplina` e `loadFrequenciaAlunos`, e centralizado o disparo único por turma em `ProfessorTurmasView` via `matriculasPorTurma`.

## Comportamento preservado

A equivalência de saída e edge cases está documentada em [before-after/measurement.md](before-after/measurement.md). Nenhuma regra de filtro (`status_aluno === "ativo"`), ordenação, cálculo de notas, marcação de matrícula tardia ou tratamento de erros foi alterada.

## Prova

- `npm run type-check`: verde após CHG-002 ([safety-net/type-check-after.txt](safety-net/type-check-after.txt)).
- Suíte do alvo (`vitest run`): 17/17 testes verdes em 3 arquivos ([safety-net/after.txt](safety-net/after.txt)):
  - `src/views/professor-turmas-frequencia.test.ts`: 2/2 verdes
  - `src/views/professor-turmas-notas.test.ts`: 8/8 verdes
  - `src/views/professor-turmas.test.ts`: 7/7 verdes (5 de caracterização + 2 de medição com redução `6 -> 1` e `7 -> 2`)

## Reversão

Aplicar `CHG-002.diff` e `CHG-001.diff` em ordem inversa.
