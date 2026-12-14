import { useState } from "react";
import { ordenar, TituloOrdenavel, type Ordem } from "../../componentes/Ordenacao";
import { numero } from "../../dados";
import { useEspacos } from "./useEspacos";

/** Todas as unidades analisadas do distrito: primeiro as que não têm o espaço no cadastro. */
export function EscolasDoDistrito({ etapa, indice, distrito }: { etapa: string; indice: number; distrito: number }) {
  const { conteudo, falhou } = useEspacos();
  const [ordem, setOrdem] = useState<Ordem>({ coluna: "sem", decrescente: true });
  if (falhou) return <p className="apoio">Não foi possível carregar as escolas. Recarregue a página.</p>;
  if (!conteudo) return <p className="apoio">Carregando escolas...</p>;
  const linhas = conteudo[etapa].filter((l) => l[1] === distrito).map(([nome, , alunos, faltam]) => ({ nome, alunos, sem: faltam.includes(indice) }))
    .sort((a, b) => Number(b.sem) - Number(a.sem) || b.alunos - a.alunos);
  return (
    <table>
      <thead><tr>
        <TituloOrdenavel coluna="nome" nome="Escola" ordem={ordem} aoMudar={setOrdem} />
        <TituloOrdenavel coluna="alunos" nome="Alunos" numerica ordem={ordem} aoMudar={setOrdem} />
        <TituloOrdenavel coluna="sem" nome="No cadastro" numerica ordem={ordem} aoMudar={setOrdem} />
      </tr></thead>
      <tbody>
        {ordenar(linhas, ordem).map((l, i) => (
          <tr key={i}>
            <td className="quebra">{l.nome}</td><td className="num">{numero(l.alunos)}</td>
            <td className="num">{l.sem ? <span className="alerta">Não tem</span> : <span className="apoio">Tem</span>}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
