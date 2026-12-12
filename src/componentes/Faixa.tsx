export type Indicador = { nome: string; valor: string; apoio: string };

/** Linha de números no topo da tela. */
export function Faixa({ itens }: { itens: Indicador[] }) {
  return (
    <dl className="cartao faixa">
      {itens.map((i) => (
        <div key={i.nome}><dt>{i.nome}</dt><dd className="numero">{i.valor}</dd><dd className="apoio">{i.apoio}</dd></div>
      ))}
    </dl>
  );
}
