# Onboarding: Identificação de Turmas em Gerenciar Alunos

> Identificador: `014-turmas-gerenciar-alunos`
> Data: `2026-11-28`

Guia passo a passo para validar manualmente a feature após a implementação.

## 1. Pré-requisitos

1. Ambiente local rodando (`npm run dev`) ou ambiente de homologação conectado ao projeto Supabase.
2. Usuário autenticado com um perfil que possua permissão `view_secretaria` (`master_admin`, `admin`, `secretaria`, `coordenacao` ou `financeiro`).
3. Massa de dados sugerida para cobrir todos os cenários:
   - **Aluno A:** matrícula `ativo` apenas em uma turma de curso `tecnico`.
   - **Aluno B:** matrícula `ativo` apenas em uma turma de curso `formacao` (Curso Livre).
   - **Aluno C:** matrícula `ativo` simultaneamente em uma turma `tecnico` e em uma turma `formacao`.
   - **Aluno D:** sem nenhuma matrícula ativa (ex.: recém-cadastrado ou apenas com matrícula `concluido`/`trancado`/`evadido`).

## 2. Roteiro de verificação manual

### Passo 1 — Visualização padrão (`Matrículas: Ativas`)
1. Acesse o **Painel da Secretaria** (`#/dashboard/secretaria`).
2. Clique na aba **Gerenciar Alunos**.
3. Verifique que a tabela **Lista de Alunos** exibe a coluna **Turmas** junto às colunas já existentes (`Aluno`, `Contato`, `Status 360°`, `Ações`).
4. Confirme que o seletor de status inicia em **Matrículas: Ativas**.
5. Valide cada aluno:
   - **Aluno A:** exibe badge `Técnico: <Nome da turma>`.
   - **Aluno B:** exibe badge `Curso Livre: <Nome da turma>`.
   - **Aluno C:** exibe ambos os badges (`Técnico: <Nome>` e `Curso Livre: <Nome>`), visualmente distintos.
   - **Aluno D:** exibe `Sem turma associada`.

### Passo 2 — Segundo filtro (`Status de matrícula`)
1. No seletor **Matrículas: Ativas**, selecione **Matrículas: Concluídas**:
   - Apenas alunos com ao menos uma matrícula `concluido` devem permanecer na tabela, exibindo o nome da turma com o indicador `(Concluída)`.
2. Selecione **Matrículas: Todas (com histórico)**:
   - Todos os alunos reaparecem; matrículas concluídas, trancadas ou evadidas exibem o status correspondente ao lado da turma; alunos sem nenhuma matrícula registrada exibem `Sem turma associada`.
3. Selecione **Sem turma ativa**:
   - Apenas alunos sem matrícula ativa permanecem visíveis, exibindo `Sem turma associada`.
4. Retorne para **Matrículas: Ativas** e confirme o retorno ao estado inicial.

### Passo 3 — Busca combinada por turma e texto
1. No campo de busca (`Buscar por nome, CPF ou turma...`), digite parte do nome de uma turma (ex.: `Enfermagem` ou `Cuidador`):
   - Apenas alunos vinculados à turma digitada permanecem visíveis.
2. Limpe a busca e digite `Sem turma associada`:
   - Apenas alunos sem turma ativa permanecem visíveis.
3. Combine um termo de busca (nome de aluno ou turma) com a seleção **Matrículas: Concluídas** e confirme que ambos os filtros atuam em conjunto.
4. Digite um termo inexistente (ex.: `zzzz-inexistente`) e verifique a mensagem de nenhum resultado encontrado sem quebra de layout.

### Passo 4 — Checagem de desempenho e ausência de regressão
1. Abra a aba **Network** (Rede) do DevTools ao carregar a Secretaria:
   - Confirme que há apenas **1 requisição** para `matriculas` (em lote), e não uma requisição por aluno.
   - Confirme que trocar o filtro **Status de matrícula** não dispara novas requisições de rede.
2. Clique nos botões de ação (`Ver Ficha`, `Editar`, `Matricular`) e no botão `Verificar inconsistências de CPF`:
   - Confirme que tudo continua funcionando normalmente e que a busca da lista de alunos não oculta linhas do painel de CPF.

## 3. Validação automatizada

```bash
npm run type-check
npx vitest run src/lib/alunos-turmas-utils.test.ts src/lib/academic-service-vinculos.test.ts src/components/Tabs/GerenciarAlunosTab.turmas.test.ts
```
