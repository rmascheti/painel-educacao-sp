import { useState } from "react";
import { Dica } from "../../componentes/Dica";
import { DISTRITOS, numero } from "../../dados";
import type { Local } from "../../componentes/MapaNiveis";
import { useEspacos } from "./useEspacos";

type Props = { etapa: string; espacos: string[]; indice: number; mudou: boolean; local: Local; limpar: () => void };
const POR_VEZ = 12;

export function EscolasSemEspaco({ etapa, espacos, indice, mudou, local, limpar }: Props) {
  const { conteudo, falhou } = useEspacos();
  const [limite, setLimite] = useState(POR_VEZ);
  const linhas = conteudo?.[etapa].filter((l) => l[3].includes(indice) && (local.distrito ? l[1] === Number(local.distrito) : !local.regiao || DISTRITOS[l[1]].dre === local.regiao));
  const filtro = local.distrito ? DISTRITOS[local.distrito].nome : local.regiao;
  return (
    <section className="cartao">
      <div className="cabeca filtravel">
        <h2>
          <span>Escolas sem <em className={mudou ? "mudou" : undefined}>{espacos[indice].toLowerCase()}</em>, das maiores para as menores</span>
          <Dica
            sobre="Escolas sem o espaço"
            resumo="Escolas ordenadas pelo número de alunos da etapa."
            atencao="Confirme com a escola antes de decidir: o espaço pode existir e não estar no cadastro."
            dados="espaços de set/26; alunos de jun/26"
          />
        </h2>
        {filtro && <button type="button" className="botao" onClick={limpar}>{filtro} ✕<span className="so-leitor"> remover filtro</span></button>}
      </div>
      {falhou && <p className="apoio">Não foi possível carregar as escolas. Recarregue a página.</p>}
      {!linhas && !falhou && <p className="apoio">Carregando escolas…</p>}
      {linhas && (
        <>
          <div className="rolavel reserva-12">
            <table>
              <thead><tr><th>#</th><th>Escola</th><th>Região (DRE)</th><th>Distrito</th><th className="num">Alunos</th><th className="folga">Também falta</th></tr></thead>
              <tbody>
                {linhas.slice(0, limite).map(([nome, distrito, alunos, faltam], i) => (
                  <tr key={i}>
                    <td>{i + 1}</td><th scope="row" className="leve">{nome}</th><td>{DISTRITOS[distrito].dre}</td><td>{DISTRITOS[distrito].nome}</td><td className="num"><strong>{numero(alunos)}</strong></td>
                    <td className="folga">{faltam.filter((f) => f !== indice).map((f) => espacos[f]).join(", ") || "—"}</td>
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
