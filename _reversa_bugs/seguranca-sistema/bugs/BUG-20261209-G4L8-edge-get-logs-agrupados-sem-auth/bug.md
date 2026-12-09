---
schema_version: 1
id: BUG-20261209-G4L8
display_number: 8
title: "Edge Function get-logs-agrupados opera sem verificacao de JWT e perfil"
status: resolved
phase: delivered
resolution_kind: fixed
severity: critical
priority: P0
created: 2026-12-09
updated: 2026-12-09
express: false

origin:
  type: inspection
  external_ref: null

area: auditoria
module: audit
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
    - "_reversa_sdd/permissions.md#via-rls-row-level-security"
  affected_code:
    - "supabase/functions/get-logs-agrupados/index.ts"
    - "src/hooks/useAuditStats.ts:32"
  root_cause:
    state: confirmed
    hypothesis: "A funcao nao valida token nem perfil, usa client com chave de servico e CORS aberto, enquanto o hook envia a chave anonima."
    evidence:
      - ref: evidence/audit-finding.md
        observation: "Registrado na auditoria de seguranca de 2026-12-09 (Onda 1)."
  reproduction_tests: []
  regression_tests:
    - src/hooks/useAuditStats.test.ts
---

## Expected Behavior

Endpoint de auditoria deve validar JWT do usuario autenticado, exigir perfil admin ou master_admin e restringir CORS.

## Observed Behavior

A funcao nao valida token nem perfil, usa client com chave de servico e CORS aberto, enquanto o hook envia a chave anonima.

## Agent Notes

- Onda planejada: Onda 1.
- Proposta de novo termo em `taxonomy.yaml` (features): `seguranca-e-autorizacao`.
- Registro mantido sem detalhes exploraveis por politica de seguranca (`visibility: restricted`).
