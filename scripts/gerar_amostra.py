"""Gera src/data/amostra.json, a amostra local usada na Etapa 1.

O que vem do guia da aula (páginas 20 a 22): as 14 contas com saldos, as cinco
transações mais recentes, os totais do período e os totais por categoria.
O que foi reconstruído aqui: as demais linhas, suas datas e contas, de modo que os
totais fechem com os do guia. Não é uma resposta da API: rode consultar_plaid.py
para trocar este arquivo por uma leitura real do Sandbox.
"""
import datetime as dt
import json
import pathlib

FIM = dt.date(2026, 9, 25)
INICIO = FIM - dt.timedelta(days=89)

CONTAS = [
    # id, nome, type, subtype, atual, disponível, limite
    ("checking", "Plaid Checking", "depository", "checking", 110, 100, None),
    ("saving", "Plaid Saving", "depository", "savings", 210, 200, None),
    ("cd", "Plaid CD", "depository", "cd", 1000, None, None),
    ("credit", "Plaid Credit Card", "credit", "credit card", 410, None, None),
    ("money-market", "Plaid Money Market", "depository", "money market", 43200, 43200, None),
    ("ira", "Plaid IRA", "investment", "ira", 320.76, None, None),
    ("401k", "Plaid 401k", "investment", "401k", 23631.98, None, None),
    ("student", "Plaid Student Loan", "loan", "student", 65262, None, None),
    ("mortgage", "Plaid Mortgage", "loan", "mortgage", 56302.06, None, None),
    ("hsa", "Plaid HSA", "depository", "hsa", 6009, 6009, None),
    ("cash", "Plaid Cash Management", "depository", "cash management", 12060, 12060, None),
    ("auto", "Plaid Auto Loan", "loan", "auto", 23211.33, None, None),
    ("heloc", "Plaid Home Equity Line of Credit", "loan", "home equity", 13500.50, 47647.50, None),
    ("business", "Plaid Business Credit Card", "credit", "credit card", 5020, 4980, None),
]

# dias antes de 25/09, descrição, valor (positivo = saída), categoria, conta
CICLO = [
    (1, "Uber 072515 SF**POOL**", 6.33, "TRANSPORTATION", "checking"),
    (4, "Tectra Inc", 500, "RENT_AND_UTILITIES", "credit"),
    (5, "AUTOMATIC PAYMENT - THANK", 2078.50, "LOAN_PAYMENTS", "credit"),
    (5, "KFC", 500, "FOOD_AND_DRINK", "credit"),
    (5, "Madison Bicycle Shop", 500, "TRANSPORTATION", "credit"),
    (14, "CREDIT CARD 3333 PAYMENT *//", 25, "LOAN_PAYMENTS", "saving"),
    (14, "Uber 063015 SF**POOL**", 5.40, "TRANSPORTATION", "checking"),
    (15, "ACH Electronic CreditGUSTO PAY 123456", 5850, "TRANSFER_OUT", "money-market"),
    (15, "CD DEPOSIT .INITIAL.", 1000, "TRANSFER_OUT", "cd"),
    (16, "Touchstone Climbing", 78.50, "PERSONAL_CARE", "credit"),
    (16, "United Airlines", -500, "TRAVEL", "checking"),
    (17, "McDonald's", 12, "FOOD_AND_DRINK", "checking"),
    (17, "Starbucks", 4.33, "FOOD_AND_DRINK", "checking"),
    (18, "SparkFun", 89.40, "GENERAL_MERCHANDISE", "checking"),
    (19, "INTRST PYMNT", -4.22, "INCOME", "saving"),
    (28, "United Airlines", 500, "TRAVEL", "credit"),
]


def main():
    transacoes = [
        {"id": f"tx-{c + 1}-{i + 1:02d}", "date": str(FIM - dt.timedelta(days=dias + 30 * c)),
         "name": nome, "amount": valor, "currency": "USD", "category": cat,
         "accountId": conta, "pending": False}
        for c in range(3) for i, (dias, nome, valor, cat, conta) in enumerate(CICLO)
    ]
    transacoes.sort(key=lambda t: t["date"], reverse=True)
    dados = {
        "meta": {"origem": "amostra-local", "inicio": str(INICIO), "fim": str(FIM)},
        "contas": [
            {"id": i, "name": n, "type": t, "subtype": s, "current": a,
             "available": d, "limit": l, "currency": "USD"}
            for i, n, t, s, a, d, l in CONTAS
        ],
        "transacoes": transacoes,
    }
    destino = pathlib.Path(__file__).resolve().parent.parent / "src/data/amostra.json"
    destino.write_text(json.dumps(dados, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    print(f"{len(CONTAS)} contas e {len(transacoes)} transações em {destino}")


if __name__ == "__main__":
    main()
