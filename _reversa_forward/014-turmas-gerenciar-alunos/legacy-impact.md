# Legacy Impact: Identificação de Turmas em Gerenciar Alunos

> Feature: `014-turmas-gerenciar-alunos`
> Data: `2026-11-28`
> Política de edição: `allowLegacyEdits: true`, `allowedPaths: ["src/**", "scripts/**", "supabase/**", "tests/frequencia/e2e/**", "_reversa_refactor/**", "AGENTS.md", ".agents/skills/**", "PRODUCT.md", "DESIGN.md"]`

## Arquivos afetados

| Arquivo afetado | Componente | Tipo | Severidade | Justificativa |
|-----------------|------------|------|------------|---------------|
| `src/types/domain.ts` | Tipos de domínio (`_reversa_sdd/architecture.md#camadas`) | regra-nova | LOW | Adiciona tipos `ModalidadeTurma`, `FiltroStatusMatricula` e `VinculoTurmaAluno` |
| `src/lib/alunos-turmas-utils.ts` | Academic / Utilitário de domínio (`_reversa_sdd/architecture.md#camadas`) | componente-novo | LOW | Módulo puro com normalização de modalidade (`Técnico` / `Curso Livre`), formatação, ordenação, regras dos 6 filtros de status e renderização segura da célula |
| `src/lib/academic-service.ts` | Academic (`_reversa_sdd/architecture.md#módulos-principais`) | regra-nova | MEDIUM | Novo método `getVinculosTurmasPorAlunos(alunoIds)` de consulta em lote (com chunking de 200 IDs e 0 queries para lista vazia) |
| `src/components/Tabs/GerenciarAlunosTab.ts` | Presentation (`_reversa_sdd/architecture.md#camadas`) | regra-alterada | MEDIUM | Adiciona coluna `Turmas`, filtro `#filtro-status-matricula`, banner de erro, busca combinada por turma/`Sem turma associada` e listeners diretos restritos a `.aluno-row` |
| `src/views/secretaria.ts` | Presentation (`_reversa_sdd/architecture.md#camadas`) | regra-alterada | MEDIUM | Carrega os vínculos de turma em lote quando há alunos cadastrados, com degradação graciosa em caso de falha, e repassa para `GerenciarAlunosTab` |
| `src/styles/main.css` | Presentation (`_reversa_sdd/architecture.md#camadas`) | regra-alterada | LOW | Adiciona classes `.ga-toolbar`, `.ga-filtro-status`, `.ga-turmas-*`, `.ga-turma-badge*`, `.ga-erro-banner` e `.ga-empty-row` com suporte a `html.dark` |
| `src/lib/alunos-turmas-utils.test.ts` | Academic, testes | componente-novo | LOW | 8 testes unitários do utilitário puro |
| `src/lib/academic-service-vinculos.test.ts` | Academic, testes | componente-novo | LOW | 4 testes unitários do carregamento em lote e chunking |
| `src/components/Tabs/GerenciarAlunosTab.turmas.test.ts` | Presentation, testes | componente-novo | LOW | 5 testes de componente da coluna Turmas, 6 filtros de status, busca combinada e estado de erro |
| `src/views/secretaria-turmas-alunos.test.ts` | Presentation, testes | componente-novo | LOW | 3 testes de integração de `SecretariaView` |

## Diff conceitual por componente

### Academic (`src/lib/academic-service.ts` e `src/lib/alunos-turmas-utils.ts`)

O serviço acadêmico ganhou `getVinculosTurmasPorAlunos(alunoIds)`, estritamente somente leitura. Ele elimina consultas repetidas por aluno (N+1), retorna imediatamente `{ data: {}, error: null }` quando a lista de alunos é vazia e divide listas acima de 200 IDs em chunks paralelos. As regras de normalização de modalidade (`formacao` → `Curso Livre`, demais/nulo → `Técnico`), ordenação (`Técnico` antes de `Curso Livre`, `ativo` antes de histórico), formatação de status não-ativo (`Concluída`, `Trancada`, `Evadida`), filtragem e renderização HTML segura (`escapeHTML`) foram concentradas em `src/lib/alunos-turmas-utils.ts`.

### Presentation (`src/views/secretaria.ts`, `src/components/Tabs/GerenciarAlunosTab.ts`, `src/styles/main.css`)

`SecretariaView` consulta os vínculos em lote após carregar `AdminService.listAlunos()` (apenas se `alunos.length > 0`), isolando falhas de consulta de matrículas para que os dados cadastrais dos alunos sigam visíveis. `GerenciarAlunosTab` recebeu props opcionais (`vinculosPorAluno`, `matriculasErro`), a coluna `Turmas` exibindo Técnico, Curso Livre, ambos ou `"Sem turma associada"`, um segundo controle de filtro (`#filtro-status-matricula`) para alternar entre `Ativas`, `Todas (com histórico)`, `Concluídas`, `Trancadas`, `Evadidas` e `Sem turma ativa`, além da busca estendida combinada (restrita a `tbody.ga-alunos-tbody tr.aluno-row` para não interferir na tabela de inconsistências de CPF). `main.css` recebeu as classes `.ga-*` para temas claro e escuro.

### Tipos (`src/types/domain.ts`)

Novos tipos `ModalidadeTurma`, `FiltroStatusMatricula` e `VinculoTurmaAluno` adicionados sem alterar interfaces existentes.

## Preservadas

- RB01 + Adendo `001-tipos-curso`: matrícula simultânea entre curso técnico e curso de formação preservada sem alteração de regras de matrícula 🟢
- RB13: classificação `tecnico` vs `formacao` (com `null` tratado como `tecnico`) preservada e reutilizada 🟢
- RB11: proteção contra escalada de privilégios em `AdminService` intocada 🟢
- Assinatura e comportamento de `AdminService.listAlunos()` preservados intactos (sem impacto em `src/views/financeiro.ts` ou `DocumentosTab`) 🟢
- Permissões `view_secretaria` e políticas RLS de `perfis`, `matriculas`, `turmas` e `cursos` preservadas sem alteração 🟢
- Funcionalidade 100% somente leitura: nenhuma escrita em `matriculas`, `turmas`, `cursos` ou `perfis` 🟢

## Modificadas

Nenhuma regra de negócio confirmada do legado foi alterada ou removida. A feature adiciona regras novas de exibição e filtragem somente leitura (RN-01 a RN-08 do `requirements.md`) sobre o Painel da Secretaria, preservando integralmente o comportamento e os contratos existentes.
