import type { ReactNode } from "react";
import { DISTRITOS, numero, porcento } from "../dados";
import { tom, TONS_COMPARACAO } from "../dados/comparacao";
import { Caminho, type Nivel } from "./Caminho";
import { Legenda } from "./Legenda";
import { contornoDistrito, contornoRegiao, Mapa, type Area } from "./Mapa";

/** Onde a pessoa está: cidade (vazio), região ou distrito. */
export type Local = { regiao?: string; distrito?: string };
type Contagem = { parte: number; todo: number };
type Props = {
  titulo: string; media: number; legenda: string; colunas: [parte: string, valor: string];
  regioes: (Contagem & { nome: string })[]; distritos: (Contagem & { id: number })[];
  /** Conteúdo do quadro quando há um distrito aberto. */
  escolas: (distrito: number) => ReactNode;
  local: Local; aoMudar: (l: Local) => void;
};

/** Mapa e quadro comparados com a média da cidade: cidade → região → distrito → escolas. */
export function MapaNiveis({ titulo, media, legenda, colunas, regioes, distritos, escolas, local, aoMudar }: Props) {
  const { regiao, distrito } = local;
  const linhas = (regiao
    ? distritos.filter((d) => DISTRITOS[d.id].dre === regiao).map((d) => ({ ...d, id: String(d.id), nome: DISTRITOS[d.id].nome }))
    : regioes.map((r) => ({ ...r, id: r.nome }))
  ).map((l) => ({ ...l, valor: (l.parte / l.todo) * 100 })).sort((a, b) => b.valor - a.valor || b.parte - a.parte);

  const abrir = (id: string) => aoMudar(regiao ? { regiao, distrito: id } : { regiao: id });
  const anteriores: Nivel[] = [];
  if (regiao) anteriores.push({ nome: "Todas as regiões", abrir: () => aoMudar({}) });
  if (regiao && distrito) anteriores.push({ nome: regiao, abrir: () => aoMudar({ regiao }) });

  const ativas: Area[] = linhas.map((l) => ({
    id: l.id, nome: l.nome, cor: tom(l.valor, media), d: regiao ? contornoDistrito(l.id) : contornoRegiao(l.id),
    detalhe: `${porcento(l.valor, 1)} · ${numero(l.parte)} de ${numero(l.todo)}`,
  }));
  const comDados = new Set(linhas.map((l) => l.id));
  const inativas: Area[] = regiao
    ? Object.keys(DISTRITOS).filter((id) => !comDados.has(id)).map((id) => ({ id, nome: "", detalhe: "", d: contornoDistrito(id), cor: "#f1eced", inativa: true }))
    : [];
  const foco = regiao ? Object.keys(DISTRITOS).filter((id) => DISTRITOS[id].dre === regiao).map(contornoDistrito) : undefined;

  return (
    <div className="lado">
      <div>
        <Mapa titulo={titulo} areas={[...inativas, ...ativas]} foco={foco} selecionada={distrito} aoClicar={abrir} voltar={anteriores.at(-1)} />
        <Legenda itens={[{ nome: legenda, cores: TONS_COMPARACAO }]} />
      </div>
      <div className="lista">
        {regiao && <Caminho anteriores={anteriores} atual={distrito ? DISTRITOS[distrito].nome : regiao} />}
        <div className="rolavel">
          {distrito ? escolas(Number(distrito)) : (
            <table>
              <thead><tr>{!regiao && <th>#</th>}<th>{regiao ? "Distrito" : "Região (DRE)"}</th><th className="num">{colunas[0]}</th><th className="num">{colunas[1]}</th></tr></thead>
              <tbody>
                {linhas.map((l, i) => (
                  <tr key={l.id} className="clicavel" onClick={() => abrir(l.id)}>
                    {!regiao && <td>{i + 1}</td>}
                    <td><i className="amostra" style={{ background: tom(l.valor, media) }} /><button type="button">{l.nome}</button></td>
                    <td className="num">{numero(l.parte)} de {numero(l.todo)}</td><td className="num"><strong>{porcento(l.valor, 1)}</strong></td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
