export type Indicador = { nome: string; valor: string; apoio: string; mudou?: boolean };

/** Linha de números no topo da tela. `mudou` realça por um instante o número alterado por um filtro. */
export function Faixa({ itens }: { itens: Indicador[] }) {
  return (
    <dl className="cartao faixa">
      {itens.map((i) => (
        <div key={i.nome + i.valor}><dt>{i.nome}</dt><dd className={i.mudou ? "numero mudou" : "numero"}>{i.valor}</dd><dd className="apoio">{i.apoio}</dd></div>
      ))}
    </dl>
  );
}
