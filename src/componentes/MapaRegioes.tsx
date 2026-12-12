import { porcento } from "../dados";
import { tom, TONS_COMPARACAO } from "../dados/comparacao";
import { Legenda } from "./Legenda";
import { contornoRegiao, Mapa } from "./Mapa";

export type LinhaRegiao = { nome: string; parte: number; todo: number };
type Props = {
  titulo: string; linhas: LinhaRegiao[]; media: number; legenda: string; colunas: [parte: string, valor: string];
  selecionada?: string; aoSelecionar?: (nome?: string) => void;
};

/** Mapa das 13 regiões com a lista ao lado, comparadas com a média da cidade. */
export function MapaRegioes({ titulo, linhas, media, legenda, colunas, selecionada, aoSelecionar }: Props) {
  const ordem = linhas.map((l) => ({ ...l, valor: (l.parte / l.todo) * 100 })).sort((a, b) => b.valor - a.valor || b.parte - a.parte);
  const alternar = aoSelecionar && ((nome: string) => aoSelecionar(nome === selecionada ? undefined : nome));
  return (
    <div className="lado">
      <div>
        <Mapa
          titulo={`${titulo}. Os números seguem a lista.`} selecionada={selecionada} aoClicar={alternar}
          voltar={selecionada && aoSelecionar ? { nome: "Todas as regiões", abrir: () => aoSelecionar(undefined) } : undefined}
          areas={ordem.map((l, i) => {
            const cor = tom(l.valor, media);
            return {
              id: l.nome, nome: l.nome, cor, ...contornoRegiao(l.nome), numero: i + 1, numeroClaro: cor === TONS_COMPARACAO.at(-1),
              detalhe: `${porcento(l.valor, 1)} · ${l.parte.toLocaleString("pt-BR")} de ${l.todo.toLocaleString("pt-BR")}`,
            };
          })}
        />
        <Legenda itens={[{ nome: legenda, cores: TONS_COMPARACAO }]} />
      </div>
      <div className="lista">
        <div className="rolavel">
          <table>
            <thead><tr><th>#</th><th>Região (DRE)</th><th className="num">{colunas[0]}</th><th className="num">{colunas[1]}</th></tr></thead>
            <tbody>
              {ordem.map((l, i) => (
                <tr key={l.nome} className={[alternar && "clicavel", l.nome === selecionada && "escolhida"].filter(Boolean).join(" ")} onClick={() => alternar?.(l.nome)}>
                  <td>{i + 1}</td>
                  <td><i className="amostra" style={{ background: tom(l.valor, media) }} />{alternar ? <button type="button" aria-pressed={l.nome === selecionada}>{l.nome}</button> : l.nome}</td>
                  <td className="num">{l.parte.toLocaleString("pt-BR")} de {l.todo.toLocaleString("pt-BR")}</td>
                  <td className="num"><strong>{porcento(l.valor, 1)}</strong></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
