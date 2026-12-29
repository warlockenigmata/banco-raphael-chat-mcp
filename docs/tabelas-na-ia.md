# Tabelas organizadas pela IA

Os valores vêm da leitura real do Sandbox da Plaid feita em 29/12/2026 e registrada em [plaid-sandbox.png](plaid-sandbox.png). O Claude transcreveu o print, organizou as tabelas e escreveu as explicações. São dados fictícios, em dólar.

Esta leitura usou o script `scripts/consultar_plaid.py`, que chama a API direto, e não um servidor MCP.

## Contas

O print começa na quarta conta. As três primeiras das 14 ficaram fora da imagem e por isso não estão aqui.

| Conta | Tipo | Saldo atual | O que o saldo significa | Disponível |
| --- | --- | ---: | --- | ---: |
| Plaid Credit Card | Cartão de crédito | US$ 410,00 | Dívida | Não informado |
| Plaid Money Market | Mercado monetário | US$ 43.200,00 | Dinheiro | US$ 43.200,00 |
| Plaid IRA | Aposentadoria | US$ 320,76 | Investimento | Não informado |
| Plaid 401k | Aposentadoria | US$ 23.631,98 | Investimento | Não informado |
| Plaid Student Loan | Crédito estudantil | US$ 65.262,00 | Dívida | Não informado |
| Plaid Mortgage | Crédito imobiliário | US$ 56.302,06 | Dívida | Não informado |
| Plaid HSA | Conta de saúde | US$ 6.009,00 | Dinheiro | US$ 6.009,00 |
| Plaid Cash Management | Gestão de caixa | US$ 12.060,00 | Dinheiro | US$ 12.060,00 |
| Plaid Auto Loan | Crédito de veículo | US$ 23.211,33 | Dívida | Não informado |
| Plaid Home Equity Line of Credit | Crédito com garantia | US$ 13.500,50 | Dívida | US$ 47.647,50 de crédito |
| Plaid Business Credit Card | Cartão empresarial | US$ 5.020,00 | Dívida | US$ 4.980,00 de crédito |

## Cinco transações mais recentes

Na Plaid, valor positivo é saída.

| Data | Descrição | Valor | Conta | Situação |
| --- | --- | ---: | --- | --- |
| 25/12/2026 | United Airlines | US$ 500,00 | Plaid Credit Card | Confirmada |
| 23/12/2026 | Uber 072515 SF\*\*POOL\*\* | US$ 6,33 | Plaid Checking | Confirmada |
| 20/12/2026 | Tectra Inc | US$ 500,00 | Plaid Credit Card | Confirmada |
| 19/12/2026 | AUTOMATIC PAYMENT - THANK | US$ 2.078,50 | Plaid Credit Card | Confirmada |
| 19/12/2026 | KFC | US$ 500,00 | Plaid Credit Card | Confirmada |

## Três padrões de gasto

Período de 01/10/2026 a 29/12/2026, com 48 transações.

| Padrão | Onde | Registros | Total |
| --- | --- | ---: | ---: |
| Maior total | Transferências de saída | 6 | US$ 20.550,00 |
| Categoria mais frequente | Alimentação e bebidas | 9 | US$ 1.548,99 |
| Nome que mais se repete | Uber | 6 | US$ 35,19 |

1. **Transferências concentram a maior saída**, mas podem ser só dinheiro mudando de conta. Não são consumo automaticamente.
2. **Alimentação aparece com frequência**, com média de US$ 172,11 por registro. A média é puxada por compras de US$ 500,00.
3. **Uber se repete com valores baixos**, em média US$ 5,87. A repetição não prova um hábito, porque os dados são fictícios.
