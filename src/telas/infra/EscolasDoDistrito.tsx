import { numero } from "../../dados";
import { useEspacos } from "./useEspacos";

/** Todas as unidades analisadas do distrito: primeiro as que não têm o espaço no cadastro. */
export function EscolasDoDistrito({ etapa, indice, distrito }: { etapa: string; indice: number; distrito: number }) {
  const { conteudo, falhou } = useEspacos();
  if (falhou) return <p className="apoio">Não foi possível carregar as escolas. Recarregue a página.</p>;
  if (!conteudo) return <p className="apoio">Carregando escolas…</p>;
  const linhas = conteudo[etapa].filter((l) => l[1] === distrito).map(([nome, , alunos, faltam]) => ({ nome, alunos, sem: faltam.includes(indice) }))
    .sort((a, b) => Number(b.sem) - Number(a.sem) || b.alunos - a.alunos);
  return (
    <table>
      <thead><tr><th>Escola</th><th className="num">Alunos</th><th className="num">No cadastro</th></tr></thead>
      <tbody>
        {linhas.map((l, i) => (
          <tr key={i}>
            <td className="quebra">{l.nome}</td><td className="num">{numero(l.alunos)}</td>
            <td className="num">{l.sem ? <span className="alerta">Não tem</span> : <span className="apoio">Tem</span>}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
