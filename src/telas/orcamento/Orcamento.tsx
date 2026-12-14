import { Abas } from "../../componentes/Abas";
import { BarraOrcamento, LEGENDA_ORCAMENTO, SITUACOES_EXPLICADAS } from "../../componentes/BarraOrcamento";
import { Dica } from "../../componentes/Dica";
import { Faixa } from "../../componentes/Faixa";
import { Legenda } from "../../componentes/Legenda";
import { Fontes } from "../../componentes/Fontes";
import { dados, porcento, reais } from "../../dados";
import { TipoGasto } from "./TipoGasto";

const { total, grupos } = dados.orcamento;
const ABAS = [{ id: "todas", nome: "Todas" }, { id: "custeio", nome: "Custeio" }, { id: "pessoal", nome: "Pessoal" }, { id: "investimentos", nome: "Investimentos" }];
export const DESCRICAO: Record<string, string> = { Custeio: "contratos, merenda", Pessoal: "salários e encargos", Investimentos: "obras e equipamentos" };
const entregue = (v: { liquidado: number; orcado: number }) => (v.liquidado / v.orcado) * 100;
const investimentos = grupos.find((g) => g.nome === "Investimentos")!;

export function Orcamento({ aba }: { aba?: string }) {
  const i = Math.max(0, ABAS.findIndex((a) => a.id === aba));
  const grupo = grupos.find((g) => g.nome === ABAS[i].nome);
  return (
    <>
      <header className="cabeca"><h1>Orçamento</h1><Abas pagina="orcamento" abas={ABAS} atual={ABAS[i].id} /></header>
      {grupo ? <TipoGasto key={grupo.nome} grupo={grupo} /> : (
        <>
          <Faixa itens={[
            { nome: "Orçamento de 2026", valor: reais(total.orcado), apoio: "da Secretaria de Educação" },
            { nome: "Já entregue", valor: reais(total.liquidado), apoio: `${porcento(entregue(total))} do orçamento` },
            { nome: "Investimentos entregues", valor: reais(investimentos.liquidado), apoio: `${porcento(entregue(investimentos))} do previsto` },
          ]} />
          <section className="cartao">
            <div className="cabeca">
              <h2>
                Quanto do orçamento virou entrega
                <Dica
                  sobre="Quanto do orçamento virou entrega"
                  resumo="Em que situação está o dinheiro previsto para 2026."
                  itens={SITUACOES_EXPLICADAS}
                  atencao="Em pessoal, o que ainda não foi usado inclui as folhas do fim do ano e o 13º."
                  nota="O total inclui R$ 67 mi de inversões financeiras, fora do gráfico."
                />
              </h2>
              <p className="apoio">Até 19/11/2026</p>
            </div>
            <Legenda itens={LEGENDA_ORCAMENTO} />
            <ul className="gastos">
              {grupos.map((g) => (
                <li key={g.nome}>
                  <a href={`#orcamento/${g.nome.toLowerCase()}`}>
                    <div><h3>{g.nome}</h3><p className="apoio">{DESCRICAO[g.nome]}</p></div>
                    <BarraOrcamento valores={g} />
                    <div className="num"><p className="mudanca">{porcento(entregue(g))}</p><p className="apoio">de {reais(g.orcado)}</p></div>
                  </a>
                </li>
              ))}
            </ul>
          </section>
        </>
      )}
      <Fontes usadas={grupo ? ["orcamento", { fonte: "turmas", ate: "dez/25", atualizada: "26/01/2026" }] : ["orcamento"]} />
    </>
  );
}
