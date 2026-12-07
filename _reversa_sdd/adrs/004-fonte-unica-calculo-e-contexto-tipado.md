# ADR-004: Fonte Única de Cálculo de Notas e Contexto Tipado (`NotasContexto`)

> Re-extraído pelo Detective em 2026-12-07
> Status: Aceito (em produção) 🟢 CONFIRMADO

## Contexto
Cálculos de média parcial, arredondamento, nota final e frequência apareciam replicados entre views, geração de PDFs e alertas do professor. Além disso, a tela de lançamento de notas do professor armazenava notas em estado global no objeto `window`, gerando acoplamento implícito e risco de vazamento entre renderizações.

## Decisão
1. Centralizar todas as regras de cálculo e arredondamento de notas/frequência em `src/lib/grades-utils.ts` (`calcularMediaParcial`, `calcularNotaFinal`, `arredondarNota`, `calcularStatusAluno`, `calcularPercentualFrequencia`, `disciplinaTemEstagio`).
2. Substituir o estado global em `window` pelo tipo explícito `NotasContexto` (`Map<string, Record<string, NotaExistente>>` em `src/views/professor-turmas-types.ts`), instanciado por ciclo de renderização e passado por parâmetro para `professor-turmas-notas.ts`.

## Consequências
- **Positivas:** Consistência matemática entre UI do professor, boletim, ata de resultados finais e alertas; testabilidade isolada em `grades.test.ts` e `professor-turmas-notas.test.ts`.
- **Neutras/Atenção:** Qualquer nova regra de avaliação deve ser alterada exclusivamente em `grades-utils.ts`.
