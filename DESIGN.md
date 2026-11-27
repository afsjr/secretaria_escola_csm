---
name: Secretaria CSM
description: Sistema visual institucional, contido e preciso para a gestão escolar do Colégio Santa Mônica (CSM).
colors:
  carmesim-csm: "#C41E3A"
  carmesim-hover: "#9B1B30"
  ouro-escolar: "#FFD700"
  ouro-hover: "#E6C200"
  vermelho-marca: "#d11218"
  verde-capacitacao: "#008e2b"
  papel-cinza: "#F5F5F5"
  superficie-branca: "#FFFFFF"
  cinza-apoio: "#E8E8E8"
  borda-neutra: "#D4D4D4"
  texto-principal: "#4A4A4A"
  texto-secundario: "#666666"
  texto-secundario-forte: "#5F5F5F"
  perigo: "#DC2626"
  sucesso: "#16A34A"
  info: "#2563EB"
  alerta-fundo: "#FEF3C7"
  alerta-texto: "#92400E"
  sucesso-fundo: "#DCFCE7"
  sucesso-texto: "#166534"
  ardosia-noturna: "#13131F"
  superficie-noturna: "#1E1E2E"
  cinza-apoio-noturno: "#2D2D3D"
  borda-noturna: "#333333"
  carmesim-noturno: "#D43B52"
  carmesim-noturno-hover: "#B32E43"
  ouro-noturno: "#E6C200"
  texto-noturno: "#E0E0E0"
  texto-secundario-noturno: "#999999"
  texto-secundario-forte-noturno: "#B4B4B4"
  perigo-noturno: "#EF4444"
  sucesso-noturno: "#22C55E"
  info-noturno: "#60A5FA"
typography:
  display:
    fontFamily: "Inter, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif"
    fontSize: "clamp(1.55rem, 4vw, 2.2rem)"
    fontWeight: 800
    lineHeight: 1.15
    letterSpacing: "-0.02em"
  headline:
    fontFamily: "Inter, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif"
    fontSize: "1.85rem"
    fontWeight: 800
    lineHeight: 1.2
    letterSpacing: "-0.015em"
  title:
    fontFamily: "Inter, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif"
    fontSize: "1.4rem"
    fontWeight: 700
    lineHeight: 1.3
    letterSpacing: "-0.015em"
  body:
    fontFamily: "Inter, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.5
    letterSpacing: "normal"
  label:
    fontFamily: "Inter, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif"
    fontSize: "0.8rem"
    fontWeight: 600
    lineHeight: 1.2
    letterSpacing: "0.05em"
rounded:
  sm: "4px"
  md: "8px"
  lg: "12px"
  xl: "20px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "16px"
  lg: "24px"
  xl: "32px"
components:
  button-primary:
    backgroundColor: "{colors.carmesim-csm}"
    textColor: "{colors.superficie-branca}"
    rounded: "{rounded.md}"
    padding: "10.4px 20px"
  button-primary-hover:
    backgroundColor: "{colors.carmesim-hover}"
    textColor: "{colors.superficie-branca}"
  button-accent:
    backgroundColor: "{colors.ouro-escolar}"
    textColor: "{colors.texto-principal}"
    rounded: "{rounded.md}"
    padding: "10.4px 20px"
  button-accent-hover:
    backgroundColor: "{colors.ouro-hover}"
    textColor: "{colors.texto-principal}"
  card-stat:
    backgroundColor: "{colors.superficie-branca}"
    textColor: "{colors.texto-principal}"
    rounded: "{rounded.xl}"
    padding: "28px"
  input-default:
    backgroundColor: "{colors.superficie-branca}"
    textColor: "{colors.texto-principal}"
    rounded: "{rounded.md}"
    padding: "12px 16px"
  badge-status:
    backgroundColor: "{colors.sucesso-fundo}"
    textColor: "{colors.sucesso-texto}"
    rounded: "{rounded.sm}"
    padding: "5.6px 12px"
  tab-active:
    backgroundColor: "{colors.superficie-branca}"
    textColor: "{colors.carmesim-csm}"
    rounded: "{rounded.md}"
    padding: "12.8px 24px"
  toast-default:
    backgroundColor: "{colors.superficie-branca}"
    textColor: "{colors.texto-principal}"
    rounded: "{rounded.md}"
    padding: "16px 24px"
---

# Design System: Secretaria CSM

## Overview

**Creative North Star: "A Secretaria de Precisão"**

O sistema visual da Secretaria CSM traduz a autoridade escolar clássica do Colégio Santa Mônica em uma interface operacional limpa, estruturada e livre de ruído. Em vez de disputar atenção com efeitos decorativos, a tela prioriza leitura instantânea de tabelas, indicadores, matrículas e documentos sob ritmo constante de secretaria e sala de aula.

A personalidade visual equilibra firmeza institucional com contenção: superfícies neutras calmas carregam o trabalho diário enquanto o Carmesim CSM e o Ouro Escolar aparecem com disciplina na navegação principal, em ações primárias e nos sinais de marca. O mesmo rigor se estende ao modo escuro, onde todas as superfícies migradas para tokens preservam contraste e hierarquia sem blocos brancos intrusivos.

O sistema rejeita explicitamente o visual genérico de "AI SaaS": nada de faixas laterais ou superiores coloridas grudadas em cards, nada de glassmorphism com desfoque atrás de superfícies operacionais, nada de brilhos neon ou emojis decorativos como marcadores de severidade.

**Key Characteristics:**
- Autoridade institucional ancorada no Carmesim CSM e no Ouro Escolar, aplicados com parcimônia.
- Superfícies neutras sólidas delimitadas por borda fina (`1px`) e elevação sutil que responde à interação.
- Números tabulares (`tabular-nums`) e hierarquia tipográfica direta para leitura rápida de notas, KPIs e cadastros.
- Componentes firmes e previsíveis, funcionais tanto em monitores de secretaria quanto na barra inferior móvel.
- Conformidade WCAG 2.2 AA em contraste, navegação por teclado e estados de foco visíveis nos temas claro e escuro.

## Colors

Uma paleta neutra de alto contraste e temperatura equilibrada sustenta o trabalho contínuo, pontuada pela assinatura institucional em carmesim, ouro escolar e verde de capacitação.

### Primary
- **Carmesim CSM** (`colors.carmesim-csm`): cor institucional dominante. Ancora a barra lateral desktop, a barra inferior mobile, botões de ação primária, abas ativas, cabeçalhos de tabelas de indicadores e o anel de foco global (`:focus-visible`). No modo escuro, sobe em luminosidade para **Carmesim Noturno** (`colors.carmesim-noturno`) para preservar leitura sobre superfícies escuras.
- **Carmesim Profundo** (`colors.carmesim-hover`): estado de hover das ações primárias, extremo mais escuro do gradiente institucional e cor de texto das iniciais sobre avatares dourados (assegurando contraste ~6:1 sobre o Ouro Escolar).
- **Vermelho Marca** (`colors.vermelho-marca`): reservado exclusivamente à assinatura tipográfica e fallback de logotipo da tela de autenticação, mantendo fidelidade ao material gráfico institucional mesmo quando o tema escuro está ativo.

### Secondary
- **Ouro Escolar** (`colors.ouro-escolar`): acento institucional de apoio. Aparece em avatares circulares (sempre com texto escuro em Carmesim Profundo), botões de destaque secundário, anel de foco dentro da barra lateral carmesim e indicadores de notificação. No modo escuro, suaviza para **Ouro Noturno** (`colors.ouro-noturno`).
- **Ouro Profundo** (`colors.ouro-hover`): estado hover do botão de acento e do botão de treinamento.
- **Verde Capacitação** (`colors.verde-capacitacao`): dedicado à sinalização e ao botão translúcido do material de treinamento na tela de autenticação, distinguindo capacitação das ações de login.

### Tertiary
- **Sucesso** (`colors.sucesso` / `colors.sucesso-noturno`): confirmação operacional, adimplência financeira, aprovação acadêmica e ponto semântico de toasts de sucesso. Acompanhado pelos pares de badge **Fundo Sucesso** (`colors.sucesso-fundo`) e **Texto Sucesso** (`colors.sucesso-texto`).
- **Perigo** (`colors.perigo` / `colors.perigo-noturno`): bloqueios financeiros, reprovação, severidade alta em auditoria, estados inválidos de formulário e badge de notificações não lidas.
- **Informação** (`colors.info` / `colors.info-noturno`): indicadores informativos de visão geral e ponto semântico de toasts informativos.
- **Alerta** (`colors.alerta-fundo` e `colors.alerta-texto`): avisos de matrícula tardia, pendências de atenção e ponto semântico de toasts de aviso.

### Neutral
- **Papel Cinza** (`colors.papel-cinza`): fundo geral da área de trabalho no modo claro (`--bg-app`), criando separação imediata para os cards brancos.
- **Superfície Branca** (`colors.superficie-branca`): fundo padrão de cards, tabelas, formulários, modais, toasts e dropdowns (`--white` / `--bg-card`).
- **Cinza de Apoio** (`colors.cinza-apoio`): cabeçalhos de tabela, fundos suaves de ícones, hover de itens neutros e divisores internos (`--secondary`).
- **Borda Neutra** (`colors.borda-neutra`): contorno estrutural de `1px` em cards, cabeçalhos, toasts, dropdowns e divisores de topo (`--border`).
- **Texto Principal** (`colors.texto-principal`): títulos, valores numéricos e corpo de leitura principal.
- **Texto Secundário** (`colors.texto-secundario`): legendas, descrições auxiliares e metadados (calibrado em 5,74:1 no branco e 5,22:1 sobre Papel Cinza).
- **Texto Secundário Forte** (`colors.texto-secundario-forte`): rótulos em caixa alta de KPIs, breadcrumbs e metadados densos que exigem leitura ainda mais firme.
- **Superfícies do Modo Escuro** (`colors.ardosia-noturna`, `colors.superficie-noturna`, `colors.cinza-apoio-noturno`, `colors.borda-noturna`, `colors.texto-noturno`, `colors.texto-secundario-noturno`, `colors.texto-secundario-forte-noturno`): espelham exatamente a mesma hierarquia tonal do tema claro sem inverter o significado das cores semânticas.

### Named Rules
**The Tokenized Surface Rule.** Toda superfície de card, modal, tabela ou painel usa `var(--white)` ou `var(--bg-card)` — nunca `white` ou `#FFFFFF` literais — para que o modo escuro opere sem regressão.

**The No-Gold-On-White Text Rule.** Ouro Escolar (`#FFD700`) nunca é usado como cor de texto sobre fundo claro, nem recebe texto branco sobre si. Em texto sobre claro, use Carmesim CSM; sobre fundo dourado (avatares e botões de acento), use texto escuro (`--primary-hover` ou `--text-main`).

**The Semantic Dot Over Strip Rule.** A cor semântica de um card, painel ou toast vive no ícone, no valor numérico ou em um ponto indicador de `8px`, nunca em faixas de borda colorida (`border-left`, `border-top` ou `border-bottom` espessos).

## Typography

**Display Font:** Inter (com fallback `-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif`)
**Body Font:** Inter (mesma família em todo o produto para unidade operacional)

**Character:** Sans-serif geométrica-neogrotesca de leitura imediata em telas densas. A hierarquia não depende de troca de fontes, mas de saltos claros de peso (`800` / `700` / `600` / `400`), rastreamento levemente negativo nos títulos (`-0.015em` a `-0.025em`) e algarismos tabulares nos indicadores.

### Hierarchy
- **Display** (ExtraBold `800`, `clamp(1.55rem, 4vw, 2.2rem)`, entrelinha `1.15`–`1.2`, tracking `-0.02em`): saudação principal do dashboard e título de marca na tela de login (`2.25rem`, entrelinha `1.1`).
- **Headline** (ExtraBold `800`, `1.85rem`–`2rem`, entrelinha `1.2`, tracking `-0.015em`): títulos `h1` de cabeçalhos de módulo (Painel da Secretaria, Gestão de Turmas, Minhas Turmas).
- **Title** (Bold `700`, `1.15rem`–`1.4rem`, entrelinha `1.3`–`1.35`): subtítulos de seção (`h2` em `1.4rem`, `h3` em `1.15rem`), cabeçalhos de cards e modais (`h4` em `1rem`, SemiBold `600`).
- **Body** (Regular `400` / Medium `500`, `0.88rem`–`1rem`, entrelinha `1.5`): parágrafos, células de tabela, descrições e entradas de formulário. Em telas móveis, inputs sobem para `16px` (`1rem`) para evitar zoom automático no iOS.
- **Label** (SemiBold `600` / Bold `700`, `0.7rem`–`0.85rem`, tracking `+0.03em` a `+0.05em`, caixa alta em KPIs, badges, cabeçalhos de tabela e rótulos de autenticação): rótulos de estatística (`0.8rem`), badges 360° (`0.7rem`), papel do usuário na sidebar (`0.75rem`) e breadcrumbs (`0.85rem`, caixa mista).

### Named Rules
**The Tabular Metrics Rule.** Todo valor numérico comparável — KPIs de cards (`.stat-value` em `2.25rem`, peso `800`), médias, notas e colunas numéricas de tabelas — usa `font-variant-numeric: tabular-nums` para manter alinhamento vertical perfeito.

**The AA-Minimum Text Rule.** Nenhum texto legível cai abaixo de WCAG AA (4,5:1): metadados usam `--text-muted` e rótulos densos ou breadcrumbs usam `--text-muted-strong`.

## Layout

O sistema opera sobre dois modelos espaciais principais e um conjunto dedicado de impressão:

- **Shell Administrativo (Desktop ≥ 769px):** grid de duas colunas com barra lateral fixa (`position: sticky; height: 100vh`) de `240px` expandida ou `64px` recolhida, e área principal fluida (`1fr`) com respiro generoso (`2.5rem 3rem` / `40px 48px`) sobre Papel Cinza. A navegação interna da barra lateral rola verticalmente de forma independente, preservando a marca no topo e o bloco do usuário/logout sempre visível na base.
- **Shell Administrativo (Mobile ≤ 768px):** coluna única (`1fr`) com padding compacto (`16px`) e margem inferior de `80px` para acomodar a barra fixa inferior de `60px`. A barra inferior carrega a navegação com rolagem horizontal fluida (itens `flex: 0 0 auto`, largura mínima `52px`) e mantém o controle de logout (`44px × 44px`) fixo à direita.
- **Faixa Intermediária (769px–1024px):** mantém a barra lateral de `240px` com padding interno reduzido (`16px`) e itens de navegação mais compactos (`0.85rem`).
- **Autenticação Split-Screen:** container centralizado de tela cheia com card dividido em duas colunas (`max-width: 1000px`, altura mínima `580px`) na proporção `41.67%` (painel institucional sempre claro) e `58.33%` (formulário). Abaixo de `768px`, o painel institucional lateral é ocultado e substituído por cabeçalho móvel compacto acima do formulário (`max-width: 450px`).
- **Ritmo de Espaçamento:** escala em múltiplos de `4px` (`4px`, `8px`, `16px`, `24px`, `32px`), com espaçamento vertical consistente entre cabeçalho de view (`32px`), barra de abas (`40px`), grupos de formulário (`24px`) e grids de KPIs (`repeat(auto-fit, minmax(180px, 1fr))`, gap `16px`).
- **Impressão (`@media print`):** folha A4 com margem de `2cm`, cores institucionais preservadas (`print-color-adjust: exact`), inputs sem borda e rodapé fixo de documento.

## Elevation & Depth

O sistema adota uma filosofia **híbrida contida**: superfícies operacionais apoiam-se em contraste tonal (`Papel Cinza` → `Superfície Branca`) combinado com borda estrutural de `1px` no repouso, enquanto sombras discretas comunicam elevação funcional (cards interativos, dropdowns, toasts e resposta de hover). Efeitos de desfoque (`backdrop-filter: blur`) não fazem parte das superfícies de trabalho.

### Shadow Vocabulary
- **Elevação Sutil** (`--shadow-sm`: `0 1px 3px 0 rgb(0 0 0 / 0.08)` claro; `rgb(0 0 0 / 0.4)` escuro): cards comuns, containers de tabela, abas ativas e painéis de formulário em repouso.
- **Elevação Estrutural** (`--shadow-md`: `0 4px 8px -2px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.06)` claro; opacidades `0.5`/`0.3` escuro): cards de estatística (`.stat-card`) e resposta de elevação em hover de botões e cards de perfil.
- **Elevação Flutuante** (`--shadow-lg`: `0 12px 20px -4px rgb(0 0 0 / 0.12), 0 4px 8px -6px rgb(0 0 0 / 0.08)` claro; opacidades `0.6`/`0.4` escuro): overlays flutuantes como toasts, dropdown de notificações e hover elevado de cards KPI.
- **Sombra de Acolhimento Auth** (`0 25px 50px -12px rgba(0, 0, 0, 0.25)`): exclusiva do card split-screen de autenticação sobre o gradiente de entrada.

### Named Rules
**The Solid Surface Rule.** Cards e painéis operacionais são sólidos, com borda `1px solid var(--border)` e sombra da escala oficial — nunca translúcidos com `backdrop-filter: blur`.

**The Restrained Lift Rule.** Transições de elevação ocorrem em `0.2s`–`0.25s` com `cubic-bezier(0.4, 0, 0.2, 1)` e deslocamento vertical sutil (`-1px` a `-3px`) apenas em elementos realmente clicáveis ou interativos.

## Shapes

A linguagem formal usa cantos progressivamente arredondados conforme o porte do elemento, sem arestas vivas nem pílulas exageradas em blocos densos:

- **Micro-elementos (`4px` / `rounded.sm`):** itens de menu da sidebar, skeletons, botões de ação interna em notificações e alertas inline.
- **Controles e badges (`6px`–`8px` / `rounded.md`):** botões padrão, inputs de formulário, abas internas, badges 360° (`6px`), toasts e caixas de ícone (`.icon-box`).
- **Containers e painéis (`12px` / `rounded.lg`):** cards de conteúdo, containers de tabela, cartões de perfil, dropdown de notificações e wrappers de abas.
- **Destaques de resumo (`20px` / `rounded.xl`):** cards de KPI (`.stat-card`), oferecendo presença suave sem perder alinhamento em grade.
- **Superfície de entrada (`32px` desktop / `24px` mobile):** card split-screen de login.
- **Formas circulares (`50%`):** avatares de usuário, pontos indicadores de status/toast (`8px`), botões de seta de scroll das abas (`34px`) e botão de logout compacto no modo recolhido/mobile.

## Components

### Buttons
Firmeza tátil com foco nítido e elevação contida no hover.
- **Shape:** cantos suavemente arredondados (`8px` / `rounded.md`); botões de autenticação usam `12px` (`0.75rem`).
- **Primary:** fundo Carmesim CSM (`colors.carmesim-csm`), texto branco, peso `600`, `0.9rem`, padding `0.65rem 1.25rem`, ícones SVG alinhados em `1.1em` com gap `0.5rem`. Variante compacta (`.btn-sm`) em `0.75rem`, padding `0.4rem 0.8rem`.
- **Hover / Focus:** escurece para Carmesim Profundo (`colors.carmesim-hover`), eleva `1px` com `--shadow-md`; foco por teclado exibe contorno `2px solid var(--primary)` com `2px` de afastamento.
- **Accent & Training:** variante de acento em Ouro Escolar (`colors.ouro-escolar`) com texto escuro (`colors.texto-principal`, ou `#1a1a2e` no modo escuro) e borda `2px`. Na autenticação, o botão de treinamento usa fundo verde translúcido (`rgba(var(--brand-green-rgb), 0.1)`), texto e borda em Verde Capacitação (`colors.verde-capacitacao`).

### Chips
Badges 360° de leitura imediata para status acadêmico, financeiro e documental.
- **Style:** cantos de `6px`, padding `0.35rem 0.75rem`, tipografia em `0.7rem`, peso `700`, caixa alta com tracking `0.03em` e gap `4px`. Cores semânticas em pares de alto contraste (`--success-bg`/`--success-text`, `--warning-bg`/`--warning-text`).
- **State:** no hover, elevação de `1px` com ajuste sutil de brilho (`brightness(0.95)` no claro, `brightness(1.2)` no escuro).

### Cards / Containers
Unidades de dados sólidas e silenciosas que colocam o conteúdo em primeiro plano.
- **Corner Style:** `20px` (`rounded.xl`) em cards KPI (`.stat-card`) e `12px` (`rounded.lg`) em containers de tabela, cartões de perfil (`.profile-card`) e painéis administrativos.
- **Background:** sempre `var(--white)` (ou `var(--bg-card)`), garantindo adaptação automática ao modo escuro.
- **Shadow Strategy:** `--shadow-md` em repouso nos KPIs (subindo para `--shadow-lg` com `translateY(-3px)` no hover) e `--shadow-sm` nos containers comuns.
- **Border:** contorno uniforme `1px solid var(--border)` — sem faixas laterais ou inferiores coloridas. A cor semântica fica no ícone (`.stat-card-icon` via `--stat-accent`), no valor numérico ou em um ponto de `8px` ao lado do nome (como no diretório de usuários).
- **Internal Padding:** `1.75rem` (`28px`) em KPIs e `1.5rem`–`2rem` (`24px`–`32px`) em painéis e tabelas.

### Inputs / Fields
Campos claros com validação imediata e prevenção de erro em formulários longos.
- **Style:** fundo `var(--white)` (`#2a2a3e` no modo escuro), borda `1px`, raio `8px`, padding `0.75rem 1rem`, fonte `1rem` (`16px` garantido no mobile). Rótulos acima em `0.9rem` peso `500` com margem inferior `8px`. Na autenticação, inputs com ícone à esquerda (e toggle de senha à direita) usam borda `2px`, raio `12px` e fundo `var(--bg-app)` que clareia para `var(--white)` no foco.
- **Focus:** borda muda para Carmesim CSM com anel suave de `3px`–`4px`.
- **Error / Valid:** `aria-invalid="true"` aplica borda e anel translúcido em Perigo (`colors.perigo`), acompanhado de `.input-feedback.error` (`0.8rem`) logo abaixo; `aria-invalid="false"` sinaliza em Sucesso (`colors.sucesso`).

### Navigation
Estrutura de navegação constante em dois níveis (shell global + abas internas por módulo).
- **Desktop Sidebar:** faixa vertical fixa em Carmesim CSM (`240px` expandida / `64px` recolhida com tooltips no hover), logo institucional no topo (`44px × 44px`), itens com ícone + rótulo (`gap: 12px`, padding `0.75rem 1rem`, ativo em `rgba(255,255,255,0.15)` peso `600`, foco em `2px solid var(--accent)`) e bloco de perfil + botão de sair fixado na base.
- **Top Header:** barra horizontal com breadcrumbs (`0.85rem`, `--text-muted-strong` e item atual em `--text-main` peso `600`), botões de ícone (`36px × 36px`) para tema claro/escuro e notificações (com contador em Perigo) e pílula de perfil com avatar dourado (`28px`).
- **Mobile Treatment:** sidebar converte-se em barra fixa inferior (`60px`) com scroll horizontal nos itens (`52px` mínimo, ícone acima do rótulo em `0.65rem`) e botão circular de logout (`44px × 44px`) permanentemente acessível.

### Toast com Ponto Semântico
Notificações transitórias no canto inferior direito (`32px` de afastamento), com fundo `var(--white)`, borda `1px solid var(--border)`, raio `8px`, sombra `--shadow-lg` e ponto circular de `8px` (`--toast-accent`) indicando o tipo: Sucesso (`--success`), Erro (`--danger`), Informação (`--info`), Aviso (`--warning-text`) ou Carregamento (sem ponto, com indicador de progresso).

### Abas Modulares com Scroll e Setas
Faixa horizontal dentro de trilho translúcido (`padding: 0.5rem`, raio `12px`) com abas `white-space: nowrap` (`.tab-btn.active` em `var(--white)` com texto Carmesim CSM e `--shadow-sm`). Quando há overflow horizontal, gradientes sutis nas extremidades e botões circulares de seta (`34px`) aparecem dinamicamente para navegação controlada.

### Tela de Login Split-Screen
Superfície de entrada dedicada sobre `--gradient-auth`, dividindo o card (`1000px`) entre o painel institucional claro (logo `public/logo.png`, título em Vermelho Marca, halos sutis desfocados em carmesim e verde, caixa de acesso ao treinamento) e o painel de credenciais com botão principal em caixa alta (`btn-submit-premium`).

## Do's and Don'ts

### Do:
- **Do** usar exclusivamente tokens CSS (`var(--white)`, `var(--bg-app)`, `var(--text-main)`, `var(--text-muted)`, `var(--border)`) em superfícies e textos para manter paridade imediata entre modo claro e modo escuro.
- **Do** aplicar `font-variant-numeric: tabular-nums` em todo KPI, nota, média e coluna numérica.
- **Do** manter o foco por teclado visível (`:focus-visible` em Carmesim CSM no conteúdo e Ouro Escolar na sidebar carmesim) e alvos de toque de pelo menos `44px × 44px` nos controles críticos mobile.
- **Do** diferenciar severidade, status e categorias de cards por meio da cor do ícone, do valor numérico, de badges 360° ou de um ponto indicador de `8px`.
- **Do** preservar a identidade visual do Colégio Santa Mônica (Carmesim CSM, Ouro Escolar, `public/logo.png` e acesso ao material de treinamento) em refinamentos.

### Don't:
- **Don't** adicionar faixas coloridas grossas (`border-left`, `border-top` ou `border-bottom` de `3px`–`5px`) em cards, painéis administrativos ou toasts.
- **Don't** usar `background: white` ou hexadecimais de superfície claros hardcoded em componentes HTML/TS, pois quebram o modo escuro.
- **Don't** aplicar `backdrop-filter: blur` em cards operacionais ou usar emojis (🔴🟡🟢✅) como marcadores de severidade ou listas técnicas onde existem ícones SVG em `src/lib/icons.ts`.
- **Don't** colocar texto em Ouro Escolar (`#FFD700`) sobre fundo claro ou texto branco sobre fundo dourado.
- **Don't** ocultar o controle de logout ou espremer itens de navegação sem rolagem na barra móvel (≤ 768px).
