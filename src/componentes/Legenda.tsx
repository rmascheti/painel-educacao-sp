export type ItemLegenda = { nome: string; cores: string[] };

export function Legenda({ itens }: { itens: ItemLegenda[] }) {
  return (
    <ul className="legenda">
      {itens.map((i) => (
        <li key={i.nome}>
          <span aria-hidden="true">{i.cores.map((c) => <i key={c} style={{ background: c }} />)}</span>{i.nome}
        </li>
      ))}
    </ul>
  );
}
