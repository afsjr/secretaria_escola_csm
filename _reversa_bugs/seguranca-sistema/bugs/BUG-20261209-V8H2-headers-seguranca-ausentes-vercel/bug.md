---
schema_version: 1
id: BUG-20261209-V8H2
display_number: 14
title: "Headers de seguranca definidos apenas em public/_headers sem configuracao no vercel.json"
status: open
phase: triaging
severity: medium
priority: P2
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
    - "vercel.json"
    - "public/_headers"
  root_cause:
    state: confirmed
    hypothesis: "vercel.json nao possui bloco headers; public/_headers nao e processado pela Vercel."
    evidence:
      - ref: evidence/audit-finding.md
        observation: "Registrado na auditoria de seguranca de 2026-12-09 (Onda 1)."
  reproduction_tests: []
  regression_tests: []
---

## Expected Behavior

Headers HTTP de seguranca devem estar configurados no vercel.json para aplicacao em producao na Vercel.

## Observed Behavior

vercel.json nao possui bloco headers; public/_headers nao e processado pela Vercel.

## Agent Notes

- Onda planejada: Onda 1.
- Proposta de novo termo em `taxonomy.yaml` (features): `seguranca-e-autorizacao`.
- Registro mantido sem detalhes exploraveis por politica de seguranca (`visibility: restricted`).
