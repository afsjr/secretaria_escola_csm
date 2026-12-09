# Evidencia defensiva: BUG-20261209-H3A5

- Origem: inspecao estatica de codigo e politicas em 2026-12-09
- Arquivos analisados: supabase/functions/admin-create-user/index.ts:85-124, supabase/functions/admin-reset-password/index.ts:85-117
- Comportamento esperado: Operacoes de criacao e reset de senha devem respeitar hierarquia de papeis (incluindo master_admin) e evitar senha fixa.
- Desvio observado: Perfis intermediarios podem criar ou resetar perfis superiores, master_admin falta em admin-create-user e o reset usa senha fixa.
- Onda planejada: Onda 1 (hierarquia) / Onda 3 (senha fixa)
