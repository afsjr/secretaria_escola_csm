# Data Delta: Identificação de Turmas em Gerenciar Alunos

> Identificador: `014-turmas-gerenciar-alunos`
> Data: `2026-11-28`
> Referência do legado: `_reversa_sdd/database/erd.md#domínio-acadêmico` e `_reversa_sdd/addenda/001-tipos-curso.md`

## 1. Resumo do impacto no banco de dados

| Aspecto | Status | Detalhe |
|---------|--------|---------|
| Novas tabelas | Nenhuma | — |
| Novas colunas | Nenhuma | — |
| Colunas alteradas/removidas | Nenhuma | — |
| Migrações SQL | Nenhuma | Feature estritamente somente leitura |
| Políticas RLS alteradas | Nenhuma | Herda as políticas de leitura existentes em `matriculas`, `turmas` e `cursos` |
| Índices novos | Nenhum obrigatório | `matriculas(aluno_id)` já participa da relação com `perfis`; volume escolar é baixo (centenas de registros) |

## 2. Tabelas e colunas consumidas (somente leitura)

| Tabela | Colunas lidas | Origem no ERD | Observação |
|--------|---------------|---------------|------------|
| `matriculas` | `aluno_id`, `turma_id`, `status_aluno` | `_reversa_sdd/database/erd.md#domínio-acadêmico` | Lida sem filtro de `status_aluno` para suportar o segundo filtro (`Ativas`, `Todas`, `Concluídas`, `Trancadas`, `Evadidas`, `Sem turma ativa`) sem novas consultas. |
| `turmas` | `id`, `nome`, `periodo` | `_reversa_sdd/database/erd.md#domínio-acadêmico` | Relacionada via FK `matriculas.turma_id -> turmas.id`. |
| `cursos` | `tipo_curso` | `_reversa_sdd/addenda/001-tipos-curso.md#impacto-por-artefato-da-extração` | Relacionada via FK `turmas.curso_id -> cursos.id`. Valores: `'tecnico'`, `'formacao'` ou `NULL` (interpretado como `'tecnico'`). |

## 3. Consulta relacional projetada (PostgREST / Supabase)

```text
FROM matriculas
SELECT aluno_id, turma_id, status_aluno, turmas(id, nome, periodo, cursos(tipo_curso))
WHERE aluno_id IN (<lote de até 200 IDs>)
```

- Se a lista de `alunoIds` estiver vazia (`[]`), a consulta **não é disparada** e o método retorna `{ data: {}, error: null }`.
- Se houver mais de 200 alunos, a lista é fatiada em lotes de 200 IDs executados em paralelo via `Promise.all` e mesclados no mesmo mapa.

## 4. Novo Read Model em memória (`src/types/domain.ts`)

```typescript
export type ModalidadeTurma = 'tecnico' | 'formacao'

export type FiltroStatusMatricula =
  | 'ativo'
  | 'todas'
  | 'concluido'
  | 'trancado'
  | 'evadido'
  | 'sem_turma_ativa'

export interface VinculoTurmaAluno {
  turma_id: string
  turma_nome: string
  periodo?: string | null
  tipo_curso: ModalidadeTurma
  status_aluno: AtaStatusAluno
}
```

### Regras de normalização na projeção
1. `cursos.tipo_curso === 'formacao'` → `tipo_curso: 'formacao'` (exibido como `"Curso Livre"`).
2. Qualquer outro valor (`'tecnico'`, `null`, `undefined`) → `tipo_curso: 'tecnico'` (exibido como `"Técnico"`).
3. `status_aluno` fora do conjunto `{ 'ativo', 'trancado', 'evadido', 'concluido' }` ou nulo → fallback seguro para `'ativo'`.
4. Registros órfãos sem `turmas` (ou sem `turmas.nome`) são ignorados defensivamente para não renderizar rótulos vazios.
5. Deduplicação por chave `${turma_id}::${status_aluno}` por aluno.
6. Ordenação por aluno: `tecnico` antes de `formacao`; dentro da mesma modalidade, `ativo` primeiro; desempate alfabético por `turma_nome` (`pt-BR`).
