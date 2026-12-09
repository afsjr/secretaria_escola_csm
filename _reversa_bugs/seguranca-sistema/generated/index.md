# Registro de Bugs: seguranca-sistema

> Gerado em 2026-12-09. Todos os itens possuem `visibility: restricted` (resumo defensivo, sem detalhes exploraveis).

| # | ID | Titulo | Severidade | Prioridade | Status | Onda |
|---|---|---|---|---|---|---|
| 7 | `BUG-20261209-R7P2` | Policy de auto-edicao em perfis nao restringe colunas sensiveis | critical | P0 | active/delivering | Onda 1 |
| 8 | `BUG-20261209-G4L8` | Edge Function get-logs-agrupados opera sem verificacao de JWT e perfil | critical | P0 | active/delivering | Onda 1 |
| 9 | `BUG-20261209-H3A5` | Edge Functions administrativas sem trava de hierarquia e com senha fixa | critical | P0 | active/patching | Onda 1 (hierarquia) / Onda 3 (senha fixa) |
| 10 | `BUG-20261209-F9R4` | Funcao RLS check_user_is_admin_or_secretaria inclui perfil financeiro em politicas de escrita | high | P1 | open | Onda 2 |
| 11 | `BUG-20261209-C6V7` | Validacao de CORS nas Edge Functions aceita qualquer origem contendo vercel.app | high | P1 | active/delivering | Onda 1 |
| 12 | `BUG-20261209-S2K9` | Workflow de deploy exporta VITE_SUPABASE_SERVICE_ROLE_KEY no ambiente de build | high | P1 | active/patching | Onda 1 |
| 13 | `BUG-20261209-X5H3` | Interpolacao de campos de usuario em templates HTML sem escapeHTML | medium | P2 | active/delivering | Onda 1 |
| 14 | `BUG-20261209-V8H2` | Headers de seguranca definidos apenas em public/_headers sem configuracao no vercel.json | medium | P2 | open | Onda 1 |
| 15 | `BUG-20261209-B4M6` | Policies de storage instituicao-assets nao contemplam perfil master_admin | medium | P2 | active/delivering | Onda 1 |
