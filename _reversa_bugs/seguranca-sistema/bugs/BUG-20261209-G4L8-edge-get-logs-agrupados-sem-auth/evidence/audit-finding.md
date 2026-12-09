# Evidencia defensiva: BUG-20261209-G4L8

- Origem: inspecao estatica de codigo e politicas em 2026-12-09
- Arquivos analisados: supabase/functions/get-logs-agrupados/index.ts, src/hooks/useAuditStats.ts:32
- Comportamento esperado: Endpoint de auditoria deve validar JWT do usuario autenticado, exigir perfil admin ou master_admin e restringir CORS.
- Desvio observado: A funcao nao valida token nem perfil, usa client com chave de servico e CORS aberto, enquanto o hook envia a chave anonima.
- Onda planejada: Onda 1
