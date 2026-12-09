---
schema_version: 1
id: BUG-20261209-H3A5
display_number: 9
title: "Edge Functions administrativas sem trava de hierarquia e com senha fixa"
status: active
phase: patching
severity: critical
priority: P0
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
    - "supabase/functions/admin-create-user/index.ts:85-124"
    - "supabase/functions/admin-reset-password/index.ts:85-117"
  root_cause:
    state: confirmed
    hypothesis: "Perfis intermediarios podem criar ou resetar perfis superiores, master_admin falta em admin-create-user e o reset usa senha fixa."
    evidence:
      - ref: evidence/audit-finding.md
        observation: "Registrado na auditoria de seguranca de 2026-12-09 (Onda 1 (hierarquia) / Onda 3 (senha fixa))."
  reproduction_tests: []
  regression_tests: []
---

## Expected Behavior

Operacoes de criacao e reset de senha devem respeitar hierarquia de papeis (incluindo master_admin) e evitar senha fixa.

## Observed Behavior

Perfis intermediarios podem criar ou resetar perfis superiores, master_admin falta em admin-create-user e o reset usa senha fixa.

## Agent Notes

- Onda planejada: Onda 1 (hierarquia) / Onda 3 (senha fixa).
- Proposta de novo termo em `taxonomy.yaml` (features): `seguranca-e-autorizacao`.
- Registro mantido sem detalhes exploraveis por politica de seguranca (`visibility: restricted`).
