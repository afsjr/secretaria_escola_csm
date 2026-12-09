# Evidencia defensiva: BUG-20261209-F9R4

- Origem: inspecao estatica de codigo e politicas em 2026-12-09
- Arquivos analisados: supabase/security_hardening_v4.sql:8-16, supabase/rls_perfis_fix.sql:22-24
- Comportamento esperado: Perfil financeiro deve ter acesso de escrita restrito ao dominio financeiro e consulta limitada nas demais tabelas.
- Desvio observado: A funcao auxiliar inclui financeiro e e aplicada em policies FOR ALL de tabelas pedagogicas e de perfis.
- Onda planejada: Onda 2
