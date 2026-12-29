import { useEffect, useRef, useState } from "react";
import { RespostaView } from "./components/Resposta";
import icone from "../marca/icone.svg";
import { ASSISTENTE, BANCO } from "./config";
import { data, reais } from "./lib/format";
import { gravarConversas, lerConversas, type Conversa, type Mensagem } from "./lib/historico";
import { responder, SUGESTOES } from "./lib/responder";
import { servicoLocal, type ServicoFinanceiro } from "./lib/servico";
import type { Dados } from "./lib/types";

const novoId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

export default function App({ servico = servicoLocal }: { servico?: ServicoFinanceiro }) {
  const [conversas, setConversas] = useState<Conversa[]>(lerConversas);
  const [atual, setAtual] = useState(novoId);
  const [texto, setTexto] = useState("");
  const [ocupado, setOcupado] = useState(false);
  const [emReais, setEmReais] = useState(false);
  const [menu, setMenu] = useState(false);
  const [dados, setDados] = useState<Dados>();
  const campo = useRef<HTMLTextAreaElement>(null);
  const ultima = useRef<HTMLDivElement>(null);

  const mensagens = conversas.find((c) => c.id === atual)?.mensagens ?? [];
  const origem = !dados ? "Carregando" : dados.meta.origem === "plaid-sandbox"
    ? "Arquivo local salvo de uma leitura do Sandbox da Plaid"
    : "Amostra local fictícia, baseada no Sandbox da Plaid";

  useEffect(() => { servico.carregar().then(setDados).catch(() => undefined); }, [servico]);
  useEffect(() => { gravarConversas(conversas); }, [conversas]);
  // Mostra o começo da última mensagem: respostas longas não devem abrir pelo fim.
  useEffect(() => { ultima.current?.scrollIntoView({ block: "start" }); }, [mensagens.length, ocupado, atual]);
  useEffect(() => {
    const c = campo.current;
    if (c) { c.style.height = "auto"; c.style.height = `${c.scrollHeight}px`; }
  }, [texto]);

  const acrescentar = (id: string, m: Mensagem, titulo?: string) =>
    setConversas((cs) => cs.some((c) => c.id === id)
      ? cs.map((c) => (c.id === id ? { ...c, mensagens: [...c.mensagens, m] } : c))
      : [{ id, titulo: titulo ?? "Conversa", mensagens: [m] }, ...cs]);

  async function enviar(pergunta: string, repetir = false) {
    const limpa = pergunta.trim();
    if (!limpa || ocupado) return;
    const id = atual;
    const anterior = [...mensagens].reverse().find((m) => m.resposta)?.resposta?.contexto;
    if (!repetir) acrescentar(id, { de: "cliente", texto: limpa }, limpa);
    setTexto("");
    setOcupado(true);
    try {
      const [d] = await Promise.all([servico.carregar(), new Promise((r) => setTimeout(r, 350))]);
      setDados(d);
      acrescentar(id, { de: "assistente", resposta: responder(limpa, d, anterior) });
    } catch {
      acrescentar(id, { de: "assistente", erro: limpa });
    } finally {
      setOcupado(false);
      if (matchMedia("(hover: hover)").matches) campo.current?.focus();
    }
  }

  const abrir = (id: string) => { setAtual(id); setMenu(false); };
  const ultimaResposta = mensagens.at(-1)?.resposta;
  const sugestoes = mensagens.length ? ultimaResposta?.sugestoes ?? [] : SUGESTOES;

  return (
    <div className="app">
      <aside className={menu ? "aberto" : ""} id="historico" onKeyDown={(e) => e.key === "Escape" && setMenu(false)}>
        <button className="nova" disabled={ocupado} onClick={() => abrir(novoId())}>Nova conversa</button>
        <h2>Histórico</h2>
        {conversas.length ? (
          <ul>{conversas.map((c) => (
            <li key={c.id}>
              <button disabled={ocupado} aria-current={c.id === atual} onClick={() => abrir(c.id)}>{c.titulo}</button>
            </li>
          ))}</ul>
        ) : <p>Suas conversas ficam aqui, só neste navegador.</p>}
      </aside>
      {menu && <button className="fundo" aria-label="Fechar histórico" onClick={() => setMenu(false)} />}

      <main>
        <header>
          <button className="menu" aria-label="Conversas" aria-expanded={menu} aria-controls="historico" onClick={() => setMenu(!menu)}>
            <svg viewBox="0 0 24 24" aria-hidden><path d="M4 8h16M4 16h10" /></svg>
          </button>
          <img src={icone} alt="" width="36" height="36" />
          <div className="marca"><h1>{BANCO}</h1><p>Demonstração · Dados fictícios</p></div>
          <label className="reais-chave" title={`Taxa fixa ilustrativa: US$ 1,00 = ${reais(1)}`}>
            Ver em reais <input type="checkbox" role="switch" checked={emReais} onChange={(e) => setEmReais(e.target.checked)} />
          </label>
        </header>

        <div className={mensagens.length ? "conversa coluna" : "conversa coluna vazia"} role="log" aria-live="polite">
          {!mensagens.length && (
            <div className="boas-vindas">
              <img src={icone} alt="" width="88" height="88" />
              <h2>Olá! Sou o {ASSISTENTE}.</h2>
              <p>O que você quer entender sobre suas finanças?</p>
            </div>
          )}
          {mensagens.map((m, i) => (
            <div key={i} className={`msg ${m.de}`} ref={i === mensagens.length - 1 ? ultima : undefined}>
              {m.texto && <p>{m.texto}</p>}
              {m.resposta && <RespostaView r={m.resposta} emReais={emReais} origem={origem} />}
              {m.erro && <><p>Não consegui ler os dados agora. Nenhum valor foi calculado.</p>
                <button className="chip" disabled={ocupado} onClick={() => enviar(m.erro!, true)}>Tentar de novo</button></>}
            </div>
          ))}
          {ocupado && <p className="carregando" role="status"><i /><i /><i /><span>Consultando os dados</span></p>}
          {!ocupado && sugestoes.length > 0 && (
            <div className="sugestoes">{sugestoes.map((s) => (
              <button key={s} className="chip" onClick={() => enviar(s)}>{s}</button>
            ))}</div>
          )}
        </div>

        <form onSubmit={(e) => { e.preventDefault(); enviar(texto); }}>
          <div className="coluna">
            <div className="entrada-texto">
              <textarea ref={campo} rows={1} value={texto} maxLength={300} aria-label="Sua pergunta"
                placeholder="Escreva sua pergunta"
                onChange={(e) => setTexto(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); enviar(texto); }
                }} />
              <button aria-label="Enviar" disabled={ocupado || !texto.trim()}>
                <svg viewBox="0 0 24 24" aria-hidden><path d="M12 19V5M6 11l6-6 6 6" /></svg>
              </button>
            </div>
            <p>
              {dados && `Sem conexão com banco. Dados de ${data(dados.meta.inicio)} a ${data(dados.meta.fim)}. `}
              Reais com taxa fixa ilustrativa de {reais(1)} por dólar, não a cotação do dia.
            </p>
          </div>
        </form>
      </main>
    </div>
  );
}
