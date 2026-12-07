# Code/Spec Matrix

> Mapeamento de arquivos do legado para as specs SDD

## Legenda

- 🟢 **COBERTO** — especificação completa gerada
- 🟡 **PARCIAL** — parcialmente coberto
- 🔴 **NÃO COBERTO** — sem spec gerada

---

## Módulos — Arquivos Fonte → Spec

| Arquivo do Legado | Unit Correspondente | Cobertura |
|-------------------|---------------------|-----------|
| `src/lib/authz.ts` | auth/ | 🟢 |
| `src/auth/session.ts` | auth/ | 🟢 |
| `src/views/login.ts` | auth/ | 🟡 |
| `src/views/signup.ts` | auth/ | 🟡 |
| `src/views/force-change-password.ts` | auth/ | 🟡 |
| `src/views/forgot-password.ts` | auth/ | 🟡 |
| `src/views/reset-password.ts` | auth/ | 🟡 |
| `src/lib/admin-service.ts` | admin/ | 🟢 |
| `src/views/secretaria.ts` | admin/ | 🟡 |
| `src/components/Tabs/GerenciarAlunosTab.ts` | admin/ | 🟡 |
| `src/components/Tabs/GerenciarProfessoresTab.ts` | admin/ | 🟡 |
| `src/components/Tabs/GerenciarCursosTab.ts` | admin/ | 🟡 |
| `src/views/dashboard.ts` | admin/ | 🟡 |
| `src/lib/academic-service.ts` | academic/ | 🟢 |
| `src/lib/grades-utils.ts` | academic/ | 🟡 |
| `src/views/professor.ts` | academic/ | 🟡 |
| `src/components/Tabs/NotasEstagioTab.ts` | academic/ | 🟡 |
| `src/views/professor-registrar-aula.ts` | academic/ | 🟡 |
| `src/lib/professor-service.ts` | professor/ | 🟢 |
| `src/lib/professor-details-service.ts` | professor/ | 🟢 |
| `src/views/professor-details.ts` | professor/ | 🟡 |
| `src/views/professor-turmas.ts` | professor/ | 🟡 |
| `src/views/professor-alunos.ts` | professor/ | 🟡 |
| `src/views/gestao-turmas.ts` | course/ | 🟡 |
| `src/lib/course-service.ts` | course/ | 🟢 |
| `src/views/matriz.ts` | course/ | 🟡 |
| `src/lib/student-details-service.ts` | student/ | 🟢 |
| `src/views/student-details.ts` | student/ | 🟡 |
| `src/views/profile.ts` | student/ | 🟡 |
| `src/lib/documents-service.ts` | documents/ | 🟢 |
| `src/views/documents.ts` | documents/ | 🟡 |
| `src/lib/financeiro-service.ts` | financeiro/ | 🟢 |
| `src/views/financeiro.ts` | financeiro/ | 🟡 |
| `src/lib/audit-service.ts` | audit/ | 🟢 |
| `src/views/audit-log.ts` | audit/ | 🟢 |

---

## Arquivos de Infraestrutura

| Arquivo | Cobertura | Observação |
|---------|-----------|------------|
| `src/lib/supabase.ts` | n/a | Configuração, não especificação |
| `src/types/index.ts` | n/a | Definições de tipos |
| `src/types/domain.ts` | n/a | Tipos de domínio |
| `src/main.ts` | n/a | Entry point |
| `src/vite-env.d.ts` | n/a | Configuração Vite |
| `src/lib/validation.ts` | n/a | Utilitário de validação |
| `src/lib/security.ts` | n/a | Utilitário de segurança |
| `src/lib/toast.ts` | n/a | Notificações |
| `src/lib/pdf-service.ts` | n/a | Geração PDF (utilitário) |
| `src/lib/excel-service.ts` | n/a | Exportação Excel (utilitário) |
| `src/lib/date-utils.ts` | n/a | Utilitário de datas |
| `src/lib/instituicao-service.ts` | 🟢 | Dados e logo institucional (PDF header) |
| `src/lib/cpf-service.ts` | 🟢 | Validação e auditoria de CPF duplicado |
| `src/lib/person-groups.ts` | 🟢 | Agrupamento de pessoas sem duplicação |
| `src/lib/alunos-turmas-utils.ts` | 🟢 | Ordenação e filtro de vínculos de turmas |
| `src/lib/password-toggle.ts` | 🟢 | Toggle acessível de visibilidade de senha |

---

## Testes (34 suítes Vitest)

| Arquivo | Cobertura | Observação |
|---------|-----------|------------|
| `src/auth/session.test.ts` | n/a | Teste unitário |
| `src/lib/academic-service.test.ts`, `-estagio.test.ts`, `-indicadores.test.ts`, `-vinculos.test.ts` | n/a | Testes unitários de serviço acadêmico |
| `src/lib/admin-service.pessoa.test.ts`, `cpf-service.test.ts`, `person-groups.test.ts`, `alunos-turmas-utils.test.ts` | n/a | Testes de cadastro/identidade/vínculos |
| `src/lib/grades.test.ts`, `course-service.test.ts`, `professor-service.test.ts`, `student-details-service.test.ts` | n/a | Testes unitários de domínio |
| `src/lib/documents-service.test.ts`, `certificate-service.test.ts`, `instituicao-service.test.ts`, `pdf-service.test.ts` | n/a | Testes de documentos e PDFs |
| `src/lib/authz.test.ts`, `security.test.ts`, `validation.test.ts`, `concurrency-control.test.ts`, `audit-service.test.ts`, `matricula-utils.test.ts`, `password-toggle.test.ts` | n/a | Testes de segurança, validação e utilitários |
| `src/views/*.test.ts`, `src/components/Tabs/*.test.ts` | n/a | Testes de UI/DOM (jsdom) |

---

## Estatísticas de Cobertura

| Métrica | Valor |
|---------|-------|
| Total arquivos `.ts` (`src/` + Edge Functions) | 131 |
| Suítes de teste (`*.test.ts`) | 34 |
| Units com spec completa | 9/9 (100%) |

---

## Gaps Identificados

- 🔴 Views de login/signup não têm spec dedicada (embora auth tenha)
- 🔴 Componentes de UI (tabs, modais) não mapeados individualmente
- 🟡 Alguns serviços utilitários não têm spec (pdf-service, excel-service)

**Recomendação:** Para cobertura total, gerar spec dedicada para módulo "shared" com utilitários.

---

**Confiança:** 🟡 Parcial — nem todos os arquivos foram mapeados explicitamente nas specs