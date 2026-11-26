# Polish Impeccable — Dashboard + shell

Data: 2026-11-26
Escopo aprovado: `src/views/dashboard.ts`, `src/views/dashboard-home.ts`, `src/styles/main.css`, `src/lib/icons.ts`.
Origem: comando `polish` do skill Impeccable, modo Operate, análise estática (sem dev server).

## Justificativa de escrita

`allowLegacyEdits: true` e `allowedPaths` inclui `src/**` em `.reversa/reversa-config.json`.

## Mudanças

### P0 — quebras funcionais
- Logout no mobile: `.sidebar-user` deixou de ser escondido por completo; a bottom bar agora mantém o botão de sair (ícone, 44×44), alvo de toque adequado.
- Bottom bar mobile: nav com `overflow-x:auto`, `scroll-snap` por meio de itens `flex:0 0 auto` (min 52px) e label do bloco "Treinamento" oculta, em vez de 12 itens espremidos sem rolagem.
- Sidebar desktop: `position:sticky; height:100vh` + `nav` com `overflow-y:auto` (footer do usuário fixo), evitando corte de itens em telas baixas.

### P1 — estado e entrada
- Botão de treinamento (`role="button"`) ganhou ativação por Enter/Espaço.
- Toggle de tema: `aria-label`, `aria-pressed`, ícone sol/lua sincronizado (`ICONS.sun` adicionado).
- Skip link: `<main tabindex="-1">`.
- Erros do modal de senha: `alert()` substituído por `<p role="alert">` inline; sucesso mostra "Senha definida!" antes de recarregar.

### P2 — sistema e responsivo
- Removido `border-left: 4px` por card (ban da craft-floor); a cor semântica passou para `::after` de 3px via `--stat-accent`.
- Removido `backdrop-filter: blur(10px)` e borda branca translúcida do `.stat-card`; card sólido com `--shadow-md`.
- `border-radius: 20px` promovido a `--radius-xl`.
- Contraste: novo token `--text-muted-strong` (`#5F5F5F` claro, `#B4B4B4` escuro) no shell/dashboard; iniciais em avatar dourado passam de branco para `--primary-hover` (~6:1).
- Gráfico de barras com `role="img"` e `aria-label` com os valores; labels escapados.

### P3 — visual e copy
- `**obrigatório**` literal trocado por `<strong>`.
- Emoji 👋 removido do `h1`; título com `clamp(1.55rem, 4vw, 2.2rem)`.
- Métricas placeholder `—` deixaram de ser renderizadas; financeiro ganhou nota "Indicadores financeiros detalhados estarão disponíveis em breve."

### P4 — limpeza
- Imports mortos removidos (`getAllProfiles`, `DocumentsService`, `isMasterAdmin`).
- `console.log` com id/perfil/perfil-role removidos.

## Evidência de testes

- `npm run type-check`: OK (sem saída de erro).
- `npm run test` depois: 29 arquivos, 381 testes, 377 passam, 4 falham.
- Falhas: `src/views/secretaria.test.ts` (1) e `src/components/Tabs/GerenciarAlunosTab.test.ts` (3).
- Baseline: com `git stash push` dos 4 arquivos alterados, os mesmos 4 testes falham — comprovadamente pré-existentes e fora do escopo.
  - `btn.scrollIntoView is not a function` em `src/views/secretaria.ts:122` (jsdom).

## Pendências

- Validação visual (375/768/1440, claro/escuro, teclado) não executada, por decisão de análise estática.
- Cards de outros componentes (`OverviewTab`, `GerenciarAlunosTab`, `GerenciarProfessoresTab`) ainda usam `border-bottom` colorido inline; fora do escopo desta passada.
