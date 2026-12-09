# Ponto de Equilibrio do Produto

**Gerado em:** 2026-12-09 06:02 (-03:00)
**Versao da formula:** 1.0
**Moeda:** BRL

**Pre-requisitos consumidos:**
- Advisor: `_reversa_sdd/_pricing/advisor.json` (modelos escolhidos: assinatura, servico_sob_medida)
- Profile: `_reversa_sdd/_pricing/profile.json` (reserva de imposto `0.05`, regime `mei`)
- Research: `_reversa_sdd/_pricing/research/comparables.json`

## Entradas

| Item | Valor |
|---|---|
| Custo mensal para manter rodando | 200,00 BRL |
| Renda mensal desejada | 5000,00 BRL |
| Investimento a recuperar | 0,00 BRL |
| Horizonte de recuperacao | 12 meses |
| Reserva de imposto (profile) | 5% |
| Custo mensal total (custo mais investimento diluido) | 200,00 BRL |
| Custo no horizonte (custo vezes horizonte mais investimento) | 2400,00 BRL |
| Escada de precos por mes | 99,00 BRL, 245,00 BRL, 850,00 BRL (pesquisado) |

## Modelo: Assinatura (voce hospeda, cobranca recorrente)

**Canal:** direto
**Cobranca:** mensal
**Escada usada:** por mes
**Comissao:** nao se aplica

| Preco | Liquido por pagante/mes | Pagantes para cobrir custo | Pagantes para a meta |
|---:|---:|---:|---:|
| 99,00 BRL | 94,05 BRL | 3 | 56 |
| 245,00 BRL | 232,75 BRL | 1 | 23 |
| 850,00 BRL | 807,50 BRL | 1 | 7 |

**Leitura:** A 245,00 BRL por mes voce precisa de 1 assinante para cobrir o custo e 23 para a meta.

## Resumo

| Modelo | Menor exigencia (preco mais alto) | Maior exigencia (preco mais baixo) |
|---|---|---|
| Assinatura (voce hospeda, cobranca recorrente) | a 850,00 BRL: 1 para o custo, 7 para a meta | a 99,00 BRL: 3 para o custo, 56 para a meta |

## Como escolher

Escolha o ponto da escada que voce acredita conseguir vender; a tabela diz o que cada ponto exige. Nenhum preco desta lista e recomendacao: a calculadora nao sabe quantos clientes existem para o seu produto.

## Limites

Esta calculadora nao modela churn, conversao, taxa de pagamento (gateway), descontos, trial, imposto especifico de produto nem cambio. O investimento a recuperar e diluido em parcelas iguais ao longo do horizonte, sem juros.

## Disclaimer

Esta calculadora mostra o que cada preco exige, nao quantos clientes voce vai conseguir. Nao modela churn, conversao nem taxas de pagamento. A reserva de imposto vem do profile e pode nao ser o regime certo para venda de produto; valide com o contador. Comissoes de loja mudam; confira a pagina oficial. Recomenda-se adicionar `_reversa_sdd/_pricing/product/` ao `.gitignore`.
