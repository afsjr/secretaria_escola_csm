# Estimativa de Preco

**Feature:** `_reversa_forward/014-turmas-gerenciar-alunos`
**Gerado em:** 2026-12-09 05:27 (-03:00)
**Versao dos calculos:** Esforco v2.0, Valor v2.0, Mercado v2.0

**Pre-requisitos consumidos:**
- Profile: `_reversa_sdd/_pricing/profile.json`
- Size: `_reversa_sdd/_pricing/014-turmas-gerenciar-alunos/size.json` (classe `L`, score auxiliar `60`)

## Visao geral

| Cenario | Faixa | Comentario |
|---|---|---|
| **Esforco** | 3.237,50 a 8.050,00 BRL | 37 a 92h, custo + imposto + markup |
| **Valor** | 75,00 a 225,00 BRL | 10% a 30% do valor anual declarado |
| **Faixa de Mercado** | 2.590,00 a 11.960,00 BRL | taxa hora fonteada por pais e senioridade |

## Cenario Esforco

**O que e:** preco calculado a partir de horas provaveis, taxa hora, reserva tributaria aproximada e markup de projeto. E o piso defensavel para nao subsidiar o cliente.

**Quando usar:** sempre como sanity check. Cobrar abaixo do Esforco significa assumir prejuizo ou reduzir demais o lucro do projeto.

| Item | Valor |
|---|---|
| Classe de complexidade | L |
| Senioridade | mid |
| Fator de senioridade | 1.15 |
| Horas estimadas | 37 a 92 h |
| Ponto medio | 65 h |
| Taxa hora | 62,50 BRL/h |
| Custo direto | 2.312,50 a 5.750,00 BRL |
| Reserva tributaria aproximada | 115,63 a 287,50 BRL |
| Markup de projeto (35%) | 809,38 a 2.012,50 BRL |
| **Faixa Esforco** | **3.237,50 a 8.050,00 BRL** |
| Ponto medio | 5.687,50 BRL |

## Cenario Valor

**O que e:** preco baseado em parte do valor economico anual que a feature gera ou protege para o cliente. O Reversa usa captura de 10% a 30% do valor anual declarado.

**Quando usar:** quando o cliente consegue declarar retorno, economia ou custo de nao fazer.

| Item | Valor |
|---|---|
| Retorno mensal declarado | 0,00 BRL |
| Usuarios impactados | 100 |
| Custo de nao fazer | 750,00 BRL |
| Valor anual usado | 750,00 BRL |
| Captura aplicada | 10% a 30% |
| Preco recomendado | 150,00 BRL |
| **Faixa Valor** | **75,00 a 225,00 BRL** |
| Payback aproximado | nao aplicavel (retorno mensal declarado igual a 0) |

## Cenario Faixa de Mercado

**O que e:** faixa derivada de benchmark horario por pais e senioridade, multiplicado pela mesma faixa de horas do cenario Esforco.

**Quando usar:** como referencia externa. A v2 nao multiplica por perfil de cliente porque nao ha dataset publico confiavel para isso.

| Item | Valor |
|---|---|
| Pais / Senioridade | BR / mid |
| Modelo / Perfil cliente | escopo_fechado / microempresa |
| Complexidade | L |
| Taxa hora de mercado | 70 a 130 BRL/h |
| Tipo de fonte | salary_derived_freelance_estimate |
| Ano de referencia | 2025-2026 |
| Fontes | Portal Salario CAGED, Glassdoor Brasil |
| **Faixa Mercado** | **2.590,00 a 11.960,00 BRL** |

> Nota qualitativa de cliente (`microempresa`): o multiplicador numerico nao e alterado na v2, mas microempresas tendem a ter orcamento mais restrito, favorecendo escopo fechado enxuto ou entrega faseada.

## Como escolher entre os tres

1. O cenario **Valor** (75,00 a 225,00 BRL) ficou abaixo do piso de **Esforco** (3.237,50 a 8.050,00 BRL), pois o custo de nao fazer informado foi de 750,00 BRL sem retorno mensal declarado.
2. Use **Esforco** como piso minimo defensavel para nao subsidiar as 37 a 92 horas estimadas, e **Faixa de Mercado** (2.590,00 a 11.960,00 BRL) como referencia externa para negociacao.
3. Caso o orcamento do cliente seja restrito, avalie fatiar o escopo ou validar se ha beneficios operacionais mensais adicionais nao contabilizados.

---

Disclaimer: os numeros nesta estimativa sao aproximacoes para orientacao de orcamento, nao garantia de fechamento. O fator de imposto e uma reserva aproximada, nao uma aliquota legal exata. Validacao tributaria real e responsabilidade do contador do usuario. A faixa de mercado e estatica e baseada nas fontes documentadas em `market-benchmarks.md`. O retorno declarado pelo cliente no cenario Valor e input bruto, nao validado. Recomenda-se adicionar `_reversa_sdd/_pricing/014-turmas-gerenciar-alunos/estimate.{md,json}` ao `.gitignore` antes de commitar.
