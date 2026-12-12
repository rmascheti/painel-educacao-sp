import type { ReactNode } from "react";
import { CartaoTema } from "../componentes/CartaoTema";
import { Dica } from "../componentes/Dica";
import { dados, numero, porcento } from "../dados";

const { vagas, infra, orcamento, medias, regioes } = dados.visao;
const investimento = orcamento.entregue.find((g) => g.nome === "Investimentos")!;

function Celula({ alerta, children }: { alerta: boolean; children: ReactNode }) {
  return <td className={alerta ? "alerta" : undefined}>{children}{alerta && <span className="so-leitor"> (alerta)</span>}</td>;
}

export function VisaoExecutiva() {
  return (
    <>
      <h1>Visão executiva</h1>
      <div className="temas">
        <CartaoTema
          titulo="Matrículas e vagas" href="#vagas"
          numero={numero(vagas.livres)} legenda={`vagas livres; ${porcento(vagas.parteCreche)} em creche`}
          subtitulo={`Regiões no limite (de ${vagas.regioes})`} maximo={vagas.regioes}
          barras={vagas.noLimite.map((e) => ({ ...e, rotulo: numero(e.valor), destaque: true }))}
        />
        <CartaoTema
          titulo="Infraestrutura" href="#infraestrutura"
          numero={numero(infra.unidades)} legenda="unidades sem 2 ou mais espaços"
          subtitulo="Parte das unidades" maximo={100}
          barras={infra.etapas.map((e) => ({ ...e, rotulo: porcento(e.valor), destaque: true }))}
        />
        <CartaoTema
          titulo="Orçamento" href="#orcamento"
          numero={porcento(investimento.valor)} legenda="dos investimentos entregues em 2026"
          subtitulo="Entregue até 19/11" maximo={100}
          barras={orcamento.entregue.map((g) => ({ ...g, rotulo: porcento(g.valor), destaque: g === investimento }))}
        />
      </div>

      <section className="cartao">
        <h2>
          Regiões com mais alertas
          <Dica
            sobre="Regiões com mais alertas"
            resumo="Regiões com 3 ou mais alertas. Cada etapa no limite conta um."
            itens={[
              { termo: "Etapas no limite", texto: "98% ou mais das vagas ocupadas" },
              { termo: "Crianças na fila", texto: `parte que espera creche acima da média da cidade (${porcento(medias.fila, 1)})` },
              { termo: "Falta de espaços", texto: `parte das escolas de fundamental sem 2 ou mais espaços acima da média (${porcento(medias.espacos, 1)})` },
            ]}
            nota="Espaços: sanitário acessível, quadra, sala de leitura e laboratórios de informática e de ciências."
          />
        </h2>
        <div className="rolavel">
          <table>
            <thead>
              <tr><th>Região (DRE)</th><th>Etapas no limite</th><th>Crianças na fila</th><th>Escolas com falta de espaços</th><th className="num">Alertas</th></tr>
            </thead>
            <tbody>
              {regioes.map((r) => (
                <tr key={r.nome}>
                  <th scope="row">{r.nome}</th>
                  <Celula alerta={r.etapasNoLimite.length > 0}>{r.etapasNoLimite.join(", ") || "nenhuma"}</Celula>
                  <Celula alerta={r.alertaFila}>{porcento(r.fila, 1)}</Celula>
                  <Celula alerta={r.alertaEspacos}>{r.escolasComFalta} de {r.escolas}</Celula>
                  <td className="num"><strong>{r.alertas}</strong></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}
