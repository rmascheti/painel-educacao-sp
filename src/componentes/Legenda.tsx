export function Legenda({ itens }: { itens: { nome: string; cores: string[] }[] }) {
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
