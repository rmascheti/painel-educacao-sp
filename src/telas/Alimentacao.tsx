import { BarrasHorizontais } from "../componentes/BarrasHorizontais";
import { Colunas } from "../componentes/Colunas";
import { Dica } from "../componentes/Dica";
import { Faixa } from "../componentes/Faixa";
import { dados, numero, porcento, reais } from "../dados";

const a = dados.alimentacao;
const MESES = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];
const milhoes = (n: number, casas = 1) => `${numero(n / 1e6, casas)} mi`;
const gasto = (ano: number) => { const g = a.gastos.find((x) => x.ano === ano)!; return g.merenda + g.leite; };

export function Alimentacao() {
  return (
    <>
      <h1>Alimentação</h1>
      <Faixa itens={[
        { nome: "Refeições por dia letivo", valor: milhoes(a.porDia), apoio: "de fev a nov de 2025" },
        { nome: "Refeições em 2025", valor: milhoes(a.total, 0), apoio: "refeições e lanches" },
        { nome: "Gasto em 2025", valor: reais(gasto(2025)), apoio: `${porcento((gasto(2025) / gasto(2024) - 1) * 100)} a mais que em 2024` },
      ]} />
      <div className="dupla">
        <section className="cartao">
          <h2>
            Refeições por dia letivo em 2025
            <Dica sobre="Refeições por dia letivo">
              Em milhões: refeições e lanches do mês divididos pelos dias letivos. Dezembro ficou fora porque a rede parceira informou só 10 dias.<br />
              Anos anteriores usam outra forma de contagem e não são comparáveis.
            </Dica>
          </h2>
          <p className="apoio">Em milhões</p>
          <Colunas titulo="Milhões de refeições por dia letivo" itens={a.meses.map((m) => ({ nome: MESES[m.mes - 1], valor: m.porDia, rotulo: numero(m.porDia / 1e6, 1) }))} />
        </section>
        <section className="cartao">
          <h2>
            Onde as refeições são servidas
            <Dica sobre="Onde as refeições são servidas">
              Parte das refeições de 2025. Na creche, a criança faz várias refeições por dia, o que aumenta o total. "Fundamental e outras" inclui EMEF, EMEFM, CIEJA, EMEBS e CMCT.
            </Dica>
          </h2>
          <BarrasHorizontais maximo={60} itens={a.tipos.map((t) => { const v = (t.total / a.total) * 100; return { nome: t.nome, valor: v, rotulo: v < 1 ? `${porcento(v, 1)}` : porcento(v) }; })} />
        </section>
      </div>
      <section className="cartao">
        <h2>
          Gasto com alimentação por ano
          <Dica sobre="Gasto com alimentação por ano">
            Valor entregue (liquidado) em alimentação escolar e no programa Leve Leite, em milhões de reais, sem correção pela inflação. 2026 vai até 19/11.
          </Dica>
        </h2>
        <p className="apoio">Em milhões de reais. 2026 até 19/11</p>
        <Colunas titulo="Gasto com alimentação por ano, em milhões de reais" itens={a.gastos.map((g) => ({ nome: String(g.ano), valor: g.merenda + g.leite, rotulo: numero(g.merenda + g.leite), parcial: g.ano === 2026 }))} />
      </section>
    </>
  );
}
