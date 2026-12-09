# Evidencia defensiva: BUG-20261209-R7P2

- Origem: inspecao estatica de codigo e politicas em 2026-12-09
- Arquivos analisados: supabase/rls_perfis_fix.sql:31-35
- Comportamento esperado: Usuario nao-admin pode editar apenas seus dados cadastrais proprios, sem alterar perfil, bloqueio_financeiro ou email.
- Desvio observado: A policy Users update own data usa apenas WITH CHECK (auth.uid() = id), sem trava de colunas sensiveis.
- Onda planejada: Onda 1
