import { useState, type ReactNode } from "react";
import { DISTRITOS, numero, porcento } from "../dados";
import { Caminho, type Nivel } from "./Caminho";
import { Legenda, type ItemLegenda } from "./Legenda";
import { ordenar, TituloOrdenavel, type Ordem } from "./Ordenacao";
import { contornoDistrito, contornoRegiao, distritosSemDados, LISTRAS, Mapa, type Area } from "./Mapa";

/** Onde a pessoa está: cidade (vazio), região ou distrito. */
export type Local = { regiao?: string; distrito?: string };
type Contagem = { parte: number; todo: number };
type Props = {
  titulo: string; cor: (valor: number) => string; legenda: ItemLegenda[];
  /** Para os distritos sem o que o mapa mede: nome na legenda e motivo na dica. */
  semDados: { legenda: string; motivo: string }; colunas: [parte: string, valor: string];
  regioes: (Contagem & { nome: string })[]; distritos: (Contagem & { id: number })[];
  /** Conteúdo do quadro quando há um distrito aberto. */
  escolas: (distrito: number) => ReactNode;
  local: Local; aoMudar: (l: Local) => void;
};

/** Mapa e quadro com a proporção de cada lugar: cidade → região → distrito → escolas. */
export function MapaNiveis({ titulo, cor, legenda, semDados, colunas, regioes, distritos, escolas, local, aoMudar }: Props) {
  const { regiao, distrito } = local;
  const [ordem, setOrdem] = useState<Ordem>({ coluna: "valor", decrescente: true });
  const linhas = (regiao
    ? distritos.filter((d) => DISTRITOS[d.id].dre === regiao).map((d) => ({ ...d, id: String(d.id), nome: DISTRITOS[d.id].nome }))
    : regioes.map((r) => ({ ...r, id: r.nome }))
  ).map((l) => ({ ...l, valor: (l.parte / l.todo) * 100 })).sort((a, b) => b.valor - a.valor || b.parte - a.parte);

  const abrir = (id: string) => aoMudar(regiao ? { regiao, distrito: id } : { regiao: id });
  const anteriores: Nivel[] = [];
  if (regiao) anteriores.push({ nome: "Todas as regiões", abrir: () => aoMudar({}) });
  if (regiao && distrito) anteriores.push({ nome: regiao, abrir: () => aoMudar({ regiao }) });

  const ativas: Area[] = linhas.map((l) => ({
    id: l.id, nome: l.nome, cor: cor(l.valor), d: regiao ? contornoDistrito(l.id) : contornoRegiao(l.id),
    detalhe: `${porcento(l.valor, 1)} · ${numero(l.parte)} de ${numero(l.todo)}`,
  }));
  const vazios = regiao ? distritosSemDados(regiao, linhas.map((l) => l.id), semDados.motivo) : [];
  const foco = regiao ? Object.keys(DISTRITOS).filter((id) => DISTRITOS[id].dre === regiao).map(contornoDistrito) : undefined;

  return (
    <div className="lado">
      <div>
        <Mapa titulo={titulo} areas={[...vazios, ...ativas]} foco={foco} selecionada={distrito} aoClicar={abrir} voltar={anteriores.at(-1)} />
        <Legenda itens={vazios.some((a) => a.semDados) ? [...legenda, { nome: semDados.legenda, cores: [LISTRAS] }] : legenda} />
      </div>
      <div className="lista">
        {regiao && <Caminho anteriores={anteriores} atual={distrito ? DISTRITOS[distrito].nome : regiao} />}
        <div className="rolavel">
          {distrito ? escolas(Number(distrito)) : (
            <table>
              <thead><tr>{!regiao && <th>#</th>}
                <TituloOrdenavel coluna="nome" nome={regiao ? "Distrito" : "Região (DRE)"} ordem={ordem} aoMudar={setOrdem} />
                <TituloOrdenavel coluna="parte" nome={colunas[0]} numerica ordem={ordem} aoMudar={setOrdem} />
                <TituloOrdenavel coluna="valor" nome={colunas[1]} numerica ordem={ordem} aoMudar={setOrdem} />
              </tr></thead>
              <tbody>
                {ordenar(linhas, ordem).map((l, i) => (
                  <tr key={l.id} className="clicavel" onClick={() => abrir(l.id)}>
                    {!regiao && <td>{i + 1}</td>}
                    <td><i className="amostra" style={{ background: cor(l.valor) }} /><button type="button">{l.nome}</button></td>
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
