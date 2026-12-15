import { useState } from "react";
import { Colunas } from "../../componentes/Colunas";
import { Dica } from "../../componentes/Dica";
import { Escolha } from "../../componentes/Escolha";
import { COR_BARRA, COR_DESTAQUE, Legenda } from "../../componentes/Legenda";
import { dados, numero } from "../../dados";

const { creches } = dados.alimentacao;
/** Dezembro tem menos dias, e cada rede informou um número. */
const DEZEMBRO: Record<string, string> = {
  "Creches municipais": "Dezembro: 15 dias letivos. Faltas no fim do ano podem reduzir o valor.",
  "Creches parceiras": "Dezembro: 10 dias informados pela rede parceira.",
};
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
            resumo={`O PNAE pede ao menos ${minimo} refeições por dia na creche em tempo integral. Na rede, todas as matrículas de creche são em tempo integral.`}
            itens={[
              { termo: "Creches municipais", texto: "a Prefeitura conta as refeições servidas. Faltas das crianças reduzem o número" },
              { termo: "Creches parceiras", texto: "a Prefeitura conta pelo cadastro de alunos" },
              { termo: "Dezembro", texto: "15 dias letivos na rede direta e 10 informados pela rede parceira. Faltas no fim do ano podem reduzir o valor" },
            ]}
            nota="A conta inclui as crianças de pré-escola atendidas nas creches."
            acao="Verificar o que houve nos meses abaixo do mínimo."
            dados="refeições de fev a dez/25 (janeiro em branco na base); matrículas de dez/25"
          />
        </h2>
        <Escolha rotulo="Rede" opcoes={creches.map((c) => c.nome)} valor={nome} aoMudar={setNome} />
      </div>
      <Legenda itens={[{ nome: `Abaixo do mínimo de ${minimo}`, cores: [COR_DESTAQUE] }, { nome: `${minimo} ou mais`, cores: [COR_BARRA] }]} />
      <Colunas
        titulo={`Refeições por criança, por dia, em 2025: ${nome}`} maximo={4} marca={{ valor: minimo, nome: `mínimo: ${minimo}` }}
        itens={meses.map((m) => ({ nome: MESES[m.mes - 1], valor: m.valor, rotulo: numero(m.valor, 1), destaque: m.valor < minimo, nota: m.mes === 12 ? DEZEMBRO[nome] : undefined }))}
      />
    </section>
  );
}
