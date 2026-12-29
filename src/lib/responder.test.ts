import { describe, expect, it } from "vitest";
import amostra from "../data/amostra.json";
import { interpretar } from "./interpretar";
import { responder, SUGESTOES } from "./responder";
import type { Dados } from "./types";

const dados = amostra as Dados;
const r = (q: string, a?: ReturnType<typeof responder>) => responder(q, dados, a?.contexto);
const int = (q: string) => r(q).contexto.intencao;

describe("amostra confere com o guia (páginas 20 a 22)", () => {
  it("tem 14 contas e 48 transações dentro do período", () => {
    expect(dados.contas).toHaveLength(14);
    expect(dados.transacoes).toHaveLength(48);
    expect(dados.transacoes.every((t) => t.date >= "2026-06-28" && t.date <= "2026-09-25")).toBe(true);
  });
  it("fecha entradas, saídas e categorias", () => {
    const t = r("Resumir minhas movimentações");
    expect(t.texto).toContain("US$ 1.512,66");
    expect(t.texto).toContain("US$ 33.448,38");
    const barras = t.blocos.find((b) => b.tipo === "barras")!;
    expect(barras.tipo === "barras" && barras.itens.map((i) => [i.rotulo, i.registros, i.usd])).toEqual(
      expect.arrayContaining([
        ["Transferências de saída", 6, 20550], ["Pagamentos de dívidas", 6, 6310.5],
        ["Alimentação e bebidas", 9, 1548.99], ["Transporte", 9, 1535.19], ["Aluguel e contas", 3, 1500],
        ["Viagens", 3, 1500], ["Mercadorias em geral", 3, 268.2], ["Cuidados pessoais", 3, 235.5],
      ]));
  });
  it("traz as cinco transações mais recentes do guia", () => {
    const b = r("Ver minhas últimas transações").blocos[0];
    const linhas = b.tipo === "tabela" ? b.linhas : [];
    expect(linhas).toHaveLength(5);
    expect(linhas.slice(0, 2).map((l) => l[1])).toEqual(["Uber 072515 SF**POOL**", "Tectra Inc"]);
    expect(linhas.slice(2).map((l) => l[1]).sort()).toEqual(["AUTOMATIC PAYMENT - THANK", "KFC", "Madison Bicycle Shop"]);
  });
});

describe("regras de resposta", () => {
  it("separa dinheiro, dívida e limite", () => {
    const c = r("Consultar meus saldos").blocos[0];
    expect(c.tipo === "cartoes" && c.itens.map((i) => i.usd)).toEqual([61569, 163705.89, 52627.5]);
  });
  it("filtra por categoria, período e conta", () => {
    expect(r("Quanto gastei com alimentação?").texto).toContain("US$ 1.548,99");
    expect(r("Quanto gastei com comida em agosto?").texto).toContain("US$ 516,33");
    expect(r("Quanto gastei com Uber?").texto).toContain("US$ 35,19");
    expect(r("Quanto gastei no cartão em setembro?").contexto).toMatchObject({ contaId: "credit", periodo: { inicio: "2026-09-01" } });
    expect(r("transações entre 01/09 e 10/09").contexto.periodo).toEqual({ inicio: "2026-09-01", fim: "2026-09-10" });
  });
  it("tira transferências e dívidas do consumo e diz isso", () => {
    const t = r("Quanto gastei?").texto;
    expect(t).toContain("US$ 6.587,88");
    expect(t).toContain("US$ 26.860,50");
  });
  it("continua a pergunta anterior", () => {
    expect(r("E em agosto?", r("Quanto gastei com alimentação?")).texto).toContain("US$ 516,33");
    expect(r("e com transporte?", r("Quanto gastei com alimentação?")).texto).toContain("US$ 1.535,19");
  });
  it("não inventa: período vazio, assunto fora e escrita", () => {
    expect(r("Quanto gastei em janeiro?").texto).toContain("Não encontrei");
    expect(r("Quanto gastei em janeiro?").blocos).toEqual([]);
    expect(int("Qual a previsão do tempo?")).toBe("fora");
    expect(int("Faça um pix de 100 reais para a Ana")).toBe("operacao");
    expect(int("quero contratar um empréstimo")).toBe("operacao");
    expect(int("Atualize meu saldo em tempo real")).toBe("tempo-real");
  });
  it("deixa pendentes fora do total e avisa", () => {
    const d = structuredClone(dados);
    d.transacoes.find((t) => t.name === "KFC")!.pending = true;
    const t = responder("Quanto gastei com alimentação?", d).texto;
    expect(t).toContain("US$ 1.048,99");
    expect(t).toContain("1 transação pendente");
  });
  it("mostra campo ausente como nulo, não zero", () => {
    const b = r("saldo do cartão").blocos[0];
    expect(b.tipo === "tabela" && b.linhas[0][3]).toMatchObject({ usd: null });
  });
  it("entende toda sugestão que o próprio chat oferece", () => {
    const vistas = new Set<string>();
    const fila = [...SUGESTOES, "oi", "Por que o cartão aparece como dívida?", "Faça um pix"].map((q) => ({ q, a: undefined as undefined | ReturnType<typeof responder> }));
    while (fila.length) {
      const { q, a } = fila.pop()!;
      if (vistas.has(q)) continue;
      vistas.add(q);
      const resp = r(q, a);
      expect(resp.contexto.intencao, q).not.toBe("fora");
      resp.sugestoes?.forEach((s) => fila.push({ q: s, a: resp }));
    }
    expect(interpretar("Consultar meus saldos em reais", dados).intencao).toBe("saldos");
  });
});
