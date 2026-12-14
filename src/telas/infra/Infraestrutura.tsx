import { Abas } from "../../componentes/Abas";
import { BarrasHorizontais } from "../../componentes/BarrasHorizontais";
import { Dica } from "../../componentes/Dica";
import { Faixa } from "../../componentes/Faixa";
import { Fontes } from "../../componentes/Fontes";
import { COR_BARRA, COR_DESTAQUE, Legenda } from "../../componentes/Legenda";
import { dados, numero, porcento } from "../../dados";
import { EspacosEtapa } from "./EspacosEtapa";

const { infra } = dados;
const ABAS = [{ id: "todas", nome: "Todas" }, { id: "creche", nome: "Creche" }, { id: "pre-escola", nome: "Pré-escola" }, { id: "fundamental", nome: "Fundamental" }];

export function Infraestrutura({ aba }: { aba?: string }) {
  const i = Math.max(0, ABAS.findIndex((a) => a.id === aba));
  const etapa = infra.etapas[i - 1];
  const parte = (n: number) => `${porcento((n / infra.analisadas) * 100)} das unidades`;
  return (
    <>
      <header className="cabeca"><h1>Infraestrutura</h1><Abas pagina="infraestrutura" abas={ABAS} atual={ABAS[i].id} /></header>
      {etapa ? <EspacosEtapa key={etapa.nome} etapa={etapa} /> : (
        <>
          <Faixa itens={[
            { nome: "Unidades analisadas", valor: numero(infra.analisadas), apoio: "com cadastro completo" },
            { nome: "Sem registro de 2 ou mais espaços", valor: numero(infra.semDoisOuMais), apoio: parte(infra.semDoisOuMais) },
            { nome: "Sem registro de sanitário acessível", valor: numero(infra.semSanitario), apoio: parte(infra.semSanitario) },
          ]} />
          <h2 className="parte">
            Taxa de unidades sem registro de cada espaço
            <Dica
              sobre="Taxa de unidades sem registro de cada espaço"
              resumo="Parte das unidades em que o espaço não está no cadastro. Ele pode existir e não ter sido registrado."
              nota="Unidades com creche e pré-escola contam nas duas."
              dados="set/26"
            />
          </h2>
          <Legenda itens={[{ nome: "Sanitário acessível", cores: [COR_DESTAQUE] }, { nome: "Outros espaços", cores: [COR_BARRA] }]} />
          <div className="temas">
            {infra.etapas.map((e, k) => {
              const sanitario = e.espacos[0];
              const outros = e.espacos.slice(1).sort((a, b) => b.sem - a.sem);
              return (
                <a key={e.nome} className="cartao tema" href={`#infraestrutura/${ABAS[k + 1].id}`}>
                  <h2>{e.nome}</h2><p className="apoio">{numero(e.unidades)} unidades</p>
                  <BarrasHorizontais itens={[sanitario, ...outros].map((s) => {
                    const valor = (s.sem / e.unidades) * 100;
                    return { nome: s.nome, valor, rotulo: porcento(valor), destaque: s === sanitario };
                  })} />
                </a>
              );
            })}
          </div>
        </>
      )}
      <Fontes usadas={["ambientes", "turmas"]} />
    </>
  );
}
