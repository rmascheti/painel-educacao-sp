import { numero, porcento } from "../dados";
import { useEscolas } from "../dados/escolas";
import { ordenar, TituloOrdenavel, type Ordem } from "./Ordenacao";

type Props = { etapa: string; distrito: number; ordem: Ordem; aoOrdenar: (o: Ordem) => void };

export function ListaEscolas({ etapa, distrito, ordem, aoOrdenar }: Props) {
  const { escolas, falhou } = useEscolas(etapa, distrito);
  if (falhou) return <p className="apoio">Não foi possível carregar as escolas. Recarregue a página.</p>;
  if (!escolas) return <p className="apoio">Carregando escolas...</p>;
  const linhas = ordenar(escolas
    .map((e) => ({ ...e, livres: e.vagas - e.matriculas, ocupacao: (e.matriculas / e.vagas) * 100 }))
    .sort((a, b) => b.matriculas - a.matriculas), ordem);
  return (
    <table>
      <thead>
        <tr>
          <TituloOrdenavel coluna="nome" nome="Escola" ordem={ordem} aoMudar={aoOrdenar} />
          <TituloOrdenavel coluna="matriculas" nome="Matrículas" numerica ordem={ordem} aoMudar={aoOrdenar} />
          <TituloOrdenavel coluna="ocupacao" nome="Ocupação" numerica ordem={ordem} aoMudar={aoOrdenar} />
          <TituloOrdenavel coluna="livres" nome="Vagas livres" numerica ordem={ordem} aoMudar={aoOrdenar} />
        </tr>
      </thead>
      <tbody>
        {linhas.map((e, i) => (
          <tr key={i}><td className="quebra">{e.nome}</td><td className="num">{numero(e.matriculas)}</td><td className="num"><strong>{porcento(e.ocupacao, 1)}</strong></td><td className="num">{numero(e.livres)}</td></tr>
        ))}
      </tbody>
    </table>
  );
}
