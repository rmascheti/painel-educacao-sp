import { useState } from "react";
import { BarrasHorizontais } from "../../componentes/BarrasHorizontais";
import { Colunas } from "../../componentes/Colunas";
import { Dica } from "../../componentes/Dica";
import { Faixa } from "../../componentes/Faixa";
import { MapaNiveis, type Local } from "../../componentes/MapaNiveis";
import { dados, numero, porcento } from "../../dados";
import { corDaMeta, LEGENDA_META, META_EXPLICADA, META_SEM_EFETIVO } from "../../dados/meta";
import { Escolas } from "./Escolas";

const v = dados.servidores.vinculo;

/** Cargos de professor com e sem vínculo efetivo. */
export function Efetivos() {
  const [local, setLocal] = useState<Local>({});
  return (
    <>
      <Faixa itens={[
        { nome: "Cargos de professor", valor: numero(v.todo), apoio: "na rede direta, em dez/25" },
        { nome: "Efetivos", valor: numero(v.todo - v.parte), apoio: `${porcento(100 - v.valor)} dos cargos` },
        { nome: "Sem cargo efetivo", valor: porcento(v.valor), apoio: `meta nacional: até ${META_SEM_EFETIVO}% em 2031` },
      ]} />
      <section className="cartao">
        <h2>
          Professores sem cargo efetivo por região
          <Dica
            sobre="Professores sem cargo efetivo"
            resumo="Parte dos cargos de professor ocupada por contratados e outros vínculos não efetivos."
            itens={META_EXPLICADA}
            atencao="A meta vale para a rede inteira. Nas regiões, distritos e escolas, é só uma referência."
            nota="Quem tem dois cargos conta duas vezes. As creches parceiras não entram: os professores não são da Prefeitura."
            dados="dez/25"
          />
        </h2>
        <MapaNiveis
          titulo="Professores sem cargo efetivo" cor={corDaMeta} legenda={LEGENDA_META} semDados={{ legenda: "Sem professores da Prefeitura", motivo: "só creches parceiras e centros de atividades" }}
          colunas={["Sem efetivo", "Proporção"]}
          regioes={v.regioes} distritos={v.distritos} local={local} aoMudar={setLocal}
          escolas={(d) => <Escolas distrito={d} ver="semEfetivo" />}
        />
      </section>
      <div className="dupla">
        <section className="cartao">
          <h2>
            Por área, sem cargo efetivo
            <Dica
              sobre="Por área"
              resumo="Parte dos professores de cada área sem cargo efetivo."
              nota="Áreas com menos de 100 cargos ficaram fora."
              dados="dez/25"
            />
          </h2>
          <BarrasHorizontais maximo={25} itens={v.areas.map((a, i) => ({ nome: a.nome, valor: a.valor, rotulo: porcento(a.valor), destaque: i === 0 }))} />
        </section>
        <section className="cartao">
          <h2>Sem cargo efetivo por ano</h2>
          <p className="apoio">Parte dos cargos, em dezembro</p>
          <Colunas titulo="Porcentagem de cargos de professor sem vínculo efetivo por ano" maximo={30} itens={v.anos.map((a) => ({ nome: String(a.ano), valor: a.valor, rotulo: porcento(a.valor, 1) }))} />
        </section>
      </div>
    </>
  );
}
