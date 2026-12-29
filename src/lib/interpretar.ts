import { normalizar } from "./format";
import type { Contexto, Dados, Intencao, Periodo } from "./types";

const MESES = ["janeiro", "fevereiro", "marco", "abril", "maio", "junho", "julho", "agosto",
  "setembro", "outubro", "novembro", "dezembro"];

const TERMOS_CATEGORIA: [RegExp, string][] = [
  [/aliment|comida|comer|restaurante|lanche|bebida/, "FOOD_AND_DRINK"],
  [/transporte|corrida|mobilidade/, "TRANSPORTATION"],
  [/viage|viaja|passage/, "TRAVEL"],
  [/aluguel|moradia|contas de casa/, "RENT_AND_UTILITIES"],
  [/mercadoria|compras/, "GENERAL_MERCHANDISE"],
  [/cuidados? pessoa|academia/, "PERSONAL_CARE"],
  [/pagamentos? d[eao]s? (divida|emprestimo|fatura)/, "LOAN_PAYMENTS"],
  [/transferencia/, "TRANSFER_OUT"],
];

const TERMOS_CONTA: [RegExp, (c: Dados["contas"][number]) => boolean][] = [
  [/cartao (empresarial|corporativo|business)|business/, (c) => c.subtype === "credit card" && /business/i.test(c.name)],
  [/cart(ao|oes)|credit card/, (c) => c.subtype === "credit card" && !/business/i.test(c.name)],
  [/conta corrente|corrente|checking/, (c) => c.subtype === "checking"],
  [/poupanca|saving/, (c) => c.subtype === "savings"],
  [/mercado monetario|money market/, (c) => c.subtype === "money market"],
  [/conta de saude|\bhsa\b/, (c) => c.subtype === "hsa"],
  [/gestao de caixa|cash management/, (c) => c.subtype === "cash management"],
  [/deposito a prazo|\bcd\b/, (c) => c.subtype === "cd"],
];

const iso = (d: Date) => d.toISOString().slice(0, 10);
const menosDias = (base: string, n: number) => {
  const d = new Date(`${base}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() - n);
  return iso(d);
};
const mesInteiro = (ano: number, mes: number): Periodo => ({
  inicio: iso(new Date(Date.UTC(ano, mes, 1))), fim: iso(new Date(Date.UTC(ano, mes + 1, 0))),
});

/** "Hoje" é a data de referência dos dados, nunca o relógio do aparelho. */
export function lerPeriodo(q: string, hoje: string): Periodo | undefined {
  const [ano, mes] = hoje.split("-").map(Number);
  const dia = (d: string, m: string, a?: string) =>
    `${a ? (a.length === 2 ? `20${a}` : a) : ano}-${m.padStart(2, "0")}-${d.padStart(2, "0")}`;
  const datas = [...q.matchAll(/(\d{1,2})\/(\d{1,2})(?:\/(\d{4}|\d{2}))?/g)].map((m) => dia(m[1], m[2], m[3]));
  if (datas.length >= 2) return { inicio: datas[0], fim: datas[1] };
  if (datas.length === 1) {
    return /desde|a partir/.test(q) ? { inicio: datas[0], fim: hoje } : { inicio: datas[0], fim: datas[0] };
  }
  const dias = q.match(/(\d+) dias/);
  if (dias) return { inicio: menosDias(hoje, Number(dias[1]) - 1), fim: hoje };
  if (/mes passado|ultimo mes/.test(q)) return mesInteiro(ano, mes - 2);
  if (/(este|esse|neste|nesse) mes/.test(q)) return { ...mesInteiro(ano, mes - 1), fim: hoje };
  if (/ultima semana|semana passada|(esta|essa|nesta|nessa) semana/.test(q)) return { inicio: menosDias(hoje, 6), fim: hoje };
  if (/\bhoje\b/.test(q)) return { inicio: hoje, fim: hoje };
  if (/\bontem\b/.test(q)) return { inicio: menosDias(hoje, 1), fim: menosDias(hoje, 1) };
  const nomeado = MESES.findIndex((m) => new RegExp(`\\b${m}\\b`).test(q));
  if (nomeado >= 0) {
    const explicito = q.match(/\b(20\d{2})\b/);
    // Sem ano, vale a ocorrência mais recente do mês.
    return mesInteiro(explicito ? Number(explicito[1]) : nomeado > mes - 1 ? ano - 1 : ano, nomeado);
  }
  return undefined;
}

function lerIntencao(q: string, temFiltro: boolean): Intencao {
  if (/tempo real|agora mesmo|atualiza/.test(q)) return "tempo-real";
  if (/por ?que|explica|entender|significa/.test(q) && /divida|cartao|limite|disponivel/.test(q)) return "explica-divida";
  if (/\b(faz|faca|fazer|quero|manda|mandar|envia|enviar|transferir|transfira|transfere|pagar|pague|contratar|contrate|sacar|investir|aplicar|pix)\b/.test(q)
    && /\b(pix|transfer\w*|pag\w+|emprestimo|contrat\w+|boleto|sacar|saque|investir|aplicar|manda\w*|envia\w*)\b/.test(q)
    && !/quanto|quais|mostr|ver |list/.test(q)) return "operacao";
  if (/padr(ao|oes)|habito|se repete/.test(q)) return "padroes";
  if (/por categoria|categorias/.test(q)) return "categorias";
  if (/resum|movimentacoes|entradas|entrou|recebi|visao geral/.test(q)) return "resumo";
  if (/gast|despesa|consum|quanto (paguei|saiu|foi)/.test(q)) return "gastos";
  if (/transac|extrato|lancamento|compras|transferencia|pagamento/.test(q)) {
    return temFiltro ? "transacoes" : "recentes";
  }
  if (/saldo|quanto (eu )?(tenho|devo)|dinheiro|disponivel|divida|devo\b|limite|fatura/.test(q)) return "saldos";
  if (/\bcontas?\b/.test(q)) return "contas";
  if (/^(oi|ola|bom dia|boa tarde|boa noite|e ai|ajuda|help)\b|o que voce (faz|sabe|responde)/.test(q)) return "saudacao";
  return "fora";
}

export function interpretar(pergunta: string, dados: Dados, anterior?: Contexto): Contexto & { quantidade?: number } {
  const q = normalizar(pergunta).trim();
  const periodo = lerPeriodo(q, dados.meta.fim);
  const categoria = TERMOS_CATEGORIA.find(([r]) => r.test(q))?.[1];
  const filtroConta = TERMOS_CONTA.find(([r]) => r.test(q))?.[1];
  const contaId = filtroConta && dados.contas.find(filtroConta)?.id;
  // Nome de estabelecimento: a primeira palavra das descrições que existem nos registros.
  const nome = [...new Set(dados.transacoes.map((t) => normalizar(t.name).split(/[^a-z']/)[0]))]
    .filter((n) => n.length > 2 && !["credit", "automatic", "ach"].includes(n))
    .find((n) => new RegExp(`\\b${n.replace("'", "'?")}\\b`).test(q));
  const intencao = lerIntencao(q, Boolean(periodo || categoria || contaId || nome));
  const quantidade = Number(q.match(/\b(\d{1,2}) (ultimas|transac|mais recentes|lancamentos)|ultimas (\d{1,2})\b(?! dias)/)?.slice(1).find((x) => /^\d+$/.test(x ?? ""))) || undefined;

  if (intencao === "fora" && (periodo || categoria || contaId || nome)) {
    // Continuação, como "e em agosto?": herda o que a pergunta anterior já dizia.
    const base = anterior && ["gastos", "categorias", "resumo", "transacoes", "recentes", "saldos"].includes(anterior.intencao)
      ? anterior : undefined;
    return {
      intencao: base?.intencao ?? (contaId && !periodo ? "saldos" : "gastos"),
      categoria: categoria ?? (nome ? undefined : base?.categoria),
      contaId: contaId ?? base?.contaId,
      nome: nome ?? (categoria ? undefined : base?.nome),
      periodo: periodo ?? base?.periodo,
    };
  }
  return { intencao, categoria: nome ? undefined : categoria, contaId, nome, periodo, quantidade };
}
