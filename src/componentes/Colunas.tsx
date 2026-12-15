import type { CSSProperties } from "react";

export type Coluna = { nome: string; valor: number; rotulo: string; destaque?: boolean; parcial?: boolean; nota?: string };

/** Gráfico de colunas com o valor escrito em cada uma. A escala começa em zero; `parcial` marca período incompleto; `nota` aparece ao passar o mouse; `marca`, uma linha de referência. */
export function Colunas({ itens, maximo, titulo, marca }: { itens: Coluna[]; maximo?: number; titulo: string; marca?: { valor: number; nome: string } }) {
  const topo = maximo ?? Math.max(...itens.map((i) => i.valor));
  return (
    <ul className={marca ? "colunas com-marca" : "colunas"} aria-label={titulo}>
      {marca && <li className="marca" aria-label={marca.nome} style={{ "--altura": marca.valor / topo * 0.88 } as CSSProperties} />}
      {itens.map((i) => (
        <li key={i.nome} title={i.nota}>
          <div><strong>{i.rotulo}</strong><span className={i.destaque ? "destaque" : i.parcial ? "parcial" : undefined} style={{ height: `${(i.valor / topo) * 88}%` }} /></div>
          <span>{i.nome}</span>
        </li>
      ))}
    </ul>
  );
}
