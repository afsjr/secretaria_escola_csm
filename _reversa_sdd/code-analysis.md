# Análise de Código — secretary_escola_csm

> Re-extraído pelo Archaeologist em 2026-12-07 (base original: 2026-05-19, atualizado em 2026-09-06 e 2026-12-07)
> Nível de documentação: completo
> Confidence: 🟢 ALTA para 8/9 módulos, 🟡 MÉDIA para financeiro

---

## Visão Geral do Sistema

Sistema de gestão escolar CSM (Secretaria) com arquitetura SPA + Backend-as-a-Service (Supabase).  
Linguagem: TypeScript (strict mode)  
Stack: Vite + Supabase (Auth + PostgreSQL + Edge Functions) + Vitest

---

## 🔐 Módulo: Auth

**Arquivos:** `src/auth/session.ts`, `src/auth/signup-handler.ts`

### Fluxo de Controle

```
Login:
  email + password → supabase.auth.signInWithPassword → startSessionTimeout()

Logout:
  stopSessionTimeout → supabase.auth.signOut

Reset Password:
  email → redirectTo dinâmico → supabase.auth.resetPasswordForEmail

Get Session:
  getSession() → verifica timeout (30min) → se expired → logout + toast
```

### Algoritmos Importantes

1. **Session Timeout** (30 minutos)
   - `SESSION_TIMEOUT_MS = 30 * 60 * 1000`
   - Verificação periódica a cada 60s via `setInterval`
   - Tratamento especial para recovery flow (ignora timeout)

2. **Redirect URL dinâmico**
   ```typescript
   const basePath = window.location.pathname.replace(/\/$/, '')
   const redirectTo = `${window.location.origin}${basePath}/#/reset-password`
   ```

3. **Rollback em registro**
   - Se perfil não for criado, tenta deletar usuário auth (implementação parcial)

### Estruturas de Dados

| Entidade | Campos |
|----------|--------|
| Session | access_token, refresh_token, expires_at, user |
| UserProfile | id, email, nome_completo, perfil, cpf, telefone, etc. |

---

## 👥 Módulo: Admin

**Arquivos:** `src/lib/admin-service.ts`

### Fluxo de Controle

```
createUserByAdmin:
  tenta supabaseAdmin direto
  senão → Edge Function (admin-create-user)
  senão → fallback desenvolvimento

matricularAluno:
  verifica se já está ativo em outra turma
  → insert + auditoria

updateAluno:
  remove campos sensíveis (perfil, email, id, bloqueio_financeiro)
  → update com filtro perfil='aluno'

resetUserPassword:
  tenta Edge Function (admin-reset-password)
  senão → supabaseAdmin (fallback)
  → senha padrão: csm1983#
  → marca force_password_change
```

### Algoritmos Importantes

1. **Fallback Chain de 3 níveis**
   ```typescript
   if (supabaseAdmin) → admin direto
   else if (EDGE_FUNCTIONS_BASE_URL) → Edge Function
   else → modo desenvolvimento (aviso)
   ```

2. **Proteção contra Escalada de Privilégios**
   ```typescript
   delete safeUpdates.perfil
   delete safeUpdates.email
   delete safeUpdates.id
   delete safeUpdates.bloqueio_financeiro
   ```

3. **Auditoria de Operações**
   - Todas as operações admin logam via `AuditService.log()`

---

## 📚 Módulo: Academic

**Arquivos:** `src/lib/academic-service.ts`

### Fluxo de Controle

```
Turmas:
  getTurmas → supabase (ordered by periodo desc, nome asc)
  createTurma → insert
  updateTurma → update
  deleteTurma → delete (verifica matrículas ativas)

Matrículas:
  matricularAluno → verifica se já ativo em outra turma → insert
  getAlunosDaTurma → matriculas + perfis (nested)
  atualizarStatusAdministrativo → update perfis.bloqueio_financeiro + matriculas.status_aluno

Notas:
  getDisciplinasDaTurma → deduplicação por Nome + Módulo
  getNotasCompletasTurma → matriculas + notas (map by aluno_id)
  upsertNotaEstagio → verifica existência → update ou insert (com versao)
```

### Algoritmos Importantes

1. **Deduplicação de Disciplinas**
   ```typescript
   const normalizedName = disc.nome.toLowerCase().trim().replace(/\s+/g, ' ')
   const normalizedModulo = (disc.modulo || '').toLowerCase().trim()
   const key = `${normalizedName}-${normalizedModulo}`
   ```

2. **Controle de Versão em Notas**
   ```typescript
   versao: (existente.versao || 1) + 1
   ```

3. **Validação de Matrícula**
   - Impede aluno ativo em outra turma

---

## 👨‍🏫 Módulo: Professor

**Arquivos:** `src/lib/professor-service.ts`

### Fluxo de Controle

```
Disciplinas/Ofertas:
  getDisciplinasDoProfessor → turma_disciplinas + disciplinas_base + turmas + cursos
  getAllOfertas → todas as ofertas (para secretaria)
  vincularProfessorAOferta → update professor_id

Notas:
  getNotasDaDisciplina → matriculas + bulletin (disciplina_base_id)
  salvarNota → verifica existência → update (com lock) ou insert
  salvarNotasEmLote → Promise.all de salvarNota

Aulas:
  registrarAula → insert + auditoria
  getAulasDaOferta → aulas + perfis
  getAulasDoProfessor → aulas + turma_disciplinas + disciplinas_base + turmas
```

### Algoritmos Importantes

1. **Controle de Concorrência (Optimistic Lock)**
   ```typescript
   const resultado = await updateWithLock('boletim', notaExistente.id, dados, versaoAtual)
   ```

2. **Busca de Notas por disciplina_base_id**
   - Substitui busca por nome antigo

3. **Batch de Notas**
   ```typescript
   const results = await Promise.all(promises)
   const error = results.find(r => r.error)?.error
   ```

---

## 📖 Módulo: Course

**Arquivos:** `src/lib/course-service.ts`, `src/components/Tabs/GerenciarCursosTab.ts`, `src/views/matriz.ts`

### Fluxo de Controle

```
Cursos:
  getCursos → todos (com suporte a filtro por tipo_curso)
  getCursosAtivos → filtro ativo=true
  createCurso → insert (nome, descricao, tipo_curso: 'tecnico' | 'formacao')
  desativarCurso / reativarCurso → update ativo
  validarBloqueioEdicao → impede troca de tipo_curso se houver turmas ativas vinculadas

Matriz Curricular:
  getMatrizCurricular → disciplinas_base where curso_id → order by modulo, nome

Ofertas:
  getOfertasDaTurma → turma_disciplinas + disciplinas_base + perfis (professor)
  criarOfertaDisciplina → insert (turma_id + disciplina_base_id + professor_id)
  atribuirProfessorAEstrutura → update professor_id
  removerOfertaDisciplina → delete
```

### Estrutura de Dados

| Entidade | Descrição |
|----------|------------|
| Curso | id, nome, descricao, ativo, tipo_curso ('tecnico' \| 'formacao') |
| DisciplinaBase | id, nome, modulo, curso_id, carga_horaria |
| TurmaDisciplina | id, turma_id, disciplina_base_id, professor_id |

---

## 🎓 Módulo: Student

**Arquivos:** `src/lib/student-details-service.ts`, `src/views/student-details.ts`, `src/views/aluno-notas.ts`

### Fluxo de Controle

```
Endereço:
  getEndereco → perfis_enderecos (user_id)
  saveEndereco → upsert (get → insert ou update)
  deleteEndereco → delete

Responsáveis:
  getResponsaveis → responsaveis (aluno_id) → order by principal desc, nome asc
  addResponsavel → insert
  updateResponsavel → update
  deleteResponsavel → delete

Observações:
  getObservacoes → observacoes_aluno + criado_por_perfis (nested)
  addObservacao → insert (com usuario_id do session)
  updateObservacao → update
  deleteObservacao → delete

Minhas Notas (Visão do Aluno - aluno-notas.ts):
  getBoletim(alunoId) → notas N1, N2, N3, Rec por disciplina
  calcularMediaParcial + calcularNotaFinal (via grades-utils.ts)
  agrupamento de disciplinas por módulo da matriz
  exibição de status derivado (Aprovado, Reprovado, Cursando)

Dados Completos:
  getAlunoCompleto → perfil + endereco + responsaveis + observacoes + matricula
```

### Algoritmos Importantes

1. **Upsert de Endereço**
   ```typescript
   const { data: existing } = await this.getEndereco(userId)
   if (existing) → update else → insert
   ```

2. **Cálculo de Média e Status do Aluno**
   ```typescript
   const media = calcularMediaParcial(n1, n2, n3)
   const final = calcularNotaFinal(media, rec)
   const status = disciplina.status === 'pendente' ? 'Cursando' : calcularStatusAluno(final)
   ```

3. **Menor de Idade via RPC**
   ```typescript
   await supabase.rpc('aluno_eh_menor', { aluno_id })
   ```

---

## 📄 Módulo: Documents

**Arquivos:** `src/lib/documents-service.ts`, `src/lib/certificate-service.ts`, `src/components/NotificationDropdown.ts`, `src/components/Tabs/GerenciarCertificadosTab.ts` | Complexity: MEDIUM-HIGH

### Fluxo de Controle

```
Solicitações de Documentos:
  createRequest → insert (user_id, tipo='pendente')
  getMyRequests → select where user_id
  getAllOpenRequests → select * (admin)
  getPendingByUser → select pendentes filtradas por user_id (usado no dropdown de notificações)
  updateStatus → update status

Geração de Certificados (CertificateService):
  validateConclusao → verifica aprovação em todas as disciplinas obrigatórias e estágio
  generateHashAutenticidade → gera hash SHA-256 para validação pública do certificado
  getConteudoProgramatico → busca ementa e carga horária por módulo
  gerarCertificadoPDF → renderização com jsPDF (templates Técnico e Formação, frente e verso)
  uploadLogo / uploadAssinatura → gestão de assets no bucket 'certificados-imagens' do Supabase Storage
  emissaoEmLote → processa lista de alunos aptos com download em lote

Central de Notificações (NotificationDropdown):
  escuta solicitações pendentes no header do dashboard
  badge dinâmico com contagem não lida
  ação rápida para visualização e conclusão
```

### Estruturas de Dados

| Entidade | Campos |
|----------|--------|
| Solicitacao | id, user_id, tipo_documento, status, created_at |
| CertificadoModelo | id, curso_id, tipo, template_html, ativo |
| ConteudoProgramatico | id, curso_id, modulo, descricao, carga_horaria |
| CertificadoEmitido | id, aluno_id, curso_id, codigo_autenticidade, emitido_em |

---

## 💰 Módulo: Financeiro

**Arquivos:** `src/lib/financeiro-service.ts` | Confidence: 🟡 MÉDIO

### Fluxo de Controle

```
getResumo → pagamentos (todos) → itera para somar
getInadimplentes → perfis + pagamentos (join) where status='atrasado'
getHistoricoAluno → pagamentos where aluno_id
criarAcordo → insert acordo + update pagamentos para 'acordo'
getConfig → financiero_config → transforma em key-value object
```

---

## 🛡️ Módulo: Audit

**Arquivos:** `src/lib/audit-service.ts`, `src/hooks/useAuditStats.ts`, `src/components/audit/AuditBarChart.ts`, `src/components/audit/AuditCards.ts`, `src/components/audit/AuditTrendChart.ts`, `src/views/audit-dashboard.ts`

### Fluxo de Controle

```
Registro de Logs:
  registrarLog → insert tabela 'audit_log' (acao, usuario_id, tabela, dados_anteriores, dados_novos)

Agregação e Estatísticas:
  Edge Function get-logs-agrupados → agrega eventos por período (7d, 30d, 3m, 6m, 12m)
  useAuditStats hook → consome dados agregados com cache client-side (5 min TTL)
  AuditCards → métricas consolidadas (total de eventos, usuários ativos, ações críticas)
  AuditBarChart & AuditTrendChart → renderização de barras e tendências temporais
```

### Algoritmos Importantes

1. **Resumo sem SQL Aggregation**
   ```typescript
   pagamentos.forEach((p: any) => {
     if (p.status === 'atrasado') { ... }
     if (p.status === 'pago') { ... }
   })
   ```

2. **Acordo em 2 fases**
   - Cria acordo
   - Atualiza pagamentos para 'acordo'

---

## 📋 Módulo: Audit

**Arquivos:** `src/lib/audit-service.ts`

### Fluxo de Controle

```
log → try-catch → getUserProfile → insert (não-bloqueante)
getLogs → query com filtros + paginação
getUniqueActions → extract unique from array
getCountsBySeverity → itera para contar
getHighSeverityLogs → filtra por severity mapping
```

### Algoritmos Importantes

1. **Log Não-Bloqueante**
   ```typescript
   if (error) { console.error(...); return { error: null } }
   ```

2. **Mapeamento de Severidade**
   ```typescript
   const ACTION_SEVERITY = {
     "reset_senha": "alta",
     "delete_usuario": "alta",
     "lancar_nota": "media",
     "login_sucesso": "baixa"
   }
   ```

3. **Helper withAudit**
   ```typescript
   export async function withAudit(fn, { acao, tabela_afetada, descricao }) {
     return async function(...args) {
       const result = await fn(...args)
       if (!result.error) { await AuditService.log(...) }
       return result
     }
   }
   ```

---

## 🔗 Padrões Transversais

### Controle de Concorrência

Arquivo: `src/lib/concurrency-control.ts`
- Optimistic locking via campo `versao`
- `updateWithLock(table, id, data, expectedVersion)`

### Validação

Arquivo: `src/lib/validation.ts`
- Zod schemas para validação runtime

### Autenticação/Autorização

Arquivo: `src/lib/authz.ts`
- RBAC via `hasPermission(role, action)`

### Rate Limiting

Arquivo: `src/lib/rate-limiter.ts`
- Limite de requisições por IP/session

---

## 🔄 Evoluções Consolidadas na Re-extração (2026-09-06 → 2026-12-07)

1. **Auth (`src/lib/password-toggle.ts`)**: `addPasswordToggle(input)` adiciona botão acessível (`aria-label`) para alternar visibilidade de senha em login, signup, reset e troca forçada de senha.
2. **Admin (`supabase/functions/admin-reset-password/index.ts`, `src/lib/admin-service.ts`, `src/lib/person-groups.ts`)**: Edge Function `admin-reset-password` inclui `master_admin` na lista de perfis autorizados (`["admin", "master_admin", "secretaria", "coordenacao"]`); `admin-service` suporta reset em lote (`resetUserPasswords`); `agruparPorPessoa` consolida múltiplos perfis por nome normalizado/email e sinaliza `cpfConflitante`.
3. **Academic (`src/lib/grades-utils.ts`, `src/lib/academic-service.ts`, `src/views/gestao-turmas-indicadores.ts`)**:
   - Fonte única de cálculo em `grades-utils.ts`: `calcularMediaParcial` divide apenas pelas notas lançadas (`> 0`), `calcularPercentualFrequencia` aplica `Math.round(100 - (faltas * 100) / cargaHoraria)` limitado a `[0, 100]`, e `disciplinaTemEstagio` + `arredondarNota` (múltiplos de `0.5`).
   - Lançamento de nota/parecer de estágio (`upsertNotaEstagio`, `upsertNotaEstagioLote`) e `NotasEstagioTab.ts`.
   - Ata de Resultados Finais (`getDadosAtaTurma`, `_extrairAnoLetivo`, `_montarComponenteResultado`, `_derivarSituacaoFinal`).
   - Indicadores Pedagógicos de Turma (`getIndicadoresPedagogicosTurma` + `renderIndicadoresTurma`).
4. **Professor (`src/views/professor-turmas*.ts`)**: Estado global em `window` substituído por `NotasContexto` (`Map<string, Record<string, NotaExistente>>`) tipado e escopado por renderização; busca de alunos por turma (`MatriculasTurmaResultado`) compartilhada entre lançamento de notas e frequência para eliminar consultas duplicadas.
5. **Course (`src/lib/course-service.ts`)**: `vincularProfessorDisciplina`, `desvincularProfessorDisciplina` e `ofertaPossuiHistorico` para gerenciar vínculos docente-disciplina sem perder histórico.
6. **Student (`src/lib/cpf-service.ts`, `src/lib/alunos-turmas-utils.ts`, `src/components/Tabs/GerenciarAlunosTab.ts`)**: Validação de CPF duplicado via `CpfService.cpfJaExiste` (RPC `cpf_ja_existe` com fallback direto) e `listarInconsistenciasCPF`; exibição de vínculos de turmas ordenados (`ordenarVinculosTurma`) com filtro de status de matrícula (`FILTRO_STATUS_MATRICULA_OPCOES`).
7. **Documents (`src/lib/instituicao-service.ts`, `src/lib/pdf-service.ts`)**: `InstituicaoService` gerencia logo e cabeçalho institucional (`getPDFHeader`, endereço atualizado do colégio); `PDFService` gera Ata de Resultados Finais (`generateAtaResultadosPDF`), declaração de matrícula atualizada e posicionamento/alinhamento corrigidos nos cabeçalhos.
8. **Design System e Produto (`PRODUCT.md`, `DESIGN.md`, `src/styles/main.css`)**: Polish global de superfícies, contraste sobre ouro, correção de logout mobile e refinamento do shell do dashboard.

---

## 📊 Métricas

| Métrica | Valor |
|---------|-------|
| Total Módulos | 9 |
| Total Arquivos (`src/`) | 129 (30.469 LOC) |
| Suítes de Teste (`*.test.ts`) | 34 |
| Complexidade Alta | admin, academic, professor |
| Complexidade Média | auth, course, student, financeiro, audit, documents |

---

## ⚠️ Observações

1. **Financeiro**: Sem agregações SQL, iteração manual (performance)
2. **Student**: getAlunoCompleto() não usa Promise.all (sequencial)
3. **Auth**: Rollback de registro incompleto
4. **Frequência**: Implementação simplificada (log-only)

---

## Próximo Passo

O Detetive vai extrair regras de negócio implícitas, ADRs retroativos e matriz de permissões.