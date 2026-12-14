import { BarraOrcamento, LEGENDA_ORCAMENTO, SITUACOES_EXPLICADAS } from "../../componentes/BarraOrcamento";
import { Dica } from "../../componentes/Dica";
import { Legenda } from "../../componentes/Legenda";
import { dados, porcento, reais } from "../../dados";

const { pnae } = dados.alimentacao;
const MAIOR = Math.max(...pnae.map((p) => p.orcado));

/** Situação da verba federal da merenda em cada ano. */
export function DinheiroPnae() {
  return (
    <section className="cartao">
      <h2>
        Situação do dinheiro do PNAE
        <Dica
          sobre="Situação do dinheiro do PNAE"
          resumo="Verba federal para a merenda prevista em cada ano e o que foi feito com ela."
          itens={SITUACOES_EXPLICADAS}
          nota="Ao menos 45% do repasse de 2026 deve ir para a agricultura familiar. Os dados não mostram essa parte."
          dados="até 19/11/2026"
        />
      </h2>
      <p className="acao"><b>O que fazer:</b> cobrar as entregas contratadas e usar o que está parado.</p>
      <Legenda itens={LEGENDA_ORCAMENTO} />
      <ul className="origem">
        {pnae.map((p) => (
          <li key={p.ano}>
            <p><strong>{p.ano}</strong>{p.ano === 2026 && <span className="apoio"> até 19/11</span>}</p>
            <p><strong>{porcento(p.valor)}</strong> <span className="apoio">entregue de {reais(p.orcado)}</span></p>
            <BarraOrcamento titulo={`PNAE em ${p.ano}`} valores={p} maximo={MAIOR} />
          </li>
        ))}
      </ul>
    </section>
  );
}
