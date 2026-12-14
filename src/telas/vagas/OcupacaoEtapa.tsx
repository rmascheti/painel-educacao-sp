import { useState } from "react";
import { Caminho, type Nivel } from "../../componentes/Caminho";
import { Dica } from "../../componentes/Dica";
import { Legenda } from "../../componentes/Legenda";
import { ListaEscolas } from "../../componentes/ListaEscolas";
import { ordenar, TituloOrdenavel, type Ordem } from "../../componentes/Ordenacao";
import { contornoDistrito, contornoRegiao, Mapa, type Area } from "../../componentes/Mapa";
import { dados, numero, porcento } from "../../dados";
import { faixa, LEGENDA_OCUPACAO, FAIXAS_EXPLICADAS } from "../../dados/ocupacao";

type Etapa = (typeof dados.vagas.etapas)[number];
const DISTRITOS = dados.vagas.distritos as Record<string, { nome: string; dre: string }>;
const INATIVA = "#f1eced";

/** Mapa e lista da ocupação: cidade → região → distrito → escolas. */
export function OcupacaoEtapa({ etapa }: { etapa: Etapa }) {
  const [regiao, setRegiao] = useState<string>();
  const [distrito, setDistrito] = useState<string>();
  const [ordem, setOrdem] = useState<Ordem>({ coluna: "ocupacao", decrescente: true });

  const linhas = (regiao
    ? etapa.distritos.filter((d) => DISTRITOS[d.id].dre === regiao).map((d) => ({ ...d, id: String(d.id), nome: DISTRITOS[d.id].nome }))
    : etapa.regioes.map((r) => ({ ...r, id: r.nome }))
  ).map((r) => ({ ...r, livres: r.vagas - r.matriculas })).sort((a, b) => b.ocupacao - a.ocupacao || a.livres - b.livres);

  const abrir = (id: string) => (regiao ? setDistrito(id) : setRegiao(id));
  const anteriores: Nivel[] = [];
  if (regiao) anteriores.push({ nome: "Todas as regiões", abrir: () => { setDistrito(undefined); setRegiao(undefined); } });
  if (regiao && distrito) anteriores.push({ nome: regiao, abrir: () => setDistrito(undefined) });

  const daRegiao = Object.keys(DISTRITOS).filter((id) => DISTRITOS[id].dre === regiao);
  const ativas: Area[] = linhas.map((r) => ({
    id: r.id, nome: r.nome, cor: faixa(r.ocupacao).cor,
    d: regiao ? contornoDistrito(r.id) : contornoRegiao(r.id),
    detalhe: `${porcento(r.ocupacao, 1)} · ${numero(r.livres)} vagas livres`,
  }));
  const comTurma = new Set(linhas.map((r) => r.id));
  const inativas: Area[] = regiao
    ? Object.keys(DISTRITOS).filter((id) => !comTurma.has(id)).map((id) => ({ id, nome: "", detalhe: "", d: contornoDistrito(id), cor: INATIVA, inativa: true }))
    : [];

  return (
    <section className="cartao">
      <h2>
        Ocupação por região: {etapa.nome}
        <Dica
          sobre="Ocupação por região"
          resumo="Quanto das vagas abertas está ocupado."
          itens={FAIXAS_EXPLICADAS}
          nota="Clique na região para ver distritos e escolas."
          dados="jun/26"
        />
      </h2>
      <div className="lado">
        <div>
          <Mapa
            titulo={`Ocupação das vagas: ${etapa.nome}`}
            areas={[...inativas, ...ativas]} foco={regiao ? daRegiao.map(contornoDistrito) : undefined}
            selecionada={distrito} aoClicar={abrir} voltar={anteriores.at(-1)}
          />
          <Legenda itens={LEGENDA_OCUPACAO} />
        </div>
        <div className="lista">
          {regiao && <Caminho anteriores={anteriores} atual={distrito ? DISTRITOS[distrito].nome : regiao} />}
          <div className="rolavel">
            {distrito ? <ListaEscolas etapa={etapa.id} distrito={Number(distrito)} ordem={ordem} aoOrdenar={setOrdem} /> : (
              <table>
                <thead>
                  <tr>
                    {!regiao && <th>#</th>}
                    <TituloOrdenavel coluna="nome" nome={regiao ? "Distrito" : "Região (DRE)"} ordem={ordem} aoMudar={setOrdem} />
                    <TituloOrdenavel coluna="ocupacao" nome="Ocupação" numerica ordem={ordem} aoMudar={setOrdem} />
                    <TituloOrdenavel coluna="livres" nome="Vagas livres" numerica ordem={ordem} aoMudar={setOrdem} />
                  </tr>
                </thead>
                <tbody>
                  {ordenar(linhas, ordem).map((r, i) => (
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
