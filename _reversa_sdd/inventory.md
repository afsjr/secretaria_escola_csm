# Inventário — secretaria_escola_csm

> Re-extraído pelo Scout em 2026-12-07 (base original: 2026-05-19, atualizado em 2026-09-06 e 2026-12-07)
> Sistema de Gestão Escolar — Colégio São Marcos (CSM)

---

## Resumo Quantitativo

| Métrica | Valor Atual (2026-12-07) |
|---------|--------------------------|
| Arquivos em `src/` | 129 arquivos (30.469 linhas totais) |
| Arquivos TypeScript (`src/` + `supabase/functions/`) | 131 arquivos `.ts` |
| Arquivos de teste (`*.test.ts`) | 34 suítes Vitest |
| Arquivos SQL (`supabase/`) | 14 arquivos `.sql` |
| Estilos (`src/styles/`) | 1 arquivo (`main.css`, 3.296 linhas) |
| Edge Functions (`supabase/functions/`) | 3 funções Deno |
| Módulos de domínio identificados | 9 (`auth`, `admin`, `academic`, `professor`, `course`, `student`, `documents`, `financeiro`, `audit`) |

---

## Estrutura de Pastas

```
secretaria_escola_csm/
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
├── vitest.config.ts
├── vercel.json
├── PRODUCT.md                       # Visão de produto (adicionado em 2026-11-27)
├── DESIGN.md                        # Sistema de design e tokens (adicionado em 2026-11-27)
├── .github/workflows/
│   ├── ci.yml                       # CI: tsc --noEmit + vitest run
│   └── deploy.yml                   # Deploy automático para GitHub Pages (dist/)
│
├── src/
│   ├── main.ts                      # Entry point SPA e roteador hash/path
│   ├── vite-env.d.ts
│   ├── styles/
│   │   └── main.css                 # Design tokens e estilos globais (3.296 LOC)
│   ├── types/                       # 3 arquivos (606 LOC)
│   │   ├── index.ts
│   │   ├── domain.ts
│   │   └── dom.d.ts
│   ├── auth/                        # 3 arquivos (451 LOC)
│   │   ├── session.ts
│   │   ├── session.test.ts
│   │   └── signup-handler.ts
│   ├── lib/                         # 53 arquivos (11.167 LOC — serviços, utilitários e 22 testes)
│   │   ├── supabase.ts
│   │   ├── admin-service.ts (+ admin-service.pessoa.test.ts)
│   │   ├── academic-service.ts (+ academic-service*.test.ts: base, estagio, indicadores, vinculos)
│   │   ├── alunos-turmas-utils.ts (+ .test.ts)
│   │   ├── professor-service.ts (+ .test.ts)
│   │   ├── course-service.ts (+ .test.ts)
│   │   ├── student-details-service.ts (+ .test.ts)
│   │   ├── professor-details-service.ts
│   │   ├── financeiro-service.ts
│   │   ├── documents-service.ts (+ .test.ts)
│   │   ├── certificate-service.ts (+ .test.ts)
│   │   ├── instituicao-service.ts (+ .test.ts)
│   │   ├── audit-service.ts (+ .test.ts)
│   │   ├── cpf-service.ts (+ .test.ts)
│   │   ├── person-groups.ts (+ .test.ts)
│   │   ├── matricula-utils.ts (+ .test.ts)
│   │   ├── password-toggle.ts (+ .test.ts)
│   │   ├── excel-service.ts
│   │   ├── pdf-service.ts (+ .test.ts)
│   │   ├── validation.ts (+ .test.ts)
│   │   ├── authz.ts (+ .test.ts)
│   │   ├── rate-limiter.ts
│   │   ├── security.ts (+ .test.ts)
│   │   ├── concurrency-control.ts (+ .test.ts)
│   │   ├── grades-utils.ts (+ grades.test.ts)
│   │   ├── toast.ts
│   │   ├── dom-utils.ts
│   │   ├── date-utils.ts
│   │   ├── icons.ts
│   │   └── keyboard-shortcuts.ts
│   ├── hooks/                       # 1 arquivo (54 LOC)
│   │   └── useAuditStats.ts
│   ├── components/                  # 9 arquivos raiz (1.115 LOC)
│   │   ├── index.ts
│   │   ├── modal.ts
│   │   ├── NotificationDropdown.ts
│   │   ├── search-palette.ts
│   │   ├── skeleton.ts
│   │   ├── empty-state.ts
│   │   ├── tabela-alunos.ts
│   │   ├── tabela-professores.ts
│   │   ├── RequestTable.ts
│   │   ├── audit/                   # 3 arquivos (209 LOC)
│   │   │   ├── AuditBarChart.ts
│   │   │   ├── AuditCards.ts
│   │   │   └── AuditTrendChart.ts
│   │   └── Tabs/                    # 14 arquivos (3.281 LOC)
│   │       ├── OverviewTab.ts
│   │       ├── CadastroAlunoTab.ts
│   │       ├── CadastroProfessorTab.ts
│   │       ├── DiarioClasseTab.ts (+ .test.ts)
│   │       ├── DocumentosTab.ts (+ .test.ts)
│   │       ├── GerenciarAlunosTab.ts (+ .test.ts + .turmas.test.ts)
│   │       ├── GerenciarCertificadosTab.ts
│   │       ├── GerenciarCursosTab.ts
│   │       ├── GerenciarProfessoresTab.ts
│   │       └── NotasEstagioTab.ts
│   ├── views/                       # 38 arquivos (10.007 LOC)
│   │   ├── login.ts, signup.ts, home.ts, dashboard.ts, dashboard-home.ts
│   │   ├── forgot-password.ts, reset-password.ts, force-change-password.ts
│   │   ├── aluno-notas.ts, profile.ts
│   │   ├── secretaria.ts (+ .test.ts), secretaria-estagio.ts, secretaria-turmas-alunos.test.ts
│   │   ├── student-details.ts, professor-details.ts
│   │   ├── professor.ts, professor-turmas.ts (+ .test.ts), professor-alunos.ts
│   │   ├── professor-registrar-aula.ts, professor-turmas-alertas.ts
│   │   ├── professor-turmas-frequencia.ts (+ .test.ts)
│   │   ├── professor-turmas-notas.ts (+ .test.ts)
│   │   ├── professor-turmas-pdf.ts, professor-turmas-types.ts
│   │   ├── gestao-turmas.ts, gestao-turmas-indicadores.ts (+ .test.ts)
│   │   ├── matriz.ts, financeiro.ts, documents.ts
│   │   ├── configuracoes.ts, directory.ts
│   │   └── audit-log.ts, audit-dashboard.ts
│   └── test/                        # 2 arquivos (setup.ts + __mocks__/supabase.ts)
│
└── supabase/
    ├── config.toml
    ├── schema.sql
    ├── migration.sql
    ├── migration_calendario_pendencia.sql
    ├── migration_frequencia_rls.sql
    ├── recovery_admin.sql
    ├── rls_fix.sql
    ├── rls_perfis_fix.sql
    ├── rls_tabelas_mortas.sql
    ├── security_hardening_v4.sql
    ├── migrations/
    │   ├── 20260523145009_rls_professor_perfis.sql
    │   ├── 20260523145100_fix_rls_professor_perfis.sql
    │   ├── 20260523153000_tipos_curso.sql
    │   ├── 20260523220000_certificados.sql
    │   └── 20260523230000_rls_instituicao_assets.sql
    └── functions/
        ├── admin-create-user/index.ts
        ├── admin-reset-password/index.ts
        └── get-logs-agrupados/index.ts
```

---

## Mapeamento de Módulos (9 domínios)

| Módulo | Responsabilidade Principal | Arquivos-Chave |
|--------|---------------------------|----------------|
| `auth` | Autenticação, sessão, timeout, reset/troca de senha e guards | `src/auth/session.ts`, `src/auth/signup-handler.ts`, `src/lib/authz.ts`, `src/lib/password-toggle.ts` |
| `admin` | Gestão administrativa, secretaria, usuários, configurações da instituição | `src/lib/admin-service.ts`, `src/lib/instituicao-service.ts`, `src/views/secretaria.ts`, `src/views/configuracoes.ts`, Edge Functions |
| `academic` | Turmas, matrículas, diário, notas, frequência, estágio e indicadores pedagógicos | `src/lib/academic-service.ts`, `src/lib/grades-utils.ts`, `src/views/gestao-turmas*.ts`, `src/components/Tabs/NotasEstagioTab.ts` |
| `professor` | Portal do professor, notas/frequência por turma (`NotasContexto`), registro de aula e alertas | `src/lib/professor-service.ts`, `src/lib/professor-details-service.ts`, `src/views/professor*.ts` |
| `course` | Cursos, tipos de curso, disciplinas e matriz curricular | `src/lib/course-service.ts`, `src/views/matriz.ts`, `src/components/Tabs/GerenciarCursosTab.ts` |
| `student` | Cadastro, detalhes, CPF/duplicidade, turmas do aluno e notas do aluno | `src/lib/student-details-service.ts`, `src/lib/cpf-service.ts`, `src/lib/person-groups.ts`, `src/lib/alunos-turmas-utils.ts`, `src/views/aluno-notas.ts`, `src/components/Tabs/GerenciarAlunosTab.ts` |
| `documents` | Declarações, boletins, atas, certificados, PDFs e exportação Excel | `src/lib/documents-service.ts`, `src/lib/certificate-service.ts`, `src/lib/pdf-service.ts`, `src/lib/excel-service.ts`, `src/views/documents.ts` |
| `financeiro` | Mensalidades, pagamentos, geração de parcelas e relatórios | `src/lib/financeiro-service.ts`, `src/views/financeiro.ts` |
| `audit` | Logs de auditoria, estatísticas e dashboard analítico | `src/lib/audit-service.ts`, `src/hooks/useAuditStats.ts`, `src/components/audit/*`, `src/views/audit-*.ts`, `get-logs-agrupados` |
