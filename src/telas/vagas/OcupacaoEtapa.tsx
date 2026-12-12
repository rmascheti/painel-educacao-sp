import { useState } from "react";
import { Caminho, type Nivel } from "../../componentes/Caminho";
import { Dica } from "../../componentes/Dica";
import { Legenda } from "../../componentes/Legenda";
import { ListaEscolas } from "../../componentes/ListaEscolas";
import { contornoDistrito, contornoRegiao, Mapa, type Area } from "../../componentes/Mapa";
import { dados, numero, porcento } from "../../dados";
import { faixa, LEGENDA_OCUPACAO, TEXTO_FAIXAS } from "../../dados/ocupacao";

type Etapa = (typeof dados.vagas.etapas)[number];
const DISTRITOS = dados.vagas.distritos as Record<string, { nome: string; dre: string }>;
const INATIVA = "#f1eced";

/** Mapa e lista da ocupação: cidade → região → distrito → escolas. */
export function OcupacaoEtapa({ etapa }: { etapa: Etapa }) {
  const [regiao, setRegiao] = useState<string>();
  const [distrito, setDistrito] = useState<string>();

  const linhas = (regiao
    ? etapa.distritos.filter((d) => DISTRITOS[d.id].dre === regiao).map((d) => ({ ...d, id: String(d.id), nome: DISTRITOS[d.id].nome }))
    : etapa.regioes.map((r) => ({ ...r, id: r.nome }))
  ).map((r) => ({ ...r, livres: r.vagas - r.matriculas })).sort((a, b) => b.ocupacao - a.ocupacao || a.livres - b.livres);

  const abrir = (id: string) => (regiao ? setDistrito(id) : setRegiao(id));
  const anteriores: Nivel[] = [];
  if (regiao) anteriores.push({ nome: "Todas as regiões", abrir: () => { setDistrito(undefined); setRegiao(undefined); } });
  if (regiao && distrito) anteriores.push({ nome: regiao, abrir: () => setDistrito(undefined) });

  const daRegiao = Object.keys(DISTRITOS).filter((id) => DISTRITOS[id].dre === regiao);
  const ativas: Area[] = linhas.map((r, i) => ({
    id: r.id, nome: r.nome, cor: faixa(r.ocupacao).cor,
    d: regiao ? contornoDistrito(r.id) : contornoRegiao(r.id).d,
    detalhe: `${porcento(r.ocupacao, 1)} · ${numero(r.livres)} vagas livres`,
    ...(!regiao && { numero: i + 1, centro: contornoRegiao(r.id).centro, numeroClaro: r.ocupacao >= 99 }),
  }));
  const comTurma = new Set(linhas.map((r) => r.id));
  const inativas: Area[] = regiao
    ? Object.keys(DISTRITOS).filter((id) => !comTurma.has(id)).map((id) => ({ id, nome: "", detalhe: "", d: contornoDistrito(id), cor: INATIVA, inativa: true }))
    : [];

  return (
    <section className="cartao">
      <h2>
        Ocupação por região: {etapa.nome}
        <Dica sobre="Ocupação por região">
          {TEXTO_FAIXAS}<br />Dados de jun/26.{etapa.id !== "CRECHE" && " Sem fila de espera registrada em ago/26."}<br />Clique em uma região para ver os distritos, e em um distrito para ver as escolas.
        </Dica>
      </h2>
      <div className="lado">
        <div>
          <Mapa
            titulo={`Ocupação das vagas: ${etapa.nome}. Os números seguem a lista.`}
            areas={[...inativas, ...ativas]} foco={regiao ? daRegiao.map(contornoDistrito) : undefined}
            selecionada={distrito} aoClicar={abrir} voltar={anteriores.at(-1)}
          />
          <Legenda itens={LEGENDA_OCUPACAO} />
        </div>
        <div className="lista">
          {regiao && <Caminho anteriores={anteriores} atual={distrito ? DISTRITOS[distrito].nome : regiao} />}
          <div className="rolavel">
            {distrito ? <ListaEscolas etapa={etapa.id} distrito={Number(distrito)} ordem="ocupacao" /> : (
              <table>
                <thead><tr>{!regiao && <th>#</th>}<th>{regiao ? "Distrito" : "Região (DRE)"}</th><th className="num">Ocupação</th><th className="num">Vagas livres</th></tr></thead>
                <tbody>
                  {linhas.map((r, i) => (
                    <tr key={r.id} className="clicavel" onClick={() => abrir(r.id)}>
                      {!regiao && <td>{i + 1}</td>}
                      <td><i className="amostra" style={{ background: faixa(r.ocupacao).cor }} /><button type="button">{r.nome}</button></td>
                      <td className="num"><strong>{porcento(r.ocupacao, 1)}</strong></td><td className="num">{numero(r.livres)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
