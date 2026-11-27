# Polish Impeccable — Superfícies, Contraste e Aderência ao DESIGN.md

Data: 2026-11-27
Escopo aprovado: pendências restantes de consistência visual em `src/**`, guiadas por `PRODUCT.md` e `DESIGN.md`.
Origem: comando `polish` do skill Impeccable (terceira rodada — fechamento das pendências de superfícies, contraste sobre dourado, faixas coloridas residuais e emojis).

## Justificativa de escrita

`allowLegacyEdits: true` e `allowedPaths` inclui `src/**` e `_reversa_refactor/**` em `.reversa/reversa-config.json`.
`index.html` permaneceu intocado (fora de `allowedPaths`).

## Mudanças

### P1 — Contraste e acessibilidade (*The No-Gold-On-White Text Rule*)
- Avatares com iniciais em texto branco sobre `--accent` (`#FFD700`, contraste ~1,4:1) corrigidos para `color: var(--primary-hover)` (~6:1) em 5 views:
  - `src/views/professor-alunos.ts`
  - `src/views/professor-details.ts`
  - `src/views/student-details.ts`
  - `src/views/profile.ts`
  - `src/views/audit-log.ts`
- `src/views/home.ts`: ícone sobre `--accent` alterado de `var(--text-main)` (que ficava claro em `html.dark`) para `var(--primary-hover)`.
- `src/views/gestao-turmas.ts`: botão `.btn-editar-turma` com texto e borda em `var(--accent)` sobre fundo claro corrigido para `var(--primary)`.
- `src/views/configuracoes.ts`: status de upload de logo em `var(--accent)` sobre fundo claro corrigido para `var(--text-muted-strong)`.
- `src/views/financeiro.ts`: botão `#btn-gerar-recibo` com `color: #000` sobre `var(--accent)` padronizado para `var(--primary-hover)`.

### P2 — Remoção de faixas coloridas residuais (*The Semantic Dot Over Strip Rule*)
- `src/styles/main.css`: removidos `border-top: 3px solid` de `.gt-indicador-card-{media,presenca,alunos,disciplinas}`; a cor semântica migrou para `.gt-indicador-valor` (`--primary`, `--success`, `--info`, `--text-main`).
- `src/views/home.ts`: removidos `border-left: 4px` dos três cards `.home-option`; o card de treinamento deixou de usar gradiente claro fixo (`#F0FDF4`/`#DCFCE7`) e passou para `var(--success-bg)` + `border-color: var(--success)` (compatível com tema escuro).

### P3 — Paridade de tema escuro e tokens (*The Tokenized Surface Rule*)
- Substituídas todas as ocorrências restantes de `background: white` em superfícies operacionais por `var(--white)` (com bordas e raios tokenizados onde aplicável), zerando fundos brancos hardcoded fora de `@media print`:
  - Tabs: `GerenciarCursosTab.ts` (também `#f8f9fa` → `var(--bg-app)` e cor de texto nos botões Cancelar), `DocumentosTab.ts` (também `#FEF3C7` → `var(--warning-bg)` + `var(--warning-text)`), `CadastroAlunoTab.ts`, `CadastroProfessorTab.ts`, `DiarioClasseTab.ts`.
  - Componentes: `modal.ts`, `tabela-alunos.ts`, `tabela-professores.ts`, `AuditCards.ts` (`#D97706` → `var(--warning-text)`, `border-radius: var(--radius-lg)` e `tabular-nums`), `AuditBarChart.ts`, `AuditTrendChart.ts`.
  - Views: `dashboard.ts` (inputs do modal de troca obrigatória), `configuracoes.ts`, `gestao-turmas.ts`, `financeiro.ts` (`border-radius: 12px` → `var(--radius-lg)`), `matriz.ts`, `professor.ts`, `professor-alunos.ts`, `professor-details.ts`, `professor-registrar-aula.ts`, `audit-log.ts`, `documents.ts`, `profile.ts`, `student-details.ts`.

### P4 — Ícones e acabamento de navegador (`craft-floor.md`)
- `src/views/configuracoes.ts`: emojis `✅`/`⚠️` na lista de especificações trocados por `${ICONS.check}` e `${ICONS.warning}`; emojis `⏳`/`❌`/`✅` removidos da mensagem de status de upload.
- `src/styles/main.css`: adicionados `::selection` temático em Carmesim CSM suave e `caret-color: var(--primary)` em `input, textarea`.
- `src/views/login.ts`: preservado `#4b5563` em `.auth-brand-side` intencionalmente, pois o painel esquerdo força fundo claro mesmo em `html.dark` (onde `--text-muted-strong` viraria `#B4B4B4`, quebrando contraste).

## Evidência

- Varredura pós-edição em `src/`:
  - `background(-color)?:\s*(white|#fff|#ffffff)`: **0 hits** fora de `@media print` (`main.css:1706,1718`).
  - `background: var(--accent).*color: white`: **0 hits**.
  - `border-(left|top|bottom):\s*[3-6]px` em cards: **0 hits** (restam apenas o anel do spinner em `main.css:233`, sublinhado de `h2` e aba ativa em `gestao-turmas.ts:128,133`).
- `npm run type-check`: OK (0 erros).
- `npm run build`: OK (47.42s, 407 módulos).
- `npx vitest run`: 29 arquivos, 381 testes — **377 passam, 4 falham** (exatamente as mesmas 4 falhas pré-existentes em `src/views/secretaria.test.ts` e `src/components/Tabs/GerenciarAlunosTab.test.ts`, arquivos não alterados nesta rodada; todas as suítes dos arquivos tocados — `DiarioClasseTab`, `DocumentosTab`, `gestao-turmas-indicadores` — passaram).

## Pendências restantes

- `index.html`: loader inicial com gradiente navy `#1e3a5f` + dourado `#d4a520` (fora de `allowedPaths`; requer liberação explícita do usuário se desejar alinhar ao Carmesim CSM).
- Validação visual em navegador para rotas autenticadas restritas (Financeiro, Configurações, Auditoria e Professor) nos modos claro/escuro.
