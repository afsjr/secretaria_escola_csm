---
schema_version: 1
id: BUG-20261209-R7P2
display_number: 7
title: "Policy de auto-edicao em perfis nao restringe colunas sensiveis"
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
    - "_reversa_sdd/permissions.md#via-rls-row-level-security"
  affected_code:
    - "supabase/rls_perfis_fix.sql:31-35"
  root_cause:
    state: confirmed
    hypothesis: "A policy Users update own data usa apenas WITH CHECK (auth.uid() = id), sem trava de colunas sensiveis."
    evidence:
      - ref: evidence/audit-finding.md
        observation: "Registrado na auditoria de seguranca de 2026-12-09 (Onda 1)."
  reproduction_tests: []
  regression_tests:
    - src/lib/authz.test.ts
---

## Expected Behavior

Usuario nao-admin pode editar apenas seus dados cadastrais proprios, sem alterar perfil, bloqueio_financeiro ou email.

## Observed Behavior

A policy Users update own data usa apenas WITH CHECK (auth.uid() = id), sem trava de colunas sensiveis.

## Agent Notes

- Onda planejada: Onda 1.
- Proposta de novo termo em `taxonomy.yaml` (features): `seguranca-e-autorizacao`.
- Registro mantido sem detalhes exploraveis por politica de seguranca (`visibility: restricted`).
