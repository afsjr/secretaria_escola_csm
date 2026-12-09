---
schema_version: 1
id: BUG-20261209-C6V7
display_number: 11
title: "Validacao de CORS nas Edge Functions aceita qualquer origem contendo vercel.app"
status: resolved
phase: delivered
resolution_kind: fixed
severity: high
priority: P1
created: 2026-12-09
updated: 2026-12-09
express: false

origin:
  type: inspection
  external_ref: null

area: administrativo
module: admin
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
    - "supabase/functions/admin-create-user/index.ts:18"
    - "supabase/functions/admin-reset-password/index.ts:17"
  root_cause:
    state: confirmed
    hypothesis: "Uso de requestOrigin.includes('vercel.app') permite origens fora da allowlist."
    evidence:
      - ref: evidence/audit-finding.md
        observation: "Registrado na auditoria de seguranca de 2026-12-09 (Onda 1)."
  reproduction_tests: []
  regression_tests: []
---

## Expected Behavior

CORS deve aceitar apenas origens exatas listadas na allowlist oficial.

## Observed Behavior

Uso de requestOrigin.includes('vercel.app') permite origens fora da allowlist.

## Agent Notes

- Onda planejada: Onda 1.
- Proposta de novo termo em `taxonomy.yaml` (features): `seguranca-e-autorizacao`.
- Registro mantido sem detalhes exploraveis por politica de seguranca (`visibility: restricted`).
