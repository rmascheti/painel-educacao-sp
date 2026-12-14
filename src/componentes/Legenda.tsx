/** `parcial`: quadrinho tracejado, igual às colunas de período incompleto. */
export type ItemLegenda = { nome: string; cores?: string[]; parcial?: boolean };

/** Cores das barras e colunas, as mesmas de estilo.css. */
export const COR_BARRA = "#bdb5b6", COR_DESTAQUE = "#e30513", COR_AZUL = "#0897bb";

export function Legenda({ itens }: { itens: ItemLegenda[] }) {
  return (
    <ul className="legenda">
      {itens.map((i) => (
        <li key={i.nome}>
          <span aria-hidden="true">{i.parcial ? <i className="parcial" /> : i.cores?.map((c) => <i key={c} style={{ background: c }} />)}</span>{i.nome}
        </li>
      ))}
    </ul>
  );
}
