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
        Ocupação das vagas por região, em cada etapa
        <Dica
          sobre="Ocupação das vagas por região"
          resumo="Quanto das vagas abertas está ocupado."
          itens={FAIXAS_EXPLICADAS}
          nota="Clique em um mapa para abrir a etapa."
          dados="ocupação de jun/26; matrículas de dez/24 a dez/25"
        />
      </h2>
      <Legenda itens={LEGENDA_OCUPACAO} />
      <div className="quatro">
        {dados.vagas.etapas.map((e, i) => {
          const abrir = () => { location.hash = `vagas/${abaDaEtapa(i)}`; };
          const parteNova = e.emEscolasNovas / e.variacao;
          return (
            <article key={e.id}>
              <h3><a href={`#vagas/${abaDaEtapa(i)}`}>{e.nome}</a></h3>
              <p className="apoio">{porcento(e.ocupacao, 1)} de ocupação</p>
              <Mapa
                titulo={`Ocupação por região: ${e.nome}`} aoClicar={abrir}
                areas={e.regioes.map((r) => ({
                  id: r.nome, d: contornoRegiao(r.nome).d, cor: faixa(r.ocupacao).cor, nome: r.nome,
                  detalhe: `${porcento(r.ocupacao, 1)} · ${numero(r.vagas - r.matriculas)} vagas livres`,
                }))}
              />
              <p className="mudanca">{variacao(e.variacao)}</p>
              <p className="apoio">matrículas em 1 ano</p>
              {e.variacao > 0 && parteNova > 0.5 && <p className="apoio"><b>{porcento(parteNova * 100)} em escolas novas na rede</b></p>}
            </article>
          );
        })}
      </div>
    </section>
  );
}
