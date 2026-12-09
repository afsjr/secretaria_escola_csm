# Evidencia defensiva: BUG-20261209-S2K9

- Origem: inspecao estatica de codigo e politicas em 2026-12-09
- Arquivos analisados: .github/workflows/deploy.yml:32, src/vite-env.d.ts:6
- Comportamento esperado: Build do frontend nao deve receber nem tipar variaveis VITE_ com chave de servico.
- Desvio observado: deploy.yml exporta VITE_SUPABASE_SERVICE_ROLE_KEY e vite-env.d.ts ainda declara o campo.
- Onda planejada: Onda 1
