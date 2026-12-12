import { useState } from "react";
import { BarraOrcamento, LEGENDA_ORCAMENTO } from "../../componentes/BarraOrcamento";
import { Colunas } from "../../componentes/Colunas";
import { Dica } from "../../componentes/Dica";
import { Escolha } from "../../componentes/Escolha";
import { Faixa } from "../../componentes/Faixa";
import { Legenda } from "../../componentes/Legenda";
import { dados, porcento, reais, variacao } from "../../dados";
import { DESCRICAO } from "./Orcamento";

type Grupo = (typeof dados.orcamento.grupos)[number];
const MATRICULAS = dados.orcamento.matriculas as Record<string, number>;
const TODAS = "Todas", GERAL = "Sem etapa definida";

export function TipoGasto({ grupo }: { grupo: Grupo }) {
  const [etapa, setEtapa] = useState(TODAS);
  const nomeEtapa = (e: string) => (e === "Não se aplica" ? GERAL : e);
  const opcoes = [TODAS, ...new Set(grupo.projetos.map((p) => nomeEtapa(p.etapa)))];
  const projetos = grupo.projetos.filter((p) => etapa === TODAS || nomeEtapa(p.etapa) === etapa).slice(0, 8);
  const maior = projetos[0].orcado;
  const maiorEtapa = Math.max(...grupo.etapas.flatMap((e) => [e.inicial, e.atual]));
  return (
    <>
      <Faixa itens={[
        { nome: "Previsto para 2026", valor: reais(grupo.orcado), apoio: `em ${DESCRICAO[grupo.nome]}` },
        { nome: "Entregue", valor: reais(grupo.liquidado), apoio: `${porcento((grupo.liquidado / grupo.orcado) * 100)} do previsto` },
        { nome: "Congelado", valor: reais(grupo.congelado), apoio: `${porcento((grupo.congelado / grupo.orcado) * 100, grupo.congelado > 0 && grupo.congelado / grupo.orcado < 0.01 ? 1 : 0)} do previsto` },
      ]} />
      <section className="cartao">
        <div className="cabeca">
          <h2>
            Situação dos maiores gastos
            <Dica sobre="Situação dos maiores gastos">
              Até 8 projetos, do maior para o menor. O comprimento da barra é o valor previsto.<br />
              Entregue: serviço feito e conferido. Congelado: bloqueado pela Prefeitura.<br />Dados até 19/11/2026. Passe o mouse na barra para ver os valores.
            </Dica>
          </h2>
          <Escolha rotulo="Etapa" opcoes={opcoes} valor={etapa} aoMudar={setEtapa} />
        </div>
        <Legenda itens={LEGENDA_ORCAMENTO} />
        <div className="rolavel">
          <table className="projetos">
            <thead><tr><th>Projeto</th><th>Situação do dinheiro</th><th className="num">Previsto</th><th className="num">Entregue</th></tr></thead>
            <tbody>
              {projetos.map((p) => (
                <tr key={p.nome + p.etapa}>
                  <th scope="row" className="leve">{p.nome}</th><td><BarraOrcamento valores={p} maximo={maior} /></td>
                  <td className="num">{reais(p.orcado)}</td><td className="num"><strong>{porcento((p.liquidado / p.orcado) * 100)}</strong></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      <div className="dupla">
        <section className="cartao">
          <h2>
            Entregue em cada ano
            <Dica sobre="Entregue em cada ano">Parte do valor previsto que foi entregue. 2026 ainda não fechou e vai até 19/11: não compare com os anos anteriores.</Dica>
          </h2>
          <p className="apoio">2026 até 19/11</p>
          <Colunas titulo="Porcentagem entregue por ano" maximo={100} itens={grupo.anos.map((a) => ({ nome: String(a.ano), valor: a.valor, rotulo: porcento(a.valor), destaque: a.ano === 2026 && grupo.nome === "Investimentos", parcial: a.ano === 2026 }))} />
        </section>
        <section className="cartao">
          <h2>
            Mudança no previsto de 2026
            <Dica sobre="Mudança no previsto de 2026">
              Inicial: previsto no começo do ano. Atual: previsto em 19/11/2026. Matrículas de dez/24 a dez/25.<br />Os dois números lado a lado não provam que um causou o outro.
            </Dica>
          </h2>
          {grupo.etapas.map((e) => {
            const v = (e.atual / e.inicial - 1) * 100;
            return (
              <div key={e.nome} className="previsto">
                <p><strong>{e.nome}</strong><strong>{v > 0 && "+"}{porcento(v)}</strong></p>
                {([["Inicial", e.inicial], ["Atual", e.atual]] as const).map(([nome, valor]) => (
                  <div key={nome}><span className="apoio">{nome}</span><span className={`barra ${nome === "Atual" ? "livres" : ""}`} style={{ width: `${(valor / maiorEtapa) * 58}%` }} /><strong>{reais(valor)}</strong></div>
                ))}
                <p className="apoio">Matrículas: {variacao(MATRICULAS[e.nome])} em 1 ano</p>
              </div>
            );
          })}
        </section>
      </div>
    </>
  );
}
