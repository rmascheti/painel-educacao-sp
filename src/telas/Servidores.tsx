import { BarrasHorizontais } from "../componentes/BarrasHorizontais";
import { Colunas } from "../componentes/Colunas";
import { Dica } from "../componentes/Dica";
import { Faixa } from "../componentes/Faixa";
import { MapaRegioes } from "../componentes/MapaRegioes";
import { dados, numero, porcento } from "../dados";
import { TEXTO_TONS } from "../dados/comparacao";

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
      <section className="cartao">
        <h2>
          Professores com 60 anos ou mais, por região
          <Dica sobre="Professores com 60 anos ou mais">
            {TEXTO_TONS}<br />A idade indica onde a reposição pode ser necessária primeiro. Os dados não mostram quem já pode ou pretende se aposentar.<br />
            Conta cargos efetivos: quem tem dois cargos aparece duas vezes.
          </Dica>
        </h2>
        <MapaRegioes
          titulo="Professores efetivos com 60 anos ou mais" media={s.valor} legenda="Mais professores com 60 anos ou mais" colunas={["60 ou mais", "Proporção"]}
          linhas={s.regioes.map((r) => ({ nome: r.nome, parte: r.com60, todo: r.total }))}
        />
      </section>
      <div className="dupla">
        <section className="cartao">
          <h2>
            Por área, com 60 anos ou mais
            <Dica sobre="Por área">Área do cargo do professor. Áreas com menos de 100 cargos ficaram fora.</Dica>
          </h2>
          <BarrasHorizontais maximo={25} itens={s.areas.map((a, i) => ({ nome: a.nome, valor: a.valor, rotulo: porcento(a.valor), destaque: i === 0 }))} />
        </section>
        <section className="cartao">
          <h2>Professores por idade</h2>
          <Colunas titulo="Professores efetivos por faixa de idade" itens={s.idades.map((f) => ({ nome: f.nome, valor: f.total, rotulo: numero(f.total), destaque: f.nome === "60 ou mais" }))} />
        </section>
      </div>
    </>
  );
}
