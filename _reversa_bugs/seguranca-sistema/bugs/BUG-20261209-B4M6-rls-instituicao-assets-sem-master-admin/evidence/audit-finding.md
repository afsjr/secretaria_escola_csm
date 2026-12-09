# Evidencia defensiva: BUG-20261209-B4M6

- Origem: inspecao estatica de codigo e politicas em 2026-12-09
- Arquivos analisados: supabase/migrations/20260523230000_rls_instituicao_assets.sql:18-42
- Comportamento esperado: Gestao de assets da instituicao deve permitir acesso ao perfil master_admin conforme matriz de permissoes.
- Desvio observado: Policies de INSERT, UPDATE e DELETE no bucket filtram apenas perfil = 'admin'.
- Onda planejada: Onda 1
