import { useState } from "react";
import { Dica } from "../../componentes/Dica";
import { Escolha } from "../../componentes/Escolha";
import { Faixa } from "../../componentes/Faixa";
import { MapaNiveis, type Local } from "../../componentes/MapaNiveis";
import { dados, numero, porcento } from "../../dados";
import { LEGENDA_COMPARACAO, tom, tonsExplicados } from "../../dados/comparacao";
import { EscolasDoDistrito } from "./EscolasDoDistrito";
import { EscolasSemEspaco } from "./EscolasSemEspaco";

type Etapa = (typeof dados.infra.etapas)[number];

export function EspacosEtapa({ etapa }: { etapa: Etapa }) {
  const [indice, setIndice] = useState(0);
  const [mudou, setMudou] = useState(false);
  const [local, setLocal] = useState<Local>({});
  const espaco = etapa.espacos[indice];
  const nomes = etapa.espacos.map((e) => e.nome);
  const media = (espaco.sem / etapa.unidades) * 100;
  const nome = espaco.nome.toLowerCase();
  const trocar = (v: string) => { setIndice(nomes.indexOf(v)); setMudou(true); };
  const irPara = (l: Local) => { setLocal(l); setMudou(false); };
  const contar = <T extends { unidades: number; sem: number[] }>(l: T) => ({ ...l, parte: l.sem[indice], todo: l.unidades });
  return (
    <>
      <div className="filtro"><Escolha rotulo="Espaço" opcoes={nomes} valor={espaco.nome} aoMudar={trocar} /></div>
      <Faixa itens={[
        { nome: "Unidades analisadas", valor: numero(etapa.unidades), apoio: "com cadastro completo" },
        { nome: `Sem registro de ${nome}`, mudou, valor: numero(espaco.sem), apoio: `${porcento(media)} das unidades` },
        { nome: "Alunos nessas unidades", mudou, valor: numero(espaco.alunos), apoio: "matriculados na etapa" },
      ]} />
      <section className="cartao">
        <h2>
          <span>Taxa de unidades sem registro de <em key={nome} className={mudou ? "mudou" : undefined}>{nome}</em> por região</span>
          <Dica
            sobre={`Taxa de unidades sem registro de ${nome} por região`}
            resumo="Parte das unidades em que o espaço não está no cadastro. Ele pode existir e não ter sido registrado."
            itens={tonsExplicados(porcento(media, 1))}
            nota="Clique na região para ver distritos e escolas. A lista no fim da página acompanha."
            dados="set/26"
          />
        </h2>
        <MapaNiveis
          titulo={`${etapa.nome}: taxa de unidades sem registro de ${nome}`} cor={(v) => tom(v, media)} legenda={LEGENDA_COMPARACAO} semDados={{ legenda: "Sem unidade analisada", motivo: "sem unidade municipal da etapa ou com cadastro incompleto" }}
          colunas={["Sem registro", "Taxa"]}
          regioes={etapa.regioes.map(contar)} distritos={etapa.distritos.map(contar)} local={local} aoMudar={irPara}
          escolas={(d) => <EscolasDoDistrito etapa={etapa.nome} indice={indice} distrito={d} />}
        />
      </section>
      <EscolasSemEspaco
        key={`${indice}-${local.regiao}-${local.distrito}`} etapa={etapa.nome} espacos={nomes} indice={indice} mudou={mudou}
        local={local} limpar={() => irPara({})}
      />
    </>
  );
}
