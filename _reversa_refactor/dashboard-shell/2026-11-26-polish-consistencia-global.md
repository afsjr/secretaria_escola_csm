# Polish Impeccable — Consistência global

Data: 2026-11-26
Escopo aprovado: consistência global das telas sinalizadas pelo detector, em `src/**`.
Origem: comando `polish` do skill Impeccable, modo Operate, com dev server + screenshots (375/768/1440, claro/escuro).

## Justificativa de escrita

`allowLegacyEdits: true` e `allowedPaths` inclui `src/**` em `.reversa/reversa-config.json`.
`index.html` ficou fora do escopo por decisão do usuário (loader navy/dourado vira pendência).

## Decisões

- O mundo visual vigente (CSM vermelho `#C41E3A` + dourado `#FFD700`) foi preservado; polish = refinamento.
- `#d11218` (título/logo) e `#008e2b` (botão de treinamento) são intencionais. Foram apenas tokenizados como `--brand-red` / `--brand-green`, sem mudança visível.
- Fonte Inter mantida (identidade existente), apesar do aviso `overused-font`.
- Spinner com `border-top: 4px` mantido (anel do loader, não é card/alerta — fora do ban da craft-floor).

## Mudanças

### P1 — contraste e tokens
- `--text-muted`: `#7A7A7A` → `#666666` (5,74:1 no branco / 5,22:1 em `#F5F5F5`).
- Removidos os fallbacks `var(--text-muted, #888)` (4 usos no bloco de notificações).
- Novo token `--info` (`#2563EB` claro / `#60A5FA` escuro) — antes usado em `OverviewTab` sem estar definido.
- Novo token `--bg-card: var(--white)` (usado com fallback em alguns pontos).
- Novos tokens de marca: `--brand-red`, `--brand-red-rgb`, `--brand-green`, `--brand-green-rgb`.
- `.notification-footer a`: dourado sobre branco (`var(--accent)`) → `var(--primary)`.

### P2 — accents e consistência de cards
- Removido `.stat-card::after` (faixa de 3px no topo); a cor semântica agora vai para `.stat-card-icon` via `--stat-accent`.
- Removidos `border-bottom: 4px` coloridos em `OverviewTab`, `GerenciarAlunosTab`, `GerenciarProfessoresTab`; a cor permanece no valor numérico.
- Removidos `border-top: 4px` de `GerenciarCertificadosTab`, `AuditCards`, `financeiro` e `gestao-turmas`.
- Removidos `border-left` coloridos (side-tab) de: `GerenciarAlunosTab` (painel CPF), `NotasEstagioTab`, `configuracoes`, `directory`, `professor-alunos`, `professor-registrar-aula` e `secretaria` (header). Onde fazia sentido, entrou `border: 1px solid var(--border)`.
- `directory`: a cor de perfil migrou da borda esquerda para um ponto de 8px ao lado do nome.
- `.toast`: `border-left: 4px` → `border: 1px solid var(--border)` + ponto de 8px (`--toast-accent`), mantendo verde/vermelho/primário por tipo.
- `AuditCards`: emojis 🔴🟡🟢 removidos; `#DC2626`/`#059669` trocados por `var(--danger)`/`var(--success)`.

### P3 — dark mode e hardcodes
- `background: white` → `var(--white)` nas superfícies dos arquivos do escopo (cards, modais e tabelas de `GerenciarAlunos/Professores/Certificados`, `OverviewTab`, `financeiro`, `directory`), corrigindo fundo branco no tema escuro.
- `main.ts`: painel de erro com `#e53e3e`/`#fff5f5`/`#fed7d7` → `var(--danger)`/`var(--white)`.
- `login.ts`: cores de marca inline tokenizadas; `rgba(0,142,43,…)` → `rgba(var(--brand-green-rgb), …)`.
- `configuracoes`: `#f8fafc` → `var(--bg-app)`; `border-left: 3px` → `border: 1px solid var(--border)`.
- `financeiro`: `border-radius: 15px` → `var(--radius-lg)` nos dois cards de resumo.

### P4 — limpeza
- `login.ts`: comentário `<!-- Box da Logo -->` duplicado removido.
- `AuditCards.ts`: import `ICONS` e markup de ícone não usados removidos.

## Evidência

- `npm run type-check`: OK.
- `npm run build`: OK (2m54s; aviso de chunk > 500 kB é pré-existente).
- `npm run test`: 29 arquivos, 381 testes — 377 passam, 4 falham (mesmas falhas pré-existentes).
- Baseline com `git stash push` dos arquivos alterados, nos dois arquivos afetados: 5 falhas; depois das mudanças: 4 (a flakiness de `deve renderizar a tabela com os alunos fornecidos` passou). Nenhuma falha nova.
- Detector Impeccable: 18 hits → 4 (1 spinner falso positivo + 3 `overused-font` da Inter, aceitos).
- Correção do `ICONS.upload` (change set separado, rotulado como fix): `npm run type-check` OK; varredura de todos os `ICONS.*` usados contra o catálogo não acusa chave ausente; `npm run test` mantém 377/381 (as mesmas 4 falhas pré-existentes).

## Validação visual

- Públicas (login/cadastro/recuperar): 18 screenshots "antes" e 18 "depois" em `/tmp/opencode/polish/{before,after}/{light,dark}/{375,768,1440}-*.png`. Sem regressão visível; marca preservada.
- Autenticadas: sessão iniciada manualmente pelo usuário (perfil **SECRETARIA**) e salva em `/tmp/opencode/pw-state.json` por `/tmp/opencode/login_save_state.py`. Capturas em `/tmp/opencode/polish/after/{light,dark}/{375,768,1440}-*.png` via `capture_routes.py`, `capture_tabs.py`, `capture_dashboard.py` e `capture_valid.py`.
  - Rotas validadas: `/dashboard`, `/perfil`, `/usuarios`, `/documentos`, `/matriz`, `/secretaria` (Visão Geral, Solicitações, Notas/Estágio, Gerenciar Alunos, Gerenciar Professores, Certificados, Diário de Classe, Documentos), `/secretaria/estagio`, `/turmas`.
  - Sem regressão visual: cards sem faixas laterais, painel CPF e demais painéis com `1px var(--border)`, dots de perfil no lugar do side-tab, valores/ícones semânticos, superfícies corretas no dark mode.
  - Limitação: o perfil SECRETARIA é redirecionado ao dashboard em `/financeiro` (requer financeiro/admin), `/configuracoes` (requer `_canManageInstituicao`), `/auditoria` (admin) e `/professor/*` (professor). `AuditCards`, `financeiro`, `configuracoes`, `professor-alunos` e `professor-registrar-aula` ficaram validados apenas por código/testes.
- Nota de captura: o roteador é assíncrono; screenshots precisam aguardar o breadcrumb da rota (ou `.stat-card`) antes do disparo, senão a view anterior é fotografada. Elementos `position: fixed` (barra inferior mobile) aparecem no topo em capturas `full_page` do Playwright — artefato, não bug.

## Pendências

- `index.html`: loader com navy `#1e3a5f` e dourado `#d4a520` fora do mundo CSM (arquivo fora de `allowedPaths`).
- `configuracoes.ts`: lista de especificações ainda usa emoji ✅ como bullet.
- Superfícies com `background: white` fora do escopo (`DocumentosTab`, `tabela-alunos`, `tabela-professores`, `professor.ts`, `matriz.ts`, `GerenciarCursosTab`, `Cadastro*Tab`, `DiarioClasseTab`, `modal.ts`, `AuditBarChart`, `AuditTrendChart`, inputs de senha em `dashboard.ts`) — candidatas a tokenização numa próxima passada.
- `login.ts`: `#4b5563` inline em dois parágrafos pode virar `--text-muted-strong`.
- `professor-alunos.ts`: iniciais do avatar em branco sobre dourado (`--accent`) têm contraste baixo; usar `--primary-hover` como no shell.
- `financeiro.ts`: `border-radius: 12px` inline em dois blocos ainda não tokenizado.

## Achados pré-existentes encontrados na validação

- `GerenciarCertificadosTab.ts:40,50`: `${ICONS.upload}` não existia em `src/lib/icons.ts` (havia `download`, não `upload`), então os botões renderizavam **"undefined Enviar Logo"** / **"undefined Enviar Assinatura"**. Confirmado também em `HEAD` (`git show HEAD:...`), logo não vem do polish. **Corrigido neste change set**: adicionado `upload` ao catálogo (`src/lib/icons.ts`), no mesmo estilo Feather do `download`.
- Barra de abas da Secretaria: a aba ativa é rolada com `scrollIntoView({ behavior: 'smooth' })` em `secretaria.ts:122`; screenshots tirados antes do fim da animação mostram a aba ativa fora da viewport. É artefato de captura, não bug — aguardar a animação antes do shot.
- `DiarioClasseTab`: inputs `type="date"` exibem formato `mm/dd/yyyy` (locale do navegador), não `dd/mm/yyyy`.
- Tabela "Status Operacional dos Cursos" em 375 px fica dentro de `.table-responsive` (scroll horizontal) — comportamento esperado, sem quebra de layout.
