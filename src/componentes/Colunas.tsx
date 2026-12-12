export type Coluna = { nome: string; valor: number; rotulo: string; destaque?: boolean; parcial?: boolean };

/** Gráfico de colunas com o valor escrito em cada uma. A escala começa em zero; `parcial` marca período incompleto. */
export function Colunas({ itens, maximo, titulo }: { itens: Coluna[]; maximo?: number; titulo: string }) {
  const topo = maximo ?? Math.max(...itens.map((i) => i.valor));
  return (
    <ul className="colunas" aria-label={titulo}>
      {itens.map((i) => (
        <li key={i.nome}>
          <div><strong>{i.rotulo}</strong><span className={i.destaque ? "destaque" : i.parcial ? "parcial" : undefined} style={{ height: `${(i.valor / topo) * 88}%` }} /></div>
          <span>{i.nome}</span>
        </li>
      ))}
    </ul>
  );
}
