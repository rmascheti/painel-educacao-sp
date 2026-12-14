import { BarrasHorizontais } from "../componentes/BarrasHorizontais";
import { Colunas } from "../componentes/Colunas";
import { Dica } from "../componentes/Dica";
import { Faixa } from "../componentes/Faixa";
import { Fontes } from "../componentes/Fontes";
import { dados, numero, porcento } from "../dados";
import { ProfessoresPorRegiao } from "./ProfessoresPorRegiao";

const s = dados.servidores;
const antes = s.anos[0];

export function Servidores() {
  return (
    <>
      <h1>Servidores</h1>
      <Faixa itens={[
        { nome: "Professores efetivos", valor: numero(s.total), apoio: "cargos em dez/25" },
        { nome: "Com 60 anos ou mais", valor: numero(s.com60), apoio: `${porcento(s.valor)} dos professores` },
        { nome: "Aumento em 2 anos", valor: `+${numero(s.com60 - antes.com60)}`, apoio: `eram ${numero(antes.com60)} em dez/23` },
      ]} />
      <ProfessoresPorRegiao />
      <div className="dupla">
        <section className="cartao">
          <h2>
            Por área, com 60 anos ou mais
            <Dica
              sobre="Por área"
              resumo="Parte dos professores de cada área com 60 anos ou mais."
              nota="Áreas com menos de 100 cargos ficaram fora."
              dados="dez/25"
            />
          </h2>
          <BarrasHorizontais maximo={25} itens={s.areas.map((a, i) => ({ nome: a.nome, valor: a.valor, rotulo: porcento(a.valor), destaque: i === 0 }))} />
        </section>
        <section className="cartao">
          <h2>Professores por idade</h2>
          <Colunas titulo="Professores efetivos por faixa de idade" itens={s.idades.map((f) => ({ nome: f.nome, valor: f.total, rotulo: numero(f.total), destaque: f.nome === "60 ou mais" }))} />
        </section>
      </div>
      <Fontes usadas={["servidores", "turmas"]} />
    </>
  );
}
