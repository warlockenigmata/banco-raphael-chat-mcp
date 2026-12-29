export interface Conta {
  id: string; name: string; type: string; subtype: string;
  current: number | null; available: number | null; limit: number | null; currency: string;
}
/** Convenção da Plaid: amount positivo é saída, negativo é entrada. */
export interface Transacao {
  id: string; date: string; name: string; amount: number; currency: string;
  category: string; accountId: string; pending: boolean;
}
export interface Periodo { inicio: string; fim: string }
export interface Dados {
  meta: Periodo & { origem: "amostra-local" | "plaid-sandbox" };
  contas: Conta[]; transacoes: Transacao[];
}

/** Dinheiro segue como número até a tela, que decide se mostra reais ao lado. */
export type Celula = string | { usd: number | null; nota?: string; entrada?: boolean };
export type Bloco =
  | { tipo: "cartoes"; itens: { rotulo: string; usd: number; nota: string; tom?: "divida" }[] }
  | { tipo: "tabela"; titulo: string; colunas: string[]; linhas: Celula[][] }
  | { tipo: "barras"; titulo: string; itens: { rotulo: string; usd: number; registros: number }[] };

/** O caminho da resposta, da pergunta até o endpoint. */
export interface Rastro { endpoint: string; campos: string; registros: string; regra: string }

export type Intencao =
  | "saudacao" | "contas" | "saldos" | "recentes" | "transacoes" | "gastos" | "categorias"
  | "resumo" | "padroes" | "explica-divida" | "operacao" | "tempo-real" | "fora";

export interface Contexto {
  intencao: Intencao; categoria?: string; contaId?: string; nome?: string; periodo?: Periodo;
}
export interface Resposta {
  texto: string; blocos: Bloco[]; rastro?: Rastro; sugestoes?: string[];
  emReais?: boolean; contexto: Contexto;
}
