"""Consulta o Sandbox da Plaid e mostra contas, transações e três padrões de gasto.

Uso (PowerShell), com as chaves de Sandbox já definidas como variáveis de ambiente:
    python scripts/consultar_plaid.py            # só mostra as tabelas
    python scripts/consultar_plaid.py --salvar   # também troca src/data/amostra.json

As chaves e o access_token nunca são impressos nem gravados. Só a biblioteca padrão.
"""
import collections
import datetime as dt
import json
import os
import pathlib
import re
import sys
import time
import urllib.error
import urllib.request

BASE = "https://sandbox.plaid.com"  # único ambiente permitido nesta demonstração
INSTITUICAO = "ins_109508"  # First Platypus Bank


class ErroPlaid(Exception):
    def __init__(self, codigo):
        super().__init__(codigo)
        self.codigo = codigo


def post(caminho, corpo):
    corpo = {"client_id": os.environ["PLAID_CLIENT_ID"], "secret": os.environ["PLAID_SECRET"], **corpo}
    pedido = urllib.request.Request(BASE + caminho, json.dumps(corpo).encode(),
                                    {"Content-Type": "application/json"})
    try:
        with urllib.request.urlopen(pedido, timeout=30) as r:
            return json.load(r)
    except urllib.error.HTTPError as e:
        try:
            codigo = json.load(e).get("error_code", f"HTTP_{e.code}")
        except ValueError:
            codigo = f"HTTP_{e.code}"
        raise ErroPlaid(codigo) from None


def transacoes_do_periodo(token, inicio, fim):
    """Percorre todas as páginas. PRODUCT_NOT_READY tem no máximo três tentativas."""
    todas, tentativas = [], 0
    while True:
        try:
            r = post("/transactions/get", {
                "access_token": token, "start_date": str(inicio), "end_date": str(fim),
                "options": {"count": 100, "offset": len(todas)}})
        except ErroPlaid as e:
            tentativas += 1
            if e.codigo != "PRODUCT_NOT_READY" or tentativas >= 3:
                raise
            print("A Plaid ainda está preparando as transações, tentando de novo...")
            time.sleep(5 * tentativas)
            continue
        todas += r["transactions"]
        if len(todas) >= r["total_transactions"] or not r["transactions"]:
            return todas


def usd(v):
    if v is None:
        return "Não informado"
    return "US$ " + f"{v:,.2f}".replace(",", "_").replace(".", ",").replace("_", ".")


def tabela(titulo, colunas, linhas):
    linhas = [[str(c) for c in l] for l in linhas]
    larg = [max(len(l[i]) for l in [colunas, *linhas]) for i in range(len(colunas))]
    print(f"\n{titulo}")
    for l in [colunas, ["-" * n for n in larg], *linhas]:
        print("  ".join(c.ljust(n) for c, n in zip(l, larg)))


def categoria(t):
    return (t.get("personal_finance_category") or {}).get("primary") or "SEM_CATEGORIA"


def main():
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8")  # acentos no terminal do Windows
    faltam = [n for n in ("PLAID_CLIENT_ID", "PLAID_SECRET") if not os.environ.get(n)]
    if faltam:
        sys.exit("Defina antes as variáveis de ambiente: " + ", ".join(faltam))
    fim = dt.date.today()
    inicio = fim - dt.timedelta(days=89)
    try:
        publico = post("/sandbox/public_token/create",
                       {"institution_id": INSTITUICAO, "initial_products": ["transactions"]})["public_token"]
        token = post("/item/public_token/exchange", {"public_token": publico})["access_token"]
        print("Item de teste criado e token obtido (não exibido).")
        # Transações primeiro: ao terminarem, contas e saldos já estão prontos.
        trans = transacoes_do_periodo(token, inicio, fim)
        contas = post("/accounts/get", {"access_token": token})["accounts"]
    except ErroPlaid as e:
        sys.exit(f"A Plaid recusou a consulta: {e.codigo}")
    except urllib.error.URLError as e:
        sys.exit(f"Falha de rede ao falar com {BASE}: {e.reason}")

    nomes = {c["account_id"]: c["name"] for c in contas}
    tabela("Contas (dados fictícios, POST /accounts/get)",
           ["Conta", "Tipo", "Saldo atual", "Disponível", "Moeda"],
           [[c["name"], f'{c["type"]}/{c["subtype"]}', usd(c["balances"]["current"]),
             usd(c["balances"]["available"]), c["balances"].get("iso_currency_code") or "Não informado"]
            for c in contas])
    trans.sort(key=lambda t: t["date"], reverse=True)
    tabela("Cinco transações mais recentes (POST /transactions/get; positivo = saída)",
           ["Data", "Descrição", "Valor", "Conta", "Situação"],
           [[t["date"], t["name"], usd(t["amount"]), nomes.get(t["account_id"], "Não informado"),
             "Pendente" if t["pending"] else "Confirmada"] for t in trans[:5]])

    saidas = [t for t in trans if t["amount"] > 0 and not t["pending"]]
    por_cat, por_nome = collections.defaultdict(list), collections.defaultdict(list)
    for t in saidas:
        por_cat[categoria(t)].append(t["amount"])
        por_nome[t.get("merchant_name") or re.split(r"\s\d", t["name"])[0]].append(t["amount"])
    if saidas:
        maior = max(por_cat.items(), key=lambda x: sum(x[1]))
        frequente = max(por_cat.items(), key=lambda x: (len(x[1]), sum(x[1])))
        repetido = max(por_nome.items(), key=lambda x: len(x[1]))
        tabela("Três padrões nas saídas confirmadas", ["Padrão", "Onde", "Registros", "Total"],
               [[p, n, len(v), usd(sum(v))] for p, (n, v) in
                [("Maior total", maior), ("Categoria mais frequente", frequente),
                 ("Nome que mais se repete", repetido)]])
    print(f"\n{len(contas)} contas e {len(trans)} transações, de {inicio} a {fim}.")

    if "--salvar" in sys.argv:
        ids = {c["account_id"]: f"conta-{i + 1}" for i, c in enumerate(contas)}
        dados = {
            "meta": {"origem": "plaid-sandbox", "inicio": str(inicio), "fim": str(fim)},
            "contas": [{"id": ids[c["account_id"]], "name": c["name"], "type": c["type"],
                        "subtype": c["subtype"], "current": c["balances"]["current"],
                        "available": c["balances"]["available"], "limit": c["balances"].get("limit"),
                        "currency": c["balances"].get("iso_currency_code") or "USD"} for c in contas],
            "transacoes": [{"id": f"tx-{i + 1:03d}", "date": t["date"], "name": t["name"],
                            "amount": t["amount"], "currency": t.get("iso_currency_code") or "USD",
                            "category": categoria(t), "accountId": ids.get(t["account_id"], ""),
                            "pending": t["pending"]} for i, t in enumerate(trans)],
        }
        destino = pathlib.Path(__file__).resolve().parent.parent / "src/data/amostra.json"
        destino.write_text(json.dumps(dados, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
        print(f"Leitura salva em {destino}, sem chaves nem token.")


if __name__ == "__main__":
    main()
