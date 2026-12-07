# Adendo: Identificação de Turmas em Gerenciar Alunos

> Feature: `014-turmas-gerenciar-alunos`
> Data ISO 8601: `2026-11-28T11:26:30-03:00`
> Cenário: legado

## Vigência

Vigente desde 2026-11-28.
Superado pela re-extração de 2026-12-07.

## Resumo da entrega

Adiciona a coluna **Turmas** na aba **Gerenciar Alunos** do Painel da Secretaria, exibindo a identificação explícita da(s) turma(s) de cada aluno no formato `Técnico: <Nome da turma>` e/ou `Curso Livre: <Nome da turma>` (ambos quando houver dupla matrícula simultânea, ou `"Sem turma associada"` quando não houver vínculo elegível). Inclui também o segundo filtro **Status de matrícula** (`Ativas` padrão, `Todas (com histórico)`, `Concluídas`, `Trancadas`, `Evadidas`, `Sem turma ativa`), busca textual estendida combinada por nome, CPF, turma ou `"Sem turma associada"`, carregamento em lote sem N+1 com degradação graciosa em caso de falha e refinamento visual alinhado ao `DESIGN.md` em modos claro e escuro. Feature estritamente somente leitura, sem migrações SQL nem novos contratos externos. Foram concluídas **12 de 12** ações em `actions.md`.

## Impacto por artefato da extração

| Artefato | Seção | Tipo de impacto | Delta |
|----------|-------|-----------------|-------|
| `_reversa_sdd/architecture.md` | `#módulos-principais` (Academic) | regra-nova | `AcademicService` ganhou `getVinculosTurmasPorAlunos(alunoIds)`, consulta somente leitura em lote (chunking de até 200 IDs e 0 consultas quando a lista está vazia) que projeta vínculos aluno → turma → tipo de curso. |
| `_reversa_sdd/architecture.md` | `#camadas` (Business Logic Layer) | componente-novo | Criado o módulo puro `src/lib/alunos-turmas-utils.ts` como fonte única de classificação de modalidade (`Técnico` / `Curso Livre`), ordenação, regras dos 6 filtros de status e renderização segura da célula; `src/types/domain.ts` ganhou `ModalidadeTurma`, `FiltroStatusMatricula` e `VinculoTurmaAluno`. |
| `_reversa_sdd/architecture.md` | `#camadas` (Presentation Layer) | regra-alterada | `SecretariaView` carrega os vínculos de turma em lote com degradação graciosa em caso de erro; `GerenciarAlunosTab` ganhou a coluna `Turmas`, filtro `#filtro-status-matricula`, contador dinâmico, busca combinada isolada a `.aluno-row` e classes `.ga-*` em `src/styles/main.css` (claro e escuro). |
| `_reversa_sdd/domain.md` | `#rb13-tipos-de-curso-determinam-sistema-de-avaliação-técnico-vs-formação` | regra-nova | Em "Gerenciar Alunos", turmas de curso `tecnico` (ou `tipo_curso` nulo legado) exibem `Técnico: <Nome>`, cursos `formacao` exibem `Curso Livre: <Nome>`, alunos com ambos exibem todas as turmas e alunos sem vínculo elegível exibem `"Sem turma associada"`. |
| `_reversa_sdd/domain.md` | `#regras-de-domínio-por-tipo-de-entidade` | regra-nova | O filtro padrão exibe todos os alunos considerando apenas matrículas `ativo`, enquanto o filtro `Status de matrícula` permite consultar `Todas (com histórico)`, `Concluídas`, `Trancadas`, `Evadidas` e `Sem turma ativa`, sinalizando o status nas matrículas não-ativas. |
| `_reversa_sdd/database/erd.md` | `#domínio-acadêmico` | delta-de-dados | Nenhuma migração SQL, tabela ou coluna nova; as tabelas `matriculas`, `turmas` e `cursos` são consumidas em leitura em lote pela aba Gerenciar Alunos preservando integralmente as políticas RLS e `AdminService.listAlunos()`. |

## Regras sob vigilância

W001, W002, W003, W004, W005. Detalhes em `_reversa_forward/014-turmas-gerenciar-alunos/regression-watch.md`.

## Fontes

- `_reversa_forward/014-turmas-gerenciar-alunos/legacy-impact.md`
- `_reversa_forward/014-turmas-gerenciar-alunos/regression-watch.md`
- `_reversa_forward/014-turmas-gerenciar-alunos/requirements.md`
- `_reversa_forward/014-turmas-gerenciar-alunos/progress.jsonl`
