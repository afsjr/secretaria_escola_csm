# Actions: Identificação de Turmas em Gerenciar Alunos

> Identificador: `014-turmas-gerenciar-alunos`
> Data: `2026-11-28`
> Roadmap: `_reversa_forward/014-turmas-gerenciar-alunos/roadmap.md`

## Resumo

| Métrica | Valor |
|---------|-------|
| Total de ações | 12 |
| Paralelizáveis (`[//]`) | 6 |
| Maior cadeia de dependência | 7 (`T001 → T002 → T005 → T009 → T010 → T011 → T012`) |

## Fase 1, Preparação

| ID | Descrição | Dependências | Paralelismo | Arquivo alvo | Confidência | Status |
|----|-----------|--------------|-------------|--------------|-------------|--------|
| T001 | Adicionar os tipos `ModalidadeTurma`, `FiltroStatusMatricula` e `VinculoTurmaAluno` em `src/types/domain.ts`. | - | `[//]` | `src/types/domain.ts` | 🟢 | `[X]` |
| T002 | Criar o módulo puro `src/lib/alunos-turmas-utils.ts` com normalização de modalidade (`tecnico` / `formacao` / nulo → `tecnico`), rótulos (`Técnico` / `Curso Livre`), formatação de status histórico, ordenação determinística, regras dos 6 modos de `FiltroStatusMatricula` e `renderCelulaTurmasAluno` usando `escapeHTML`. | T001 | - | `src/lib/alunos-turmas-utils.ts` | 🟢 | `[X]` |
| T003 | Adicionar classes CSS `.ga-toolbar`, `.ga-filtro-status`, `.ga-turmas-list`, `.ga-turma-badge*`, `.ga-erro-banner` e `.ga-empty-row` com suporte a tema claro e escuro (`html.dark`) em `src/styles/main.css`. | - | `[//]` | `src/styles/main.css` | 🟢 | `[X]` |

## Fase 2, Testes

| ID | Descrição | Dependências | Paralelismo | Arquivo alvo | Confidência | Status |
|----|-----------|--------------|-------------|--------------|-------------|--------|
| T004 | Criar `src/lib/alunos-turmas-utils.test.ts` validando modalidade técnica, curso livre, tipo nulo, dupla matrícula, múltiplos cursos livres, `"Sem turma associada"`, cada opção de `FiltroStatusMatricula`, estado de erro e escape HTML. | T002 | `[//]` | `src/lib/alunos-turmas-utils.test.ts` | 🟢 | `[X]` |

## Fase 3, Núcleo

| ID | Descrição | Dependências | Paralelismo | Arquivo alvo | Confidência | Status |
|----|-----------|--------------|-------------|--------------|-------------|--------|
| T005 | Implementar `AcademicService.getVinculosTurmasPorAlunos(alunoIds)` em `src/lib/academic-service.ts` com retorno imediato `{ data: {}, error: null }` para lista vazia, consulta em lote com chunking de até 200 IDs, extração defensiva objeto/array em `turmas`/`cursos`, deduplicação e ordenação. | T001, T002 | - | `src/lib/academic-service.ts` | 🟢 | `[X]` |
| T006 | Criar `src/lib/academic-service-vinculos.test.ts` cobrindo lista vazia (0 consultas), consulta em lote único (sem N+1), chunking acima de 200 IDs, join em formato objeto e array, `tipo_curso` nulo, múltiplos status e propagação de erro. | T005 | `[//]` | `src/lib/academic-service-vinculos.test.ts` | 🟢 | `[X]` |

## Fase 4, Integração

| ID | Descrição | Dependências | Paralelismo | Arquivo alvo | Confidência | Status |
|----|-----------|--------------|-------------|--------------|-------------|--------|
| T007 | Atualizar `GerenciarAlunosTab.ts` adicionando props opcionais `vinculosPorAluno` e `matriculasErro`, coluna `Turmas`, banner de indisponibilidade, seletor `#filtro-status-matricula`, placeholder de busca atualizado, linha vazia para filtros sem resultado e listeners diretos de filtro e busca combinada restritos a `.aluno-row`. | T001, T002, T003 | - | `src/components/Tabs/GerenciarAlunosTab.ts` | 🟡 | `[X]` |
| T008 | Criar `src/components/Tabs/GerenciarAlunosTab.turmas.test.ts` testando coluna `Turmas` (Técnico, Curso Livre, ambos, múltiplos livres, `"Sem turma associada"`), alternância dos 6 filtros de status, busca por nome da turma e `"Sem turma associada"`, combinação busca + filtro, erro de matrículas sem falso `"Sem turma associada"` e isolamento da tabela de CPF. | T007 | `[//]` | `src/components/Tabs/GerenciarAlunosTab.turmas.test.ts` | 🟢 | `[X]` |
| T009 | Integrar `AcademicService.getVinculosTurmasPorAlunos` em `src/views/secretaria.ts` (somente quando `alunos.length > 0`, com guarda defensiva e tratamento não-bloqueante de erro) repassando `vinculosPorAluno` e `matriculasErro` para `GerenciarAlunosTab`. | T005, T007 | - | `src/views/secretaria.ts` | 🟢 | `[X]` |
| T010 | Criar `src/views/secretaria-turmas-alunos.test.ts` validando 0 consultas de matrículas quando `alunos = []`, 1 consulta em lote quando há alunos, repasse correto de vínculos para `GerenciarAlunosTab` e degradação graciosa quando `getVinculosTurmasPorAlunos` retorna erro. | T009 | `[//]` | `src/views/secretaria-turmas-alunos.test.ts` | 🟢 | `[X]` |

## Fase 5, Polimento

| ID | Descrição | Dependências | Paralelismo | Arquivo alvo | Confidência | Status |
|----|-----------|--------------|-------------|--------------|-------------|--------|
| T011 | Rodar a suíte do alvo (`alunos-turmas-utils`, `academic-service-vinculos`, `GerenciarAlunosTab.turmas`, `secretaria-turmas-alunos`), a suíte completa e `npm run type-check`, comparando com o baseline pré-existente. | T004, T006, T008, T010 | - | `(terminal)` | 🟢 | `[X]` |
| T012 | Gerar `legacy-impact.md` e `regression-watch.md` com impacto no legado, baseline de testes e regras sob vigilância da feature. | T011 | - | `_reversa_forward/014-turmas-gerenciar-alunos/regression-watch.md` | 🟢 | `[X]` |

## Notas de execução

- `npm run type-check` (`tsc --noEmit`): **0 erros**.
- Suíte do alvo (4 arquivos novos): **4/4 passed — 20/20 tests passed**:
  - `src/lib/alunos-turmas-utils.test.ts` (8 passed)
  - `src/lib/academic-service-vinculos.test.ts` (4 passed)
  - `src/components/Tabs/GerenciarAlunosTab.turmas.test.ts` (5 passed)
  - `src/views/secretaria-turmas-alunos.test.ts` (3 passed)
- Suíte completa (`vitest run`): **31/33 arquivos passed — 398 passed, 3 failed**.
  - Baseline pré-existente registrado na feature 013 era `377 passed, 4 failed` em `src/views/secretaria.test.ts` e `src/components/Tabs/GerenciarAlunosTab.test.ts`.
  - Com o registro direto dos listeners em `GerenciarAlunosTab.ts`, o teste pré-existente `deve filtrar alunos na busca` passou a ficar verde (reduzindo para 3 falhas pré-existentes: `secretaria.test.ts` — `selectTurma` / `scrollIntoView` em jsdom; e os 2 testes de modais antigos `#modal-editar-aluno` / `#form-vincular-turma` em `GerenciarAlunosTab.test.ts`).
- Sem migração SQL, sem escrita no banco e sem contrato externo novo.

## Histórico de alterações

| Data | Alteração | Autor |
|------|-----------|-------|
| 2026-11-28 | Versão inicial gerada por `/reversa-to-do` | reversa |
| 2026-11-28 | Ações T001–T012 executadas por `/reversa-coding` | reversa |
