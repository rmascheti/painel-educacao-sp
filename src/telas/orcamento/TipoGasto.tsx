import { useState } from "react";
import { BarraOrcamento, LEGENDA_ORCAMENTO, SITUACOES_EXPLICADAS } from "../../componentes/BarraOrcamento";
import { Colunas } from "../../componentes/Colunas";
import { Dica } from "../../componentes/Dica";
import { Escolha } from "../../componentes/Escolha";
import { Faixa } from "../../componentes/Faixa";
import { COR_AZUL, COR_BARRA, COR_DESTAQUE, Legenda } from "../../componentes/Legenda";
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
            <Dica
              sobre="Situação dos maiores gastos"
              resumo="Até 8 projetos. Quanto maior a barra, maior o valor previsto."
              itens={SITUACOES_EXPLICADAS}
              nota="Passe o mouse na barra para ver os valores."
              dados="até 19/11/2026"
            />
          </h2>
          <Escolha rotulo="Etapa" opcoes={opcoes} valor={etapa} aoMudar={setEtapa} />
        </div>
        <Legenda itens={LEGENDA_ORCAMENTO} />
        <div className="rolavel reserva-8">
          <table className="projetos">
            <thead><tr><th>Projeto</th><th>Situação do dinheiro</th><th className="num">Previsto</th><th className="num">Taxa de entrega</th></tr></thead>
            <tbody>
              {projetos.map((p) => (
                <tr key={p.nome + p.etapa}>
                  <th scope="row" className="leve" title={p.nome}>{p.nome}</th><td><BarraOrcamento valores={p} maximo={maior} /></td>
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
            Taxa de entrega por ano
            <Dica
              sobre="Taxa de entrega por ano"
              resumo="Parte do valor previsto que foi entregue."
            />
          </h2>
          <Legenda itens={[
            { nome: "Ano completo", cores: [COR_BARRA] },
            { nome: "2026, até 19/11", cores: [COR_DESTAQUE], parcial: grupo.nome !== "Investimentos" },
          ]} />
          <Colunas titulo="Taxa de entrega por ano" maximo={100} itens={grupo.anos.map((a) => ({ nome: String(a.ano), valor: a.valor, rotulo: porcento(a.valor), destaque: a.ano === 2026 && grupo.nome === "Investimentos", parcial: a.ano === 2026 }))} />
        </section>
        <section className="cartao">
          <h2>
            Mudança no previsto de 2026
            <Dica
              sobre="Mudança no previsto de 2026"
              resumo="Como o valor previsto mudou durante o ano."
              itens={[{ termo: "Inicial", texto: "previsto no começo de 2026" }, { termo: "Atual", texto: "previsto em 19/11/2026" }]}
              dados="matrículas de dez/24 a dez/25"
            />
          </h2>
          <Legenda itens={[{ nome: "Previsto inicial", cores: [COR_BARRA] }, { nome: "Previsto atual", cores: [COR_AZUL] }]} />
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
