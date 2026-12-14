export type Ordem = { coluna: string; decrescente: boolean };

/** Ordena sem alterar a lista original. Empates mantêm a ordem recebida. */
export function ordenar<T extends object>(linhas: T[], { coluna, decrescente }: Ordem): T[] {
  const sinal = decrescente ? -1 : 1;
  return [...linhas].sort((a, b) => {
    const x = a[coluna as keyof T], y = b[coluna as keyof T];
    return sinal * (typeof x === "string" ? x.localeCompare(String(y), "pt-BR") : Number(x) - Number(y));
  });
}

type Props = { coluna: string; nome: string; numerica?: boolean; ordem: Ordem; aoMudar: (o: Ordem) => void };

/** Título de coluna clicável. O primeiro clique traz os maiores números, ou a ordem alfabética; o segundo inverte. */
export function TituloOrdenavel({ coluna, nome, numerica = false, ordem, aoMudar }: Props) {
  const ativa = ordem.coluna === coluna;
  const decrescente = ativa ? ordem.decrescente : numerica;
  return (
    <th className={numerica ? "num" : undefined} aria-sort={ativa ? (decrescente ? "descending" : "ascending") : undefined}>
      <button type="button" className={ativa ? "ordenar ativa" : "ordenar"} onClick={() => aoMudar({ coluna, decrescente: ativa ? !decrescente : numerica })}>
        {nome}
        <svg viewBox="0 0 12 12" aria-hidden="true"><path d={decrescente ? "M2.5 4.5 6 8l3.5-3.5" : "M2.5 7.5 6 4l3.5 3.5"} /></svg>
      </button>
    </th>
  );
}
