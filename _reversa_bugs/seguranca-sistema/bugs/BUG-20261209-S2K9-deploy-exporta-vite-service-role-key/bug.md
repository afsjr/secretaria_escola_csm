---
schema_version: 1
id: BUG-20261209-S2K9
display_number: 12
title: "Workflow de deploy exporta VITE_SUPABASE_SERVICE_ROLE_KEY no ambiente de build"
status: active
phase: patching
severity: high
priority: P1
created: 2026-12-09
updated: 2026-12-09
express: false

origin:
  type: inspection
  external_ref: null

area: autenticacao
module: auth
feature: unclassified
labels:
  - security
  - audit-2026-12-09

visibility: restricted
security_suspected: true

closure:
  policy: local-software

reproduction:
  classification: deterministic
  rate: "1/1"
  suspected_triggers: []

blocking: []
relationships: []

traceability:
  specs:
    - "_reversa_sdd/architecture.md#seguranca"
  affected_code:
    - ".github/workflows/deploy.yml:32"
    - "src/vite-env.d.ts:6"
  root_cause:
    state: confirmed
    hypothesis: "deploy.yml exporta VITE_SUPABASE_SERVICE_ROLE_KEY e vite-env.d.ts ainda declara o campo."
    evidence:
      - ref: evidence/audit-finding.md
        observation: "Registrado na auditoria de seguranca de 2026-12-09 (Onda 1)."
  reproduction_tests: []
  regression_tests: []
---

## Expected Behavior

Build do frontend nao deve receber nem tipar variaveis VITE_ com chave de servico.

## Observed Behavior

deploy.yml exporta VITE_SUPABASE_SERVICE_ROLE_KEY e vite-env.d.ts ainda declara o campo.

## Agent Notes

- Onda planejada: Onda 1.
- Proposta de novo termo em `taxonomy.yaml` (features): `seguranca-e-autorizacao`.
- Registro mantido sem detalhes exploraveis por politica de seguranca (`visibility: restricted`).
