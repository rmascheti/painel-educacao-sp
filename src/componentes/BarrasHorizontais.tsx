export type Barra = { nome: string; valor: number; rotulo: string; destaque?: boolean };

/** Lista com o nome acima da barra e o valor à direita. */
export function BarrasHorizontais({ itens, maximo = 100 }: { itens: Barra[]; maximo?: number }) {
  return (
    <ul className="horizontais">
      {itens.map((i) => (
        <li key={i.nome}>
          <span>{i.nome}</span><strong>{i.rotulo}</strong>
          <span className="trilha" aria-hidden="true"><span className={i.destaque ? "barra destaque" : "barra"} style={{ width: `${(i.valor / maximo) * 100}%` }} /></span>
        </li>
      ))}
    </ul>
  );
}
