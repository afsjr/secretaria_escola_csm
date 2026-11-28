# Investigation: Identificação de Turmas em Gerenciar Alunos

> Identificador: `014-turmas-gerenciar-alunos`
> Data: `2026-11-28`

## 1. Mapa do código atual inspecionado

### 1.1. Entrada de dados em `src/views/secretaria.ts`
- `SecretariaView` executa carga inicial paralela via `Promise.all` (linhas 26–41):
  - `AcademicService.getTurmas()` → retorna `{ id, nome, periodo, status_ingresso, curso_id }`
  - `AdminService.listAlunos()` → seleciona `perfis` com `perfil = 'aluno'`, ativos e não desativados, ordenados por `nome_completo`
  - `ProfessorService.getProfessores()`, `disciplinas_base`, `CourseService.getCursos()`, `DocumentsService.getAllOpenRequests()`
- Na linha 209, injeta `GerenciarAlunosTab({ alunos, turmas, onRefresh: () => window.location.reload() })`.
- Nota importante: `AdminService.listAlunos()` também é consumido por `src/views/financeiro.ts` (linha 27) e mockado em `src/views/secretaria.test.ts` (linha 10) e `src/components/Tabs/DocumentosTab.test.ts` (linha 19). Portanto, alterar `listAlunos()` para fazer joins aninhados aumentaria payload no módulo Financeiro e poderia quebrar mocks existentes.

### 1.2. Visualização atual em `src/components/Tabs/GerenciarAlunosTab.ts`
- Renderiza 3 blocos: cards de estatísticas (`Total de Alunos`, `Financeiro OK`, `Bloqueios`), painel de `Inconsistências de CPF` e card `Lista de Alunos`.
- A tabela atual possui 4 colunas: `Aluno`, `Contato`, `Status 360°`, `Ações`.
- O campo `#busca-aluno` filtra linhas `.aluno-row` verificando `row.textContent.toLowerCase().includes(termo)`.
- Observação crítica de comportamento existente: os listeners de `#btn-refresh-alunos`, `#btn-verificar-cpf` e `#busca-aluno` estão atualmente dentro de `setTimeout(..., 0)` (linhas 226–239), o que gera atraso de um tick no registro dos eventos após o retorno de `container`.
- Atenção: o `container.querySelectorAll('tbody tr')` usado na busca (linha 233) selecionava **qualquer `tbody tr`** dentro do `container`, o que inclusive incluiria linhas das tabelas do painel de inconsistências de CPF se ele estivesse aberto! Ao restringir a seleção da lista de alunos a `container.querySelectorAll('.aluno-row')` (ou `tbody.ga-alunos-tbody tr.aluno-row`), evitamos esse acoplamento indesejado.

### 1.3. Regras de tipo de curso e matrícula simultânea no legado
- `_reversa_sdd/addenda/001-tipos-curso.md` + `src/lib/academic-service.ts` (linhas 81–117) + `src/lib/admin-service.ts` (linhas 216–242):
  - `cursos.tipo_curso` assume `'tecnico'` ou `'formacao'` (default `'tecnico'`; registros antigos podem ter `null`, tratados consistentemente como `'tecnico'`, como em `gestao-turmas.ts` e `academic-service.ts:466`).
  - Matrícula simultânea é permitida quando o curso alvo é `'formacao'`. Assim, um aluno pode estar simultaneamente `ativo` em 1 turma técnica e 1 ou mais turmas de formação (`Curso Livre`), além de poder acumular histórico de matrículas `concluido`, `trancado` ou `evadido`.
  - Conforme `_reversa_sdd/state-machines.md`, os 4 valores válidos de `matriculas.status_aluno` são: `ativo`, `trancado`, `evadido`, `concluido`.

### 1.4. Baseline de testes observado na extração anterior
- Conforme `_reversa_forward/013-indicadores-turma/actions.md`, havia 4 falhas pré-existentes em `src/views/secretaria.test.ts` e `src/components/Tabs/GerenciarAlunosTab.test.ts` (por exemplo, `GerenciarAlunosTab.test.ts` testa modais antigos `#modal-editar-aluno` / `#form-vincular-turma` que foram substituídos por navegação de hash, e testa `#busca-aluno` sincronamente enquanto o listener estava em `setTimeout`).
- Na etapa de codificação, seguiremos a regra #2 de `AGENTS.md`: medir baseline antes de editar e manter novos testes da feature 014 em suítes dedicadas/claras sem alterar testes fora do escopo.

## 2. Alternativas arquiteturais avaliadas

### Alternativa A — Enriquecer `AdminService.listAlunos()` com join em `matriculas`
- **Prós:** 1 query total para alunos + matrículas.
- **Contras:** Impacta `src/views/financeiro.ts` e `DocumentosTab` com dados desnecessários; quebra contratos de mock em `secretaria.test.ts`; mistura responsabilidade do módulo Admin com domínio Acadêmico (`matriculas`, `turmas`, `cursos`).
- **Veredito:** Descartada.

### Alternativa B — Montar mapa de matrículas no cliente cruzando `matriculas` (só IDs) com `turmas` e `cursos` já carregados na `SecretariaView`
- **Prós:** Query menor em `matriculas` (`aluno_id, turma_id, status_aluno`).
- **Contras:** Acopla a resolução de nome da turma e tipo do curso à presença prévia das listas `turmas` e `cursos`; se um curso inativo ou turma não vier em uma lista filtrada futuramente, o vínculo fica incompleto.
- **Veredito:** Descartada como estratégia principal (embora simples, é menos autocontida).

### Alternativa C (Escolhida) — Método dedicado `AcademicService.getVinculosTurmasPorAlunos(alunoIds)` com join relacional + utilitário puro `alunos-turmas-utils.ts`
- **Prós:**
  - Mantém separação de responsabilidades (módulo `Academic` responde por matrículas/turmas/cursos).
  - Consulta autocontida em lote (1 query para até 200 alunos; chunks paralelos se passar de 200), sem N+1.
  - Zero query se `alunos.length === 0`.
  - Falha na consulta de matrículas fica isolada de `AdminService.listAlunos()`, permitindo degradação graciosa (RF-08).
  - Utilitário puro permite 100% de cobertura unitária nas regras de modalidade, formatação, ordenação e filtros.
- **Contras:** Uma requisição adicional à tabela `matriculas` (custo muito baixo, tipicamente < 100 ms em lote único).
- **Veredito:** Escolhida.

## 3. Padrões aplicáveis do projeto

- **Proteção XSS:** `escapeHTML` de `src/lib/security.ts` obrigatório em todo conteúdo dinâmico inserido via template string.
- **Escopo de DOM:** `container.querySelector` / `container.querySelectorAll` (nunca `document.getElementById` para elementos de componente).
- **Padronização visual:** Classes dedicadas em `src/styles/main.css` (seguindo padrão `.gt-indicadores-*` da feature 013; aqui `.ga-*`), respeitando variáveis CSS (`--white`, `--border`, `--text-main`, `--text-muted`) e `html.dark`.
- **Tipo de curso nulo:** Tratado como `'tecnico'` em todo o sistema (mesma regra da feature 001 e da feature 013).
