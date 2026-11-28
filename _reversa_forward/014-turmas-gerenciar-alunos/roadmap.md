# Roadmap: Identificação de Turmas em Gerenciar Alunos

> Identificador: `014-turmas-gerenciar-alunos`
> Data: `2026-11-28`
> Requirements: `_reversa_forward/014-turmas-gerenciar-alunos/requirements.md`
> Confidência: 🟢 CONFIRMADO, 🟡 INFERIDO, 🔴 LACUNA

## 1. Resumo da abordagem

A evolução é um delta somente leitura sobre a listagem de alunos da aba **Gerenciar Alunos** no Painel da Secretaria. Introduzimos um módulo utilitário puro (`src/lib/alunos-turmas-utils.ts`) como fonte única de classificação de modalidade (`Técnico` vs `Curso Livre`), formatação de rótulos/status, ordenação e regras de filtragem por status de matrícula; um método de consulta em lote (`AcademicService.getVinculosTurmasPorAlunos`) que busca as matrículas com join em `turmas` e `cursos` sem problema N+1; e a integração em `SecretariaView` + `GerenciarAlunosTab` com coluna dedicada `Turmas`, segundo filtro `Status de matrícula`, busca estendida e degradação graciosa em caso de falha na consulta. Não há migração de banco, alteração de RLS nem novos contratos externos.

## 2. Princípios aplicados

> `.reversa/principles.md` não está configurado neste projeto. Aplicam-se as regras obrigatórias de qualidade de código de `AGENTS.md` e a diretriz non-destructive do Reversa.

| Princípio | Como a feature se relaciona | Status |
|-----------|------------------------------|--------|
| Fonte única de regra (`AGENTS.md` #7) | Classificação de modalidade (`tecnico`/`formacao`/nulo), ordenação, formatação e filtragem por status ficam concentradas em `src/lib/alunos-turmas-utils.ts`. | respeita |
| Sem N+1 (`AGENTS.md` #10) | Todas as matrículas dos alunos listados são carregadas em consulta em lote única (com chunking defensivo apenas acima de 200 IDs), nunca por aluno. | respeita |
| DOM sem acoplamento global (`AGENTS.md` #6) | Todos os seletores de busca, filtro e células operam via `container.querySelector` / `container.querySelectorAll` e atributos `data-aluno-id`. | respeita |
| Escopo cirúrgico (`AGENTS.md` #5) | Apenas os arquivos da listagem de alunos na Secretaria, serviço acadêmico, tipos de domínio, utilitário novo, estilos dedicados e testes do alvo são tocados. | respeita |
| Política de escrita (`.reversa/reversa-config.json`) | Todos os arquivos de código alvo estão dentro de `src/**`, explicitamente liberado em `allowedPaths`. | respeita |

## 3. Decisões técnicas

| ID | Decisão | Justificativa | Alternativas descartadas | Confidência |
|----|---------|----------------|--------------------------|-------------|
| D-01 | Criar `AcademicService.getVinculosTurmasPorAlunos(alunoIds)` em `src/lib/academic-service.ts` consultando `matriculas` com join `turmas(id, nome, periodo, cursos(tipo_curso))` em lote (chunks de até 200 IDs) e retorno imediato vazio quando `alunoIds.length === 0`. | Evita N+1, evita estouro de comprimento de URI no PostgREST em listagens grandes, não dispara query quando há 0 alunos (RF-08) e não altera a assinatura de `AdminService.listAlunos()` (consumido também por `src/views/financeiro.ts`). | Alterar `AdminService.listAlunos()` diretamente (acoplaria `financeiro.ts` e quebraria mocks existentes); consultar por aluno em loop (N+1); cruzar `matriculas` manualmente no cliente com `turmas` + `cursos` (fragilidade se `turmas`/`cursos` não vierem no mesmo contexto). | 🟢 |
| D-02 | Concentrar regras puras de modalidade, rótulos (`Técnico` / `Curso Livre`), status de matrícula (`Concluída`, `Trancada`, `Evadida`), ordenação, filtragem e renderização da célula em `src/lib/alunos-turmas-utils.ts`. | Garante fonte única de regra, facilita testes unitários rápidos e sem mocks de Supabase, e segue o padrão adotado na feature 013 (`gestao-turmas-indicadores.ts`). | Embutir toda a lógica inline dentro do template string de `GerenciarAlunosTab.ts` (dificulta testes unitários e manutenção). | 🟢 |
| D-03 | Carregar todos os status de matrícula de uma vez na carga inicial da aba e aplicar o filtro de `Status de matrícula` (`ativo`, `todas`, `concluido`, `trancado`, `evadido`, `sem_turma_ativa`) em memória no cliente. | Torna a alternância do segundo filtro instantânea (0 requisições adicionais) e mantém a combinação com o campo de busca síncrona e responsiva (RF-07, RF-09). | Reconsultar o Supabase a cada troca do select (latência perceptível e aumento de chamadas de rede). | 🟢 |
| D-04 | Manter `vinculosPorAluno` e `matriculasErro` como props opcionais em `GerenciarAlunosTabProps` e executar `getVinculosTurmasPorAlunos` em `SecretariaView` somente quando `alunos.length > 0` e o método existir. | Preserva 100% de retrocompatibilidade com chamadas e mocks existentes (`GerenciarAlunosTab.test.ts` e `secretaria.test.ts`). | Tornar `vinculosPorAluno` obrigatório na interface (quebraria chamadores/testes existentes). | 🟢 |
| D-05 | Registrar listeners de busca, filtro de status, atualização e painel de CPF diretamente no `container` após popular `container.innerHTML`, sem `setTimeout(..., 0)`. | Garante que o filtro de status e a busca funcionem imediatamente após a montagem do componente e sejam determinísticos em testes DOM (jsdom). | Manter `setTimeout(..., 0)` (causa condição de corrida em eventos síncronos logo após renderização). | 🟡 |
| D-06 | Criar classes CSS dedicadas `.ga-*` em `src/styles/main.css` (com suporte a `html.dark`) para os badges de `Técnico`, `Curso Livre`, `Sem turma associada`, status histórico e barra de filtros. | Garante contraste consistente, quebra de linha limpa para múltiplas turmas e elimina novos estilos inline. | Adicionar cores hardcoded inline no HTML da célula de turmas. | 🟢 |

## 4. Premissas

Nenhuma premissa pendente: todas as 3 `[DÚVIDA]` foram esclarecidas em `/reversa-clarify` (`requirements.md` seção 9).

## 5. Delta arquitetural

| Componente | Arquivo de origem no legado | Tipo de mudança | Resumo |
|------------|------------------------------|-----------------|--------|
| Academic (`AcademicService`) | `_reversa_sdd/architecture.md#módulos-principais` | regra-alterada | Ganha `getVinculosTurmasPorAlunos(alunoIds)` para leitura em lote dos vínculos aluno → matrícula → turma → curso (todos os status). |
| Utilitário de domínio (`alunos-turmas-utils`) | `_reversa_sdd/architecture.md#camadas` | componente-novo | Novo módulo puro em `src/lib/alunos-turmas-utils.ts` com normalização de modalidade, formatação, ordenação, filtragem por status e renderização segura da célula de turmas. |
| Types (`domain.ts`) | `_reversa_sdd/architecture.md#camadas` | regra-alterada | Adiciona tipos `ModalidadeTurma`, `FiltroStatusMatricula` e `VinculoTurmaAluno` em `src/types/domain.ts`. |
| Presentation (`SecretariaView`) | `_reversa_sdd/architecture.md#camadas` | regra-alterada | Consulta os vínculos de turmas em lote (quando há alunos) com tratamento de erro não-bloqueante e repassa `vinculosPorAluno` e `matriculasErro` para `GerenciarAlunosTab`. |
| Presentation (`GerenciarAlunosTab`) | `_reversa_sdd/architecture.md#camadas` | regra-alterada | Adiciona coluna `Turmas`, filtro `Status de matrícula`, busca estendida por turma/modalidade/`Sem turma associada`, aviso de indisponibilidade em caso de erro e linha vazia para filtros sem resultado. |
| Presentation (`main.css`) | `_reversa_sdd/architecture.md#camadas` | regra-alterada | Adiciona classes `.ga-toolbar`, `.ga-filtro-status`, `.ga-turmas-*` e `.ga-turma-badge*` com variantes para tema claro e escuro. |

## 6. Delta no modelo de dados

- Resumo das mudanças: Nenhuma alteração de schema, nenhuma migração SQL e nenhuma nova coluna/tabela. A feature consome exclusivamente as tabelas existentes `perfis`, `matriculas`, `turmas` e `cursos` em modo somente leitura, projetando o read model `VinculoTurmaAluno` em memória.
- Detalhe completo em: `_reversa_forward/014-turmas-gerenciar-alunos/data-delta.md`

## 7. Delta de contratos externos

Nenhum contrato externo (Edge Function, webhook, API pública ou armazenamento) é criado ou alterado. Diretório `interfaces/` omitido conforme diretriz do `/reversa-plan`.

## 8. Plano de migração

n/a — Feature puramente de leitura sobre o schema atual, sem migração de dados nem mudança de RLS.

## 9. Riscos e mitigações

| Risco | Impacto | Probabilidade | Mitigação |
|-------|---------|---------------|-----------|
| Retorno do join PostgREST (`turmas` / `cursos`) vir como objeto único ou array dependendo da versão/inferência do cliente Supabase. | médio | médio | Extrair relação com helper defensivo (`Array.isArray(x) ? x[0] : x`) e cobrir ambos os formatos em teste unitário. |
| Excesso de UUIDs em `.in('aluno_id', ids)` ultrapassar limite de tamanho de URL HTTP (414 Request-URI Too Long). | alto | baixo | Dividir `alunoIds` em lotes (chunks) de no máximo 200 IDs executados em paralelo via `Promise.all`. |
| Falha transitória na consulta de `matriculas` exibir `"Sem turma associada"` incorretamente e induzir a secretaria a matricular aluno duplicado. | alto | baixo | Propagar `matriculasErro: true` separadamente; renderizar badge `"Turmas indisponíveis"` + banner de erro com orientação de clicar em "Atualizar", nunca `"Sem turma associada"`. |
| Quebra de testes existentes em `secretaria.test.ts` por ausência do novo método no mock de `AcademicService`. | médio | médio | Verificar `typeof AcademicService.getVinculosTurmasPorAlunos === 'function'` na chamada de `SecretariaView` e só disparar quando `alunos.length > 0`, além de adicionar cobertura específica da nova integração. |
| XSS via nomes de turma contendo caracteres especiais (`<`, `>`, `&`, `"`). | alto | baixo | Aplicar `escapeHTML` em todo texto dinâmico dentro de `renderCelulaTurmasAluno`. |
| Quebra de layout da tabela com alunos inscritos em 2 ou mais turmas (Técnico + múltiplos Cursos Livres). | médio | médio | Usar layout flexível com `flex-wrap` / pilha vertical compacta na célula `.ga-turmas-list` e badges legíveis. |

## 10. Critério de pronto

- [ ] Todas as ações do `actions.md` marcadas `[X]`
- [ ] Testes unitários novos verdes (`alunos-turmas-utils`, `academic-service` vínculos em lote, `GerenciarAlunosTab` turmas + filtro de status + busca + erro)
- [ ] `npm run type-check` sem erros
- [ ] Baseline de falhas pré-existentes documentado (nenhuma regressão nova introduzida)
- [ ] `cross-check.md` (se executado) sem CRITICAL nem HIGH
- [ ] `legacy-impact.md` e `regression-watch.md` gerados
- [ ] Adendo convergido em `_reversa_sdd/addenda/` via `/reversa-sync` (recomendado ao concluir)

## 11. Histórico de alterações

| Data | Alteração | Autor |
|------|-----------|-------|
| 2026-11-28 | Versão inicial gerada por `/reversa-plan` | reversa |
