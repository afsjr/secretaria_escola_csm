---
schema_version: 1
id: BUG-20261209-F9R4
display_number: 10
title: "Funcao RLS check_user_is_admin_or_secretaria inclui perfil financeiro em politicas de escrita"
status: open
phase: triaging
severity: high
priority: P1
created: 2026-12-09
updated: 2026-12-09
express: false

origin:
  type: inspection
  external_ref: null

area: financeiro
module: financeiro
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
    - "supabase/security_hardening_v4.sql:8-16"
    - "supabase/rls_perfis_fix.sql:22-24"
  root_cause:
    state: confirmed
    hypothesis: "A funcao auxiliar inclui financeiro e e aplicada em policies FOR ALL de tabelas pedagogicas e de perfis."
    evidence:
      - ref: evidence/audit-finding.md
        observation: "Registrado na auditoria de seguranca de 2026-12-09 (Onda 2)."
  reproduction_tests: []
  regression_tests: []
---

## Expected Behavior

Perfil financeiro deve ter acesso de escrita restrito ao dominio financeiro e consulta limitada nas demais tabelas.

## Observed Behavior

A funcao auxiliar inclui financeiro e e aplicada em policies FOR ALL de tabelas pedagogicas e de perfis.

## Agent Notes

- Onda planejada: Onda 2.
- Proposta de novo termo em `taxonomy.yaml` (features): `seguranca-e-autorizacao`.
- Registro mantido sem detalhes exploraveis por politica de seguranca (`visibility: restricted`).
