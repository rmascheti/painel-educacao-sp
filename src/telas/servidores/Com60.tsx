import { useState } from "react";
import { BarrasHorizontais } from "../../componentes/BarrasHorizontais";
import { Colunas } from "../../componentes/Colunas";
import { Dica } from "../../componentes/Dica";
import { Faixa } from "../../componentes/Faixa";
import { COR_BARRA, COR_DESTAQUE, Legenda } from "../../componentes/Legenda";
import { MapaNiveis, type Local } from "../../componentes/MapaNiveis";
import { dados, numero, porcento } from "../../dados";
import { LEGENDA_COMPARACAO, tom, tonsExplicados } from "../../dados/comparacao";
import { Escolas } from "./Escolas";

const s = dados.servidores;
const antes = s.anos[0];
const contar = <T extends { com60: number; total: number }>(l: T) => ({ ...l, parte: l.com60, todo: l.total });

/** Professores efetivos com 60 anos ou mais. */
export function Com60() {
  const [local, setLocal] = useState<Local>({});
  return (
    <>
      <Faixa itens={[
        { nome: "Professores efetivos", valor: numero(s.total), apoio: "cargos em dez/25" },
        { nome: "Com 60 anos ou mais", valor: numero(s.com60), apoio: `${porcento(s.valor)} dos efetivos` },
        { nome: "Aumento em 2 anos", valor: `+${numero(s.com60 - antes.com60)}`, apoio: `eram ${numero(antes.com60)} em dez/23` },
      ]} />
      <section className="cartao">
        <h2>
          Taxa de professores com 60 anos ou mais por região
          <Dica
            sobre="Professores com 60 anos ou mais"
            resumo="Onde a reposição de professores pode ser necessária primeiro."
            itens={tonsExplicados(porcento(s.valor, 1))}
            nota="Quem tem dois cargos conta duas vezes. Quem trabalha fora das escolas não entra nos distritos."
            dados="dez/25"
          />
        </h2>
        <MapaNiveis
          titulo="Professores efetivos com 60 anos ou mais" cor={(v) => tom(v, s.valor)} legenda={LEGENDA_COMPARACAO} semDados={{ legenda: "Sem professores da Prefeitura", motivo: "só creches parceiras e centros de atividades" }}
          colunas={["60 ou mais", "Taxa"]}
          regioes={s.regioes.map(contar)} distritos={s.distritos.map(contar)} local={local} aoMudar={setLocal}
          escolas={(d) => <Escolas distrito={d} ver="com60" />}
        />
      </section>
      <div className="dupla">
        <section className="cartao">
          <h2>
            Taxa por área, com 60 anos ou mais
            <Dica
              sobre="Por área"
              resumo="Parte dos professores efetivos de cada área com 60 anos ou mais."
              nota="Áreas com menos de 100 cargos ficaram fora."
              dados="dez/25"
            />
          </h2>
          <Legenda itens={[{ nome: "Área com a maior taxa", cores: [COR_DESTAQUE] }, { nome: "Outras áreas", cores: [COR_BARRA] }]} />
          <BarrasHorizontais maximo={25} itens={s.areas.map((a, i) => ({ nome: a.nome, valor: a.valor, rotulo: porcento(a.valor), destaque: i === 0 }))} />
        </section>
        <section className="cartao">
          <h2>Professores efetivos por idade</h2>
          <Legenda itens={[{ nome: "60 anos ou mais", cores: [COR_DESTAQUE] }, { nome: "Outras idades", cores: [COR_BARRA] }]} />
          <Colunas titulo="Professores efetivos por faixa de idade" itens={s.idades.map((f) => ({ nome: f.nome, valor: f.total, rotulo: numero(f.total), destaque: f.nome === "60 ou mais" }))} />
        </section>
      </div>
    </>
  );
}
