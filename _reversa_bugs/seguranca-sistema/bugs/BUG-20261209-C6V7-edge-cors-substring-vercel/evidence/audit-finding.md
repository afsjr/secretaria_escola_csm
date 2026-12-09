# Evidencia defensiva: BUG-20261209-C6V7

- Origem: inspecao estatica de codigo e politicas em 2026-12-09
- Arquivos analisados: supabase/functions/admin-create-user/index.ts:18, supabase/functions/admin-reset-password/index.ts:17
- Comportamento esperado: CORS deve aceitar apenas origens exatas listadas na allowlist oficial.
- Desvio observado: Uso de requestOrigin.includes('vercel.app') permite origens fora da allowlist.
- Onda planejada: Onda 1
