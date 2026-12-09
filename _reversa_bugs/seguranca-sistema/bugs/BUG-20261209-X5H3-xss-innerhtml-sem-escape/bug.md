---
schema_version: 1
id: BUG-20261209-X5H3
display_number: 13
title: "Interpolacao de campos de usuario em templates HTML sem escapeHTML"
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

area: docente
module: professor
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
    - "src/views/matriz.ts:210"
    - "src/views/audit-log.ts:127"
    - "src/views/professor.ts:943"
    - "src/views/professor-registrar-aula.ts:314"
  root_cause:
    state: confirmed
    hypothesis: "Quatro pontos em views interpolam descricao, acao ou conteudo diretamente no template."
    evidence:
      - ref: evidence/audit-finding.md
        observation: "Registrado na auditoria de seguranca de 2026-12-09 (Onda 1)."
  reproduction_tests: []
  regression_tests:
    - src/lib/security.test.ts
---

## Expected Behavior

Todo texto proveniente do banco inserido em HTML ou textarea deve ser escapado com escapeHTML ou atribuido via DOM.

## Observed Behavior

Quatro pontos em views interpolam descricao, acao ou conteudo diretamente no template.

## Agent Notes

- Onda planejada: Onda 1.
- Proposta de novo termo em `taxonomy.yaml` (features): `seguranca-e-autorizacao`.
- Registro mantido sem detalhes exploraveis por politica de seguranca (`visibility: restricted`).
