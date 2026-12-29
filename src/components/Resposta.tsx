import { nomeCategoria, reais, usd } from "../lib/format";
import type { Bloco, Celula, Resposta } from "../lib/types";

function Valor({ v, emReais }: { v: Exclude<Celula, string>; emReais: boolean }) {
  return (
    <span className={v.entrada ? "valor entrada" : "valor"}>
      {v.entrada && "+ "}{usd(v.usd)}{v.nota && <small> {v.nota}</small>}
      {emReais && v.usd !== null && <small className="reais">≈ {reais(v.usd)}</small>}
    </span>
  );
}

function BlocoView({ b, emReais }: { b: Bloco; emReais: boolean }) {
  if (b.tipo === "cartoes") {
    return (
      <dl className="cartoes">
        {b.itens.map((i) => (
          <div key={i.rotulo} className={i.tom}>
            <dt>{i.rotulo}</dt>
            <dd><Valor v={{ usd: i.usd }} emReais={emReais} /></dd>
            <dd className="nota">{i.nota}</dd>
          </div>
        ))}
      </dl>
    );
  }
  if (b.tipo === "barras") {
    const max = Math.max(...b.itens.map((i) => i.usd));
    return (
      <figure className="barras">
        <figcaption>{b.titulo}</figcaption>
        <ul>
          {b.itens.map((i) => (
            <li key={i.rotulo}>
              <span>{i.rotulo} <small>{i.registros} {i.registros === 1 ? "registro" : "registros"}</small></span>
              <Valor v={{ usd: i.usd }} emReais={emReais} />
              <i style={{ width: `${Math.max((i.usd / max) * 100, 0.8)}%` }} />
            </li>
          ))}
        </ul>
      </figure>
    );
  }
  return (
    <div className="rolagem" tabIndex={0} role="region" aria-label={b.titulo}>
      <table>
        <caption>{b.titulo}</caption>
        <thead><tr>{b.colunas.map((c, i) => (
          <th key={c} scope="col" className={typeof b.linhas[0]?.[i] === "object" ? "num" : ""}>{c}</th>
        ))}</tr></thead>
        <tbody>{b.linhas.map((l, i) => (
          <tr key={i}>{l.map((c, j) => typeof c === "string"
            ? <td key={j}>{c}</td>
            : <td key={j} className="num"><Valor v={c} emReais={emReais} /></td>)}</tr>
        ))}</tbody>
      </table>
    </div>
  );
}

export function RespostaView({ r, emReais, origem }: { r: Resposta; emReais: boolean; origem: string }) {
  const filtros = [
    r.contexto.categoria && `categoria ${nomeCategoria(r.contexto.categoria)}`,
    r.contexto.contaId && "conta escolhida",
    r.contexto.nome && `nome ${r.contexto.nome}`,
  ].filter(Boolean).join(", ");
  return (
    <>
      <p>{r.texto}</p>
      {r.blocos.map((b, i) => <BlocoView key={i} b={b} emReais={emReais || Boolean(r.emReais)} />)}
      {r.rastro && (
        <details>
          <summary>De onde veio esta resposta</summary>
          <dl>
            <dt>Fonte agora</dt><dd>{origem}</dd>
            <dt>Endpoint de origem</dt><dd><code>{r.rastro.endpoint}</code></dd>
            <dt>Campos</dt><dd>{r.rastro.campos}</dd>
            <dt>Registros</dt><dd>{r.rastro.registros}</dd>
            {filtros && <><dt>Filtros</dt><dd>{filtros}</dd></>}
            <dt>Regra</dt><dd>{r.rastro.regra}</dd>
          </dl>
        </details>
      )}
    </>
  );
}
