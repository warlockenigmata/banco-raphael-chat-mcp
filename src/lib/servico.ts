import amostra from "../data/amostra.json";
import type { Dados } from "./types";

/** Fronteira entre a conversa e os dados. A Etapa 2 troca só esta implementação por um backend. */
export interface ServicoFinanceiro { carregar(): Promise<Dados> }

export const servicoLocal: ServicoFinanceiro = {
  carregar: async () => amostra as Dados,
};
