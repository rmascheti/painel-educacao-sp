import { useState } from "react";
import { Colunas } from "../../componentes/Colunas";
import { Dica } from "../../componentes/Dica";
import { Escolha } from "../../componentes/Escolha";
import { COR_BARRA, COR_DESTAQUE, Legenda } from "../../componentes/Legenda";
import { dados, numero } from "../../dados";

const { creches } = dados.alimentacao;
const MESES = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];

/** Refeições por criança em cada mês, comparadas com o mínimo do PNAE. */
export function RefeicoesCreche({ minimo }: { minimo: number }) {
  const [nome, setNome] = useState(creches[0].nome);
  const { meses } = creches.find((c) => c.nome === nome)!;
  return (
    <section className="cartao">
      <div className="cabeca">
        <h2>
          Refeições por criança, por dia
          <Dica
            sobre="Refeições por criança, por dia"
            resumo={`O PNAE pede ao menos ${minimo} refeições por dia na creche em tempo integral. Todas as creches da rede são assim.`}
            itens={[
              { termo: "Creches municipais", texto: "a Prefeitura conta as refeições servidas. Faltas das crianças reduzem o número" },
              { termo: "Creches parceiras", texto: "a Prefeitura conta pelo cadastro de alunos" },
            ]}
            dados="refeições de 2025; matrículas de dez/25"
          />
        </h2>
        <Escolha rotulo="Rede" opcoes={creches.map((c) => c.nome)} valor={nome} aoMudar={setNome} />
      </div>
      <p className="acao"><b>O que fazer:</b> verificar o que houve nos meses abaixo do mínimo.</p>
      <Legenda itens={[{ nome: `Abaixo de ${minimo}`, cores: [COR_DESTAQUE] }, { nome: `${minimo} ou mais`, cores: [COR_BARRA] }]} />
      <Colunas
        titulo={`Refeições por criança, por dia, em 2025: ${nome}`} maximo={4} marca={{ valor: minimo, nome: `mínimo: ${minimo}` }}
        itens={meses.map((m) => ({ nome: MESES[m.mes - 1], valor: m.valor, rotulo: numero(m.valor, 1), destaque: m.valor < minimo }))}
      />
    </section>
  );
}
