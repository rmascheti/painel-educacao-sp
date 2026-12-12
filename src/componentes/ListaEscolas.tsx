import { numero, porcento } from "../dados";
import { useEscolas } from "../dados/escolas";

type Props = { etapa: string; distrito: number; ordem: "ocupacao" | "livres" };

export function ListaEscolas({ etapa, distrito, ordem }: Props) {
  const { escolas, falhou } = useEscolas(etapa, distrito);
  if (falhou) return <p className="apoio">Não foi possível carregar as escolas. Recarregue a página.</p>;
  if (!escolas) return <p className="apoio">Carregando escolas…</p>;
  const linhas = escolas
    .map((e) => ({ ...e, livres: e.vagas - e.matriculas, ocupacao: (e.matriculas / e.vagas) * 100 }))
    .sort((a, b) => (ordem === "livres" ? b.livres - a.livres : b.ocupacao - a.ocupacao) || b.matriculas - a.matriculas);
  return (
    <table>
      <thead><tr><th>Escola</th><th className="num">Ocupação</th><th className="num">Vagas livres</th></tr></thead>
      <tbody>
        {linhas.map((e, i) => (
          <tr key={i}><td className="quebra">{e.nome}</td><td className="num"><strong>{porcento(e.ocupacao, 1)}</strong></td><td className="num">{numero(e.livres)}</td></tr>
        ))}
      </tbody>
    </table>
  );
}
