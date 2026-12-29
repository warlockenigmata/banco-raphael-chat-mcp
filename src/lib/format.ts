import { REAIS_POR_DOLAR } from "../config";

const numero = new Intl.NumberFormat("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
export const usd = (v: number | null) => (v === null ? "Não informado" : `US$ ${numero.format(v)}`);
export const reais = (v: number) => `R$ ${numero.format(v * REAIS_POR_DOLAR)}`;
export const data = (iso: string) => iso.split("-").reverse().join("/");
export const normalizar = (s: string) =>
  s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

const CATEGORIAS: Record<string, string> = {
  TRANSFER_OUT: "Transferências de saída", TRANSFER_IN: "Transferências recebidas",
  LOAN_PAYMENTS: "Pagamentos de dívidas", FOOD_AND_DRINK: "Alimentação e bebidas",
  TRANSPORTATION: "Transporte", RENT_AND_UTILITIES: "Aluguel e contas", TRAVEL: "Viagens",
  GENERAL_MERCHANDISE: "Mercadorias em geral", PERSONAL_CARE: "Cuidados pessoais",
  INCOME: "Rendimentos", ENTERTAINMENT: "Lazer", GENERAL_SERVICES: "Serviços",
  MEDICAL: "Saúde", BANK_FEES: "Tarifas bancárias", HOME_IMPROVEMENT: "Casa",
  GOVERNMENT_AND_NON_PROFIT: "Governo e doações",
};
export const nomeCategoria = (c: string) => CATEGORIAS[c] ?? c;

const TIPOS: Record<string, string> = {
  checking: "Corrente", savings: "Poupança", cd: "Depósito a prazo", "credit card": "Cartão de crédito",
  "money market": "Mercado monetário", ira: "Aposentadoria IRA", "401k": "Aposentadoria 401k",
  student: "Crédito estudantil", mortgage: "Crédito imobiliário", hsa: "Conta de saúde",
  "cash management": "Gestão de caixa", auto: "Crédito de veículo", "home equity": "Crédito com garantia",
};
export const nomeTipo = (s: string) => TIPOS[s] ?? s;
