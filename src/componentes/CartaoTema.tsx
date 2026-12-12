export type Barra = { nome: string; valor: number; rotulo: string; destaque?: boolean };

type Props = {
  titulo: string; href: string; numero: string; legenda: string;
  subtitulo: string; maximo: number; barras: Barra[];
};

/** Resumo de um tema: um número, uma lista de barras e o link para a tela completa. */
export function CartaoTema({ titulo, href, numero, legenda, subtitulo, maximo, barras }: Props) {
  return (
    <a className="cartao tema" href={href}>
      <h2>{titulo}</h2>
      <p className="numero">{numero}</p>
      <p className="apoio">{legenda}</p>
      <h3>{subtitulo}</h3>
      <ul>
        {barras.map((b) => (
          <li key={b.nome}>
            <span>{b.nome}</span>
            <span className="trilha" aria-hidden="true">
              <span className={b.destaque ? "barra destaque" : "barra"} style={{ width: `${(b.valor / maximo) * 100}%` }} />
            </span>
            <strong>{b.rotulo}</strong>
          </li>
        ))}
      </ul>
    </a>
  );
}
