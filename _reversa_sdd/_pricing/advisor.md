# Modelo de Venda

**Gerado em:** 2026-12-09 05:36 (-03:00)
**Versao do schema:** 1.0
**Regras:** `sale-models.md` v1.0
**Artefato JSON:** `_reversa_sdd/_pricing/advisor.json`

## Suas respostas

| Pergunta | Resposta |
|---|---|
| Tipo de software | Sistema web (`sistema_web`) |
| Origem | Para vender a muitos (`muitos`) |
| Quem paga | Empresa (`empresa`) |
| Quem hospeda | Eu hospedo e o cliente acessa (`eu_hospedo`) |
| Custo mensal para manter rodando | 0 |
| Preferencia de renda | Renda recorrente (`recorrente`) |

## Modelos de venda avaliados

| # | Modelo | Viavel | Pontos | Por que | Riscos |
|---|---|---|---|---|---|
| 1 | Acesso continuo ao software que voce hospeda, cobranca mensal ou anual (`assinatura`) | Sim | 4 | voce hospeda, entao pode cobrar pelo acesso continuo; voce aceita renda recorrente; sistemas web e APIs sao acessados pela rede, o formato natural da assinatura | Servidor, APIs e suporte sao conta sua todo mes, mesmo com poucos assinantes.; Cancelamentos corroem a receita: e preciso repor clientes sempre.; Qualquer queda do servico vira reclamacao imediata de todos os assinantes. |
| 2 | Cobrar pelo trabalho de construir ou evoluir para um cliente (`servico_sob_medida`) | Sim | 1 | empresas costumam contratar desenvolvimento e evolucao | A renda para quando o projeto acaba: voce precisa de novos clientes o tempo todo.; Mudanca de escopo sem aditivo vira trabalho de graca.; Depender de um cliente grande deixa voce vulneravel se ele for embora. |
| 3 | Vender a licenca uma vez, o cliente instala e usa para sempre (`licenca_perpetua`) | Nao | 1 | voce hospeda: o modelo equivalente e assinatura | Depois da venda, cada atualizacao e suporte sao custo seu sem receita nova.; Copia e uso alem do combinado sao dificeis de controlar quando o cliente instala. |
| 4 | Licenca por periodo (mensal ou anual), o cliente instala e renova (`aluguel`) | Nao | 1 | voce hospeda: o modelo equivalente e assinatura | O cliente pode nao renovar, e a receita cai sem aviso.; Voce precisa de um jeito de bloquear o uso quando a licenca vence, e isso exige trabalho tecnico.; Dar suporte a varias versoes instaladas em maquinas diferentes custa tempo. |
| 5 | Publicar em loja (Google Play, App Store, Microsoft Store, Steam), venda unica ou assinatura dentro da loja, com comissao (`loja_de_apps`) | Nao | 1 | lojas de apps distribuem apps mobile e desktop | a loja cobra comissao sobre cada venda; ver tabela em store-commissions.md; A loja pode rejeitar ou remover o app por regra propria, e a revisao atrasa lancamentos.; O preco fica exposto e comparado com concorrentes na mesma vitrine. |

## Modelos escolhidos

- `assinatura`: Acesso continuo ao software que voce hospeda, cobranca mensal ou anual
- `servico_sob_medida`: Cobrar pelo trabalho de construir ou evoluir para um cliente

Trilhas: servico = true, produto = true

## Proximo passo

Rode `/reversa-pricing-product` para ver quantos clientes cada preco exige.

## Disclaimer

Este e um guia de opcoes, nao consultoria comercial. A viabilidade e calculada por regras simples sobre as suas respostas. Percentuais de comissao de loja vem de `store-commissions.md` e mudam com o tempo; confira a pagina oficial antes de decidir. Recomenda-se adicionar `_reversa_sdd/_pricing/advisor.json` e `_reversa_sdd/_pricing/advisor.md` ao `.gitignore` antes de commitar.
