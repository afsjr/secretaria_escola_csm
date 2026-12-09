---
schema_version: 1
id: BUG-20261209-B4M6
display_number: 15
title: "Policies de storage instituicao-assets nao contemplam perfil master_admin"
status: resolved
phase: delivered
resolution_kind: fixed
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
    - "_reversa_sdd/permissions.md#matriz-de-permissoes"
  affected_code:
    - "supabase/migrations/20260523230000_rls_instituicao_assets.sql:18-42"
  root_cause:
    state: confirmed
    hypothesis: "Policies de INSERT, UPDATE e DELETE no bucket filtram apenas perfil = 'admin'."
    evidence:
      - ref: evidence/audit-finding.md
        observation: "Registrado na auditoria de seguranca de 2026-12-09 (Onda 1)."
  reproduction_tests: []
  regression_tests:
    - src/lib/authz.test.ts
---

## Expected Behavior

Gestao de assets da instituicao deve permitir acesso ao perfil master_admin conforme matriz de permissoes.

## Observed Behavior

Policies de INSERT, UPDATE e DELETE no bucket filtram apenas perfil = 'admin'.

## Agent Notes

- Onda planejada: Onda 1.
- Proposta de novo termo em `taxonomy.yaml` (features): `seguranca-e-autorizacao`.
- Registro mantido sem detalhes exploraveis por politica de seguranca (`visibility: restricted`).
