import { Abas } from "../../componentes/Abas";
import { Faixa } from "../../componentes/Faixa";
import { Fontes } from "../../componentes/Fontes";
import { dados, numero, porcento } from "../../dados";
import { FilaCreche } from "./FilaCreche";
import { OcupacaoEtapa } from "./OcupacaoEtapa";
import { TodasEtapas } from "./TodasEtapas";

const { total, etapas } = dados.vagas;
const ABAS = [{ id: "todas", nome: "Todas" }, { id: "creche", nome: "Creche" }, { id: "pre-escola", nome: "Pré-escola" },
  { id: "fundamental-1", nome: "Fundamental I" }, { id: "fundamental-2", nome: "Fundamental II" }];
export const abaDaEtapa = (indice: number) => ABAS[indice + 1].id;

export function MatriculasVagas({ aba }: { aba?: string }) {
  const i = Math.max(0, ABAS.findIndex((a) => a.id === aba));
  const etapa = etapas[i - 1];  // indefinida em "Todas"
  const r = etapa ?? total;
  const livres = r.vagas - r.matriculas;
  const livresCreche = etapas[0].vagas - etapas[0].matriculas;
  return (
    <>
      <header className="cabeca"><h1>Matrículas e vagas</h1><Abas pagina="vagas" abas={ABAS} atual={ABAS[i].id} /></header>
      <Faixa itens={[
        { nome: "Matrículas", valor: numero(r.matriculas), apoio: `${r.variacaoPct > 0 ? "+" : ""}${porcento(r.variacaoPct, 1)} desde jun/25` },
        { nome: "Taxa de ocupação", valor: porcento(r.ocupacao, 1), apoio: `de ${numero(r.vagas)} vagas` },
        { nome: "Vagas livres", valor: numero(livres),
          apoio: etapa ? `${porcento((livres / r.vagas) * 100, 1)} das vagas` : `${porcento((livresCreche / livres) * 100)} estão em creche` },
      ]} />
      {etapa ? <OcupacaoEtapa key={etapa.id} etapa={etapa} /> : <TodasEtapas />}
      {etapa?.id === "CRECHE" && <FilaCreche />}
      <Fontes usadas={etapa?.id === "CRECHE" ? ["turmas", "demanda"] : ["turmas"]} />
    </>
  );
}
