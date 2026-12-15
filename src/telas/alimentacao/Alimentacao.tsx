import { Faixa } from "../../componentes/Faixa";
import { Fontes } from "../../componentes/Fontes";
import { dados, numero, porcento, reais } from "../../dados";
import { DinheiroPnae } from "./DinheiroPnae";
import { PrecoRefeicao } from "./PrecoRefeicao";
import { RefeicoesCreche } from "./RefeicoesCreche";

const a = dados.alimentacao;
const pnae = a.pnae.at(-1)!;
const municipais = a.creches[0].meses;
/** Mínimo de refeições por dia na creche em tempo integral (Resolução FNDE 4/2026, art. 18). */
const MINIMO = 3;
const refeicao = [...a.precos[0].regioes].sort((x, y) => y.preco - x.preco);
const caro = refeicao[0], barato = refeicao.at(-1)!;

export function Alimentacao() {
  return (
    <>
      <h1>Alimentação</h1>
      <Faixa itens={[
        { nome: "Maior preço da refeição no fundamental", valor: `${numero(caro.preco / barato.preco, 1)} vezes o menor`, apoio: `${caro.nome} e ${barato.nome}` },
        { nome: "Creches municipais abaixo de 3 refeições", valor: `${municipais.filter((m) => m.valor < MINIMO).length} meses`, apoio: "de fev a dez de 2025" },
        { nome: "PNAE de 2026 ainda sem entrega", valor: reais(pnae.orcado - pnae.liquidado), apoio: `${porcento(100 - pnae.valor)} do previsto` },
      ]} />
      <PrecoRefeicao />
      <div className="dupla">
        <RefeicoesCreche minimo={MINIMO} />
        <DinheiroPnae />
      </div>
      <Fontes usadas={["precos", "refeicoes", "turmas", "orcamento"]} />
    </>
  );
}
