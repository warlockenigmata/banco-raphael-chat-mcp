import type { Resposta } from "./types";

export interface Mensagem { de: "cliente" | "assistente"; texto?: string; resposta?: Resposta; erro?: string }
export interface Conversa { id: string; titulo: string; mensagens: Mensagem[] }

// Só o histórico fictício fica no navegador. Nenhuma credencial passa por aqui.
const CHAVE = "banco-raphael:conversas:v1";

export function lerConversas(): Conversa[] {
  try {
    const v = JSON.parse(localStorage.getItem(CHAVE) ?? "[]");
    return Array.isArray(v) ? v : [];
  } catch {
    return [];
  }
}
export function gravarConversas(c: Conversa[]) {
  try {
    localStorage.setItem(CHAVE, JSON.stringify(c.slice(0, 20)));
  } catch {
    // Navegação privada ou armazenamento cheio: a conversa segue só em memória.
  }
}
