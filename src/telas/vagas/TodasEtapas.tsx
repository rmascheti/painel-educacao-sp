import { Dica } from "../../componentes/Dica";
import { Legenda } from "../../componentes/Legenda";
import { contornoRegiao, Mapa } from "../../componentes/Mapa";
import { dados, numero, porcento, variacao } from "../../dados";
import { faixa, LEGENDA_OCUPACAO, FAIXAS_EXPLICADAS } from "../../dados/ocupacao";
import { abaDaEtapa } from "./MatriculasVagas";

export function TodasEtapas() {
  return (
    <section className="cartao">
      <h2>
        Taxa de ocupação das vagas por região
        <Dica
          sobre="Taxa de ocupação das vagas por região"
          resumo="Quanto das vagas abertas está ocupado."
          itens={FAIXAS_EXPLICADAS}
          nota="Clique em um mapa para abrir a etapa."
          dados="ocupação de jun/26; matrículas de jun/25 e jun/26"
        />
      </h2>
      <Legenda itens={LEGENDA_OCUPACAO} />
      <div className="quatro">
        {dados.vagas.etapas.map((e, i) => {
          const abrir = () => { location.hash = `vagas/${abaDaEtapa(i)}`; };
          return (
            <article key={e.id}>
              <h3><a href={`#vagas/${abaDaEtapa(i)}`}>{e.nome}</a></h3>
              <p className="apoio">{numero(e.matriculas)} matrículas, taxa de {porcento(e.ocupacao, 1)}</p>
              <Mapa
                titulo={`Taxa de ocupação por região: ${e.nome}`} aoClicar={abrir}
                areas={e.regioes.map((r) => ({
                  id: r.nome, d: contornoRegiao(r.nome), cor: faixa(r.ocupacao).cor, nome: r.nome,
                  detalhe: `${numero(r.matriculas)} matrículas, ${porcento(r.ocupacao, 1)}, ${numero(r.vagas - r.matriculas)} vagas livres`,
                }))}
              />
              <p className="mudanca">{variacao(e.variacao)}</p>
              <p className="apoio">matrículas desde jun/25</p>
            </article>
          );
        })}
      </div>
    </section>
  );
}
