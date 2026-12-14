import { useState } from "react";
import { Dica } from "../../componentes/Dica";
import { DISTRITOS, numero } from "../../dados";
import type { Local } from "../../componentes/MapaNiveis";
import { ordenar, TituloOrdenavel, type Ordem } from "../../componentes/Ordenacao";
import { useEspacos } from "./useEspacos";

type Props = { etapa: string; espacos: string[]; indice: number; mudou: boolean; local: Local; limpar: () => void };
const POR_VEZ = 12;

export function EscolasSemEspaco({ etapa, espacos, indice, mudou, local, limpar }: Props) {
  const { conteudo, falhou } = useEspacos();
  const [limite, setLimite] = useState(POR_VEZ);
  const [ordem, setOrdem] = useState<Ordem>({ coluna: "alunos", decrescente: true });
  const linhas = conteudo?.[etapa].filter((l) => l[3].includes(indice) && (local.distrito ? l[1] === Number(local.distrito) : !local.regiao || DISTRITOS[l[1]].dre === local.regiao))
    .map(([nome, id, alunos, faltam]) => ({ nome, alunos, faltam, regiao: DISTRITOS[id].dre, distrito: DISTRITOS[id].nome }));
  const filtro = local.distrito ? DISTRITOS[local.distrito].nome : local.regiao;
  return (
    <section className="cartao">
      <div className="cabeca filtravel">
        <h2>
          <span>Escolas sem registro de <em className={mudou ? "mudou" : undefined}>{espacos[indice].toLowerCase()}</em></span>
          <Dica
            sobre="Escolas sem registro do espaço"
            resumo="Escolas em que o espaço não está no cadastro, com o número de alunos da etapa."
            dados="espaços de set/26; alunos de jun/26"
          />
        </h2>
        {filtro && <button type="button" className="botao" onClick={limpar}>{filtro} ✕<span className="so-leitor"> remover filtro</span></button>}
      </div>
      {falhou && <p className="apoio">Não foi possível carregar as escolas. Recarregue a página.</p>}
      {!linhas && !falhou && <p className="apoio">Carregando escolas...</p>}
      {linhas && (
        <>
          <div className="rolavel reserva-12">
            <table>
              <thead><tr><th>#</th>
                <TituloOrdenavel coluna="nome" nome="Escola" ordem={ordem} aoMudar={setOrdem} />
                <TituloOrdenavel coluna="regiao" nome="Região (DRE)" ordem={ordem} aoMudar={setOrdem} />
                <TituloOrdenavel coluna="distrito" nome="Distrito" ordem={ordem} aoMudar={setOrdem} />
                <TituloOrdenavel coluna="alunos" nome="Alunos" numerica ordem={ordem} aoMudar={setOrdem} />
                <th className="folga">Também sem registro</th>
              </tr></thead>
              <tbody>
                {ordenar(linhas, ordem).slice(0, limite).map(({ nome, regiao, distrito, alunos, faltam }, i) => (
                  <tr key={i}>
                    <td>{i + 1}</td><th scope="row" className="leve">{nome}</th><td>{regiao}</td><td>{distrito}</td><td className="num"><strong>{numero(alunos)}</strong></td>
                    <td className="folga">{faltam.filter((f) => f !== indice).map((f) => espacos[f]).join(", ") || "-"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mais">
            <span className="apoio">{linhas.length ? `1 a ${Math.min(limite, linhas.length)} de ${numero(linhas.length)}` : "Nenhuma escola aqui"}</span>
            {limite < linhas.length && <button type="button" className="botao" onClick={() => setLimite(limite + POR_VEZ * 2)}>Mostrar mais</button>}
          </p>
        </>
      )}
    </section>
  );
}
