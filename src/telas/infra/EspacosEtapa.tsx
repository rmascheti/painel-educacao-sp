import { useState } from "react";
import { Dica } from "../../componentes/Dica";
import { Escolha } from "../../componentes/Escolha";
import { Faixa } from "../../componentes/Faixa";
import { MapaRegioes } from "../../componentes/MapaRegioes";
import { dados, numero, porcento } from "../../dados";
import { tonsExplicados } from "../../dados/comparacao";
import { EscolasSemEspaco } from "./EscolasSemEspaco";

type Etapa = (typeof dados.infra.etapas)[number];

export function EspacosEtapa({ etapa }: { etapa: Etapa }) {
  const [indice, setIndice] = useState(0);
  const [regiao, setRegiao] = useState<string>();
  const espaco = etapa.espacos[indice];
  const nomes = etapa.espacos.map((e) => e.nome);
  const media = (espaco.sem / etapa.unidades) * 100;
  return (
    <>
      <Faixa itens={[
        { nome: "Unidades analisadas", valor: numero(etapa.unidades), apoio: "com cadastro completo" },
        { nome: "Sem o espaço selecionado", valor: numero(espaco.sem), apoio: `${porcento(media)} das unidades` },
        { nome: "Alunos nessas unidades", valor: numero(espaco.alunos), apoio: "matriculados na etapa" },
      ]} />
      <section className="cartao">
        <div className="cabeca">
          <h2>
            Unidades sem o espaço, por região
            <Dica
              sobre="Unidades sem o espaço, por região"
              resumo="Parte das unidades de cada região sem o espaço."
              itens={tonsExplicados(porcento(media, 1))}
              nota="Clique em uma região para filtrar as escolas."
              dados="set/26"
            />
          </h2>
          <Escolha rotulo="Espaço" opcoes={nomes} valor={espaco.nome} aoMudar={(v) => setIndice(nomes.indexOf(v))} />
        </div>
        <MapaRegioes
          titulo={`${etapa.nome}: unidades sem ${espaco.nome}`} media={media} legenda="Mais falta" colunas={["Sem", "Proporção"]}
          linhas={etapa.regioes.map((r) => ({ nome: r.nome, parte: r.sem[indice], todo: r.unidades }))}
          selecionada={regiao} aoSelecionar={setRegiao}
        />
      </section>
      <EscolasSemEspaco key={`${indice}-${regiao}`} etapa={etapa.nome} espacos={nomes} indice={indice} regiao={regiao} limpar={() => setRegiao(undefined)} />
    </>
  );
}
