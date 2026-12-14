import { useState } from "react";
import { Dica } from "../../componentes/Dica";
import { numero } from "../../dados";
import { useArquivo } from "../../dados/useArquivo";

type Linha = [nome: string, regiao: string, alunos: number, faltam: number[]];
type Props = { etapa: string; espacos: string[]; indice: number; regiao?: string; limpar: () => void };
const importar = () => import("../../dados/espacos.json");
const POR_VEZ = 12;

export function EscolasSemEspaco({ etapa, espacos, indice, regiao, limpar }: Props) {
  const { conteudo, falhou } = useArquivo<Record<string, Linha[]>>(importar);
  const [limite, setLimite] = useState(POR_VEZ);
  const linhas = conteudo?.[etapa].filter((l) => l[3].includes(indice) && (!regiao || l[1] === regiao));
  return (
    <section className="cartao">
      <div className="cabeca filtravel">
        <h2>
          Escolas sem {espacos[indice].toLowerCase()}, das maiores para as menores
          <Dica
            sobre="Escolas sem o espaço"
            resumo="Escolas ordenadas pelo número de alunos da etapa."
            atencao="Confirme com a escola antes de decidir: o espaço pode existir e não estar no cadastro."
            dados="espaços de set/26; alunos de jun/26"
          />
        </h2>
        {regiao && <button type="button" className="botao" onClick={limpar}>{regiao} ✕<span className="so-leitor"> remover filtro</span></button>}
      </div>
      {falhou && <p className="apoio">Não foi possível carregar as escolas. Recarregue a página.</p>}
      {!linhas && !falhou && <p className="apoio">Carregando escolas…</p>}
      {linhas && (
        <>
          <div className="rolavel reserva-12">
            <table>
              <thead><tr><th>#</th><th>Escola</th><th>Região (DRE)</th><th className="num">Alunos</th><th className="folga">Também falta</th></tr></thead>
              <tbody>
                {linhas.slice(0, limite).map(([nome, dre, alunos, faltam], i) => (
                  <tr key={i}>
                    <td>{i + 1}</td><th scope="row" className="leve">{nome}</th><td>{dre}</td><td className="num"><strong>{numero(alunos)}</strong></td>
                    <td className="folga">{faltam.filter((f) => f !== indice).map((f) => espacos[f]).join(", ") || "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mais">
            <span className="apoio">{linhas.length ? `1 a ${Math.min(limite, linhas.length)} de ${numero(linhas.length)}` : "Nenhuma escola nesta região"}</span>
            {limite < linhas.length && <button type="button" className="botao" onClick={() => setLimite(limite + POR_VEZ * 2)}>Mostrar mais</button>}
          </p>
        </>
      )}
    </section>
  );
}
