import { ASSISTENTE } from "../config";
import { data, nomeCategoria, nomeTipo, normalizar, usd } from "./format";
import { interpretar } from "./interpretar";
import type { Bloco, Celula, Conta, Contexto, Dados, Periodo, Rastro, Resposta, Transacao } from "./types";

export const SUGESTOES = [
  "Mostrar minhas contas", "Consultar meus saldos", "Ver minhas últimas transações",
  "Quanto gastei com alimentação?", "Resumir minhas movimentações",
];

const CONTAS_EP = "POST /accounts/get";
const TRANS_EP = "POST /transactions/get";
/** Movimentos que tiram dinheiro da conta sem serem consumo. */
const NAO_CONSUMO = ["TRANSFER_OUT", "TRANSFER_IN", "LOAN_PAYMENTS"];

const soma = (ns: number[]) => Math.round(ns.reduce((a, b) => a + b, 0) * 100) / 100;
const ehDivida = (c: Conta) => c.type === "credit" || c.type === "loan";
const plural = (n: number, um: string, muitos: string) => `${n} ${n === 1 ? um : muitos}`;

function porCategoria(ts: Transacao[]) {
  const mapa = new Map<string, number[]>();
  ts.forEach((t) => mapa.set(t.category, [...(mapa.get(t.category) ?? []), t.amount]));
  return [...mapa].map(([c, v]) => ({ categoria: c, usd: soma(v), registros: v.length }))
    .sort((a, b) => b.usd - a.usd);
}

export function responder(pergunta: string, dados: Dados, anterior?: Contexto): Resposta {
  const ctx = interpretar(pergunta, dados, anterior);
  const { categoria, contaId, nome } = ctx;
  const contexto: Contexto = { intencao: ctx.intencao, categoria, contaId, nome, periodo: ctx.periodo };
  const emReais = /\breais\b|r\$|\bbrl\b/.test(normalizar(pergunta));
  const fim = (r: Omit<Resposta, "contexto">): Resposta => ({ emReais, ...r, contexto });

  const { meta, contas } = dados;
  const conta = contas.find((c) => c.id === contaId);
  const nomeConta = (id: string) => contas.find((c) => c.id === id)?.name ?? "Não informado";
  const coberto: Periodo = { inicio: meta.inicio, fim: meta.fim };
  const p = ctx.periodo ?? coberto;
  const intervalo = p.inicio === p.fim ? `em ${data(p.inicio)}` : `de ${data(p.inicio)} a ${data(p.fim)}`;
  const parcial = p.inicio < coberto.inicio || p.fim > coberto.fim
    ? ` Os dados cobrem só de ${data(coberto.inicio)} a ${data(coberto.fim)}.` : "";

  const filtradas = dados.transacoes
    .filter((t) => t.date >= p.inicio && t.date <= p.fim)
    .filter((t) => !contaId || t.accountId === contaId)
    .filter((t) => !categoria || t.category === categoria)
    .filter((t) => !nome || normalizar(t.name).startsWith(nome))
    .sort((a, b) => b.date.localeCompare(a.date));
  const confirmadas = filtradas.filter((t) => !t.pending);
  const pendentes = filtradas.length - confirmadas.length;
  const saidas = confirmadas.filter((t) => t.amount > 0);
  const avisoPendentes = pendentes
    ? ` ${plural(pendentes, "transação pendente ficou", "transações pendentes ficaram")} fora do total.` : "";

  const filtro = [
    nome && `em ${filtradas[0]?.name.split(/\s\d/)[0] ?? nome}`,
    categoria && `em ${nomeCategoria(categoria).toLowerCase()}`,
    conta && `na conta ${conta.name}`,
  ].filter(Boolean).join(" ");

  const rastroTrans = (n: number, regra: string): Rastro => ({
    endpoint: TRANS_EP, campos: "date, name, amount, personal_finance_category, account_id, pending",
    registros: `${plural(n, "transação", "transações")}, ${intervalo}`, regra,
  });
  const linha = (t: Transacao): Celula[] => [
    data(t.date), t.name, { usd: Math.abs(t.amount), entrada: t.amount < 0 },
    nomeConta(t.accountId), t.pending ? "Pendente" : "Confirmada",
  ];
  const tabela = (titulo: string, ts: Transacao[]): Bloco => ({
    tipo: "tabela", titulo, colunas: ["Data", "Descrição", "Valor", "Conta", "Situação"], linhas: ts.map(linha),
  });
  const vazio = () => fim({
    texto: `Não encontrei transações ${filtro ? `${filtro} ` : ""}${intervalo}.${parcial}`,
    blocos: [], rastro: rastroTrans(0, "Nenhum registro atendeu ao filtro, então não há total a mostrar."),
    sugestoes: ["Ver minhas últimas transações", "Gastos por categoria"],
  });

  switch (ctx.intencao) {
    case "saudacao":
      return fim({
        texto: `Olá! Sou o ${ASSISTENTE}. Respondo sobre contas, saldos e transações, e você pode filtrar por categoria, período ou conta.`,
        blocos: [], sugestoes: SUGESTOES,
      });

    case "operacao":
      return fim({
        texto: "Eu só consulto: não faço pagamentos, transferências, Pix nem contratações. Posso mostrar o que já foi movimentado.",
        blocos: [], sugestoes: ["Ver minhas últimas transações", "Consultar meus saldos"],
      });

    case "tempo-real":
      return fim({
        texto: `Não consigo atualizar em tempo real. Os dados são uma fotografia com data de referência ${data(meta.fim)}.`,
        blocos: [], sugestoes: ["Consultar meus saldos"],
      });

    case "explica-divida": {
      const cartao = contas.find((c) => c.type === "credit" && c.available !== null) ?? contas.find((c) => c.type === "credit");
      if (!cartao) return fim({ texto: "Não há cartão de crédito nos dados disponíveis.", blocos: [], sugestoes: SUGESTOES });
      return fim({
        texto: `Numa conta corrente, o saldo é dinheiro seu guardado no banco. Num cartão é o contrário: o banco pagou suas compras, e o saldo é quanto você deve a ele. No ${cartao.name}, o saldo de ${usd(cartao.current)} é dívida. ${cartao.available === null ? "O limite disponível não foi informado." : `Já os ${usd(cartao.available)} disponíveis são crédito que ainda pode ser usado, e usá-lo aumenta a dívida.`}`,
        blocos: [],
        rastro: {
          endpoint: CONTAS_EP, campos: "type, balances.current, balances.available", registros: "1 conta",
          regra: "Quando type é credit ou loan, balances.current é valor devido. Quando é depository, é dinheiro em conta.",
        },
        sugestoes: ["Consultar meus saldos", "Quanto gastei no cartão?"],
      });
    }

    case "contas": {
      const moedas = [...new Set(contas.map((c) => c.currency))].join(", ");
      return fim({
        texto: `Você tem ${plural(contas.length, "conta", "contas")}, com valores em ${moedas}.`,
        blocos: [{
          tipo: "tabela", titulo: "Suas contas", colunas: ["Conta", "Tipo", "Moeda"],
          linhas: contas.map((c) => [c.name, nomeTipo(c.subtype), c.currency]),
        }],
        rastro: {
          endpoint: CONTAS_EP, campos: "name, type, subtype, balances.iso_currency_code",
          registros: plural(contas.length, "conta", "contas"), regra: "Lista completa, na ordem recebida.",
        },
        sugestoes: ["Consultar meus saldos", "Por que o cartão aparece como dívida?"],
      });
    }

    case "saldos": {
      const lista = conta ? [conta] : contas;
      const livre = lista.filter((c) => c.type === "depository" && c.available !== null);
      const semDisponivel = lista.filter((c) => c.type === "depository" && c.available === null);
      const dividas = lista.filter(ehDivida);
      const limites = dividas.filter((c) => c.available !== null);
      const tabelaSaldos: Bloco = {
        tipo: "tabela", titulo: "Saldo por conta", colunas: ["Conta", "Tipo", "Saldo atual", "Disponível"],
        linhas: lista.map((c) => [
          c.name, nomeTipo(c.subtype), { usd: c.current, nota: ehDivida(c) ? "dívida" : undefined },
          { usd: c.available, nota: ehDivida(c) && c.available !== null ? "crédito" : undefined },
        ]),
      };
      const rastro: Rastro = {
        endpoint: CONTAS_EP, campos: "type, balances.current, balances.available",
        registros: plural(lista.length, "conta", "contas"),
        regra: "Dinheiro disponível soma available das contas depository. Dívida soma current de credit e loan. Limite soma available de credit e loan. Os três nunca se misturam.",
      };
      if (conta) {
        return fim({
          texto: ehDivida(conta)
            ? `Em ${conta.name}, você deve ${usd(conta.current)}. ${conta.available === null ? "O limite disponível não foi informado." : `Ainda há ${usd(conta.available)} de crédito, que não é dinheiro seu.`}`
            : `Em ${conta.name}, o saldo atual é ${usd(conta.current)} e o disponível é ${conta.available === null ? "não informado" : usd(conta.available)}.`,
          blocos: [tabelaSaldos], rastro,
          sugestoes: ehDivida(conta) ? ["Por que o cartão aparece como dívida?"] : ["Consultar meus saldos"],
        });
      }
      const total = soma(livre.map((c) => c.available!));
      return fim({
        texto: `Você tem ${usd(total)} disponíveis em conta. As dívidas somam ${usd(soma(dividas.map((c) => c.current ?? 0)))} e ficam separadas, porque não são dinheiro seu.`,
        blocos: [{
          tipo: "cartoes", itens: [
            { rotulo: "Dinheiro disponível", usd: total, nota: `em ${plural(livre.length, "conta", "contas")}${semDisponivel.length ? `, sem ${semDisponivel.map((c) => c.name).join(", ")}, que não informa o disponível` : ""}` },
            { rotulo: "Dívidas", usd: soma(dividas.map((c) => c.current ?? 0)), nota: "cartões e empréstimos", tom: "divida" },
            { rotulo: "Crédito ainda disponível", usd: soma(limites.map((c) => c.available!)), nota: `informado em ${plural(limites.length, "conta", "contas")}` },
          ],
        }, tabelaSaldos],
        rastro, sugestoes: ["Por que o cartão aparece como dívida?", "Consultar meus saldos em reais"],
      });
    }

    case "recentes":
    case "transacoes": {
      if (!filtradas.length) return vazio();
      const n = ctx.quantidade ?? (ctx.intencao === "recentes" ? 5 : 15);
      const mostradas = filtradas.slice(0, n);
      return fim({
        texto: ctx.intencao === "recentes" || filtradas.length > n
          ? `Estas são as ${mostradas.length} transações mais recentes${filtro ? ` ${filtro}` : ""}, de um total de ${filtradas.length} ${intervalo}.${parcial}`
          : `Encontrei ${plural(filtradas.length, "transação", "transações")}${filtro ? ` ${filtro}` : ""} ${intervalo}.${parcial}`,
        blocos: [tabela("Transações", mostradas)],
        rastro: rastroTrans(filtradas.length, "Ordem da mais nova para a mais antiga. Na Plaid, amount positivo é saída e negativo é entrada."),
        sugestoes: ["Resumir minhas movimentações", "Gastos por categoria"],
      });
    }

    case "gastos": {
      // Sem categoria pedida, o total de gastos considera só consumo.
      const base = categoria || nome ? saidas : saidas.filter((t) => !NAO_CONSUMO.includes(t.category));
      if (!base.length) return vazio();
      const foraDoTotal = soma(saidas.map((t) => t.amount)) - soma(base.map((t) => t.amount));
      const total = soma(base.map((t) => t.amount));
      const itens = porCategoria(base).map((c) => ({ rotulo: nomeCategoria(c.categoria), usd: c.usd, registros: c.registros }));
      const transferencia = categoria === "TRANSFER_OUT" ? " Transferência pode ser só dinheiro mudando de conta, então não a trate como consumo." : "";
      return fim({
        texto: `Você gastou ${usd(total)}${filtro ? ` ${filtro}` : ""} ${intervalo}, em ${plural(base.length, "transação", "transações")}.${foraDoTotal > 0.005 ? ` Transferências e pagamentos de dívidas (${usd(foraDoTotal)}) ficaram de fora, porque não são consumo.` : ""}${transferencia}${avisoPendentes}${parcial}`
          .replace(categoria === "TRANSFER_OUT" ? /^Você gastou/ : /^\b$/, "Saíram"),
        blocos: itens.length > 1 ? [{ tipo: "barras", titulo: "Gastos por categoria", itens }] : [tabela("Transações somadas", base)],
        rastro: rastroTrans(base.length, "Soma de amount maior que zero, só confirmadas." + (categoria || nome ? "" : " Exclui TRANSFER_OUT e LOAN_PAYMENTS.")),
        sugestoes: categoria ? ["E em agosto?", "Gastos por categoria"] : ["Quanto gastei com transporte?", "E nos últimos 30 dias?"],
      });
    }

    case "categorias": {
      if (!saidas.length) return vazio();
      const cats = porCategoria(saidas);
      return fim({
        texto: `As saídas confirmadas ${filtro ? `${filtro} ` : ""}${intervalo} somam ${usd(soma(saidas.map((t) => t.amount)))}, em ${plural(cats.length, "categoria", "categorias")}. Transferências e pagamentos de dívidas aparecem na lista, mas não são consumo.${avisoPendentes}${parcial}`,
        blocos: [{ tipo: "barras", titulo: "Saídas por categoria", itens: cats.map((c) => ({ rotulo: nomeCategoria(c.categoria), usd: c.usd, registros: c.registros })) }],
        rastro: rastroTrans(saidas.length, "Agrupa por personal_finance_category.primary e soma amount maior que zero, só confirmadas."),
        sugestoes: ["Quanto gastei com alimentação?", "Quais padrões aparecem nos meus gastos?"],
      });
    }

    case "resumo": {
      if (!confirmadas.length) return vazio();
      const entradas = confirmadas.filter((t) => t.amount < 0);
      const consumo = saidas.filter((t) => !NAO_CONSUMO.includes(t.category));
      return fim({
        texto: `Analisei ${plural(confirmadas.length, "transação confirmada", "transações confirmadas")} ${filtro ? `${filtro} ` : ""}${intervalo}. Entraram ${usd(soma(entradas.map((t) => -t.amount)))} e saíram ${usd(soma(saidas.map((t) => t.amount)))}. ${pendentes ? avisoPendentes.trim() : "Não há pendentes."}${parcial}`,
        blocos: [{
          tipo: "cartoes", itens: [
            { rotulo: "Entradas", usd: soma(entradas.map((t) => -t.amount)), nota: plural(entradas.length, "registro", "registros") },
            { rotulo: "Saídas", usd: soma(saidas.map((t) => t.amount)), nota: plural(saidas.length, "registro", "registros") },
            { rotulo: "Consumo", usd: soma(consumo.map((t) => t.amount)), nota: "saídas sem transferências nem dívidas" },
          ],
        }, {
          tipo: "barras", titulo: "Saídas por categoria",
          itens: porCategoria(saidas).map((c) => ({ rotulo: nomeCategoria(c.categoria), usd: c.usd, registros: c.registros })),
        }],
        rastro: rastroTrans(confirmadas.length, "Entradas somam amount negativo, saídas somam amount positivo. Pendentes ficam fora."),
        sugestoes: ["Quais padrões aparecem nos meus gastos?", "Ver minhas últimas transações"],
      });
    }

    case "padroes": {
      if (!saidas.length) return vazio();
      const cats = porCategoria(saidas);
      const frequente = [...cats].filter((c) => !NAO_CONSUMO.includes(c.categoria))
        .sort((a, b) => b.registros - a.registros || b.usd - a.usd)[0];
      const nomes = new Map<string, number[]>();
      saidas.forEach((t) => {
        const n = t.name.split(/\s\d/)[0];
        nomes.set(n, [...(nomes.get(n) ?? []), t.amount]);
      });
      const [repetido, valores] = [...nomes].sort((a, b) => b[1].length - a[1].length)[0];
      const linhas: Celula[][] = [
        ["Maior total de saídas", nomeCategoria(cats[0].categoria), String(cats[0].registros), { usd: cats[0].usd }],
        ...(frequente ? [["Consumo mais frequente", nomeCategoria(frequente.categoria), String(frequente.registros), { usd: frequente.usd }] as Celula[]] : []),
        ["Nome que mais se repete", repetido, String(valores.length), { usd: soma(valores) }],
      ];
      return fim({
        texto: `Três observações sobre ${plural(saidas.length, "saída confirmada", "saídas confirmadas")} ${intervalo}. Elas descrevem estes registros e não provam assinatura nem hábito.${parcial}`,
        blocos: [{ tipo: "tabela", titulo: "Três padrões", colunas: ["Padrão", "Onde", "Registros", "Total"], linhas }],
        rastro: rastroTrans(saidas.length, "Agrupa por categoria e por nome, depois compara soma e contagem."),
        sugestoes: ["Gastos por categoria", "Quanto gastei com Uber?"],
      });
    }

    default:
      return fim({
        texto: "Não tenho dados para responder a isso. Consulto apenas contas, saldos e transações desta demonstração.",
        blocos: [], sugestoes: SUGESTOES,
      });
  }
}
