import { useState } from "react";
import { ordenar, TituloOrdenavel, type Ordem } from "../../componentes/Ordenacao";
import { numero, porcento } from "../../dados";
import { corDaMeta, META_SEM_EFETIVO } from "../../dados/meta";
import { useArquivo } from "../../dados/useArquivo";

/** `com60` nulo: 0 a 2 professores, sem o número exato para não indicar a idade de ninguém. */
type Linha = [nome: string, distrito: number, efetivos: number, com60: number | null, semEfetivo: number];
const importar = () => import("../../dados/professores.json");

/** Escolas do distrito. Por idade, da maior quantidade para a menor; por vínculo, da maior taxa para a menor. */
export function Escolas({ distrito, ver }: { distrito: number; ver: "com60" | "semEfetivo" }) {
  const { conteudo, falhou } = useArquivo<Linha[]>(importar);
  const [ordem, setOrdem] = useState<Ordem>({ coluna: ver === "com60" ? "com60" : "valor", decrescente: true });
  if (falhou) return <p className="apoio">Não foi possível carregar as escolas. Recarregue a página.</p>;
  if (!conteudo) return <p className="apoio">Carregando escolas...</p>;
  const escolas = conteudo.filter((l) => l[1] === distrito);

  if (ver === "com60") {
    const linhas = escolas.filter((l) => l[2] > 0).sort((a, b) => (b[3] ?? 0) - (a[3] ?? 0) || a[0].localeCompare(b[0]))
      .map(([nome, , efetivos, com60]) => ({ nome, efetivos, com60 }));
    return (
      <table>
        <thead><tr>
          <TituloOrdenavel coluna="nome" nome="Escola" ordem={ordem} aoMudar={setOrdem} />
          <TituloOrdenavel coluna="com60" nome="60 ou mais" numerica ordem={ordem} aoMudar={setOrdem} />
          <TituloOrdenavel coluna="efetivos" nome="Efetivos" numerica ordem={ordem} aoMudar={setOrdem} />
        </tr></thead>
        <tbody>
          {ordenar(linhas, ordem).map(({ nome, efetivos, com60 }, i) => (
            <tr key={i}><td className="quebra">{nome}</td><td className="num"><strong>{com60 ?? "até 2"}</strong></td><td className="num">{numero(efetivos)}</td></tr>
          ))}
        </tbody>
      </table>
    );
  }
  const linhas = escolas.map(([nome, , efetivos, , sem]) => ({ nome, sem, todo: efetivos + sem, valor: (sem / (efetivos + sem)) * 100 }))
    .sort((a, b) => b.valor - a.valor || b.sem - a.sem || a.nome.localeCompare(b.nome));
  return (
    <table>
      <thead><tr>
        <TituloOrdenavel coluna="nome" nome="Escola" ordem={ordem} aoMudar={setOrdem} />
        <TituloOrdenavel coluna="sem" nome="Sem efetivo" numerica ordem={ordem} aoMudar={setOrdem} />
        <TituloOrdenavel coluna="valor" nome="Taxa" numerica ordem={ordem} aoMudar={setOrdem} />
      </tr></thead>
      <tbody>
        {ordenar(linhas, ordem).map((l, i) => (
          <tr key={i}>
            <td className="quebra"><i className="amostra" style={{ background: corDaMeta(l.valor) }} />{l.nome}</td><td className="num">{numero(l.sem)} de {numero(l.todo)}</td>
            <td className="num"><strong className={l.valor > META_SEM_EFETIVO ? "acima" : undefined}>{porcento(l.valor, 1)}</strong></td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
