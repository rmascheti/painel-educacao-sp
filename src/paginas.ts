import type { ComponentType } from "react";
import { Alimentacao } from "./telas/Alimentacao";
import { Infraestrutura } from "./telas/infra/Infraestrutura";
import { Metodologia } from "./telas/Metodologia";
import { Orcamento } from "./telas/orcamento/Orcamento";
import { Servidores } from "./telas/Servidores";
import { MatriculasVagas } from "./telas/vagas/MatriculasVagas";
import { VisaoExecutiva } from "./telas/VisaoExecutiva";

export type Pagina = { id: string; nome: string; Tela: ComponentType<{ aba?: string }> };

export const PAGINAS: Pagina[] = [
  { id: "visao", nome: "Visão executiva", Tela: VisaoExecutiva },
  { id: "vagas", nome: "Matrículas e vagas", Tela: MatriculasVagas },
  { id: "infraestrutura", nome: "Infraestrutura", Tela: Infraestrutura },
  { id: "orcamento", nome: "Orçamento", Tela: Orcamento },
  { id: "servidores", nome: "Servidores", Tela: Servidores },
  { id: "alimentacao", nome: "Alimentação", Tela: Alimentacao },
  { id: "metodologia", nome: "Modelo e metodologia", Tela: Metodologia },
];

/** Endereços no formato #pagina ou #pagina/aba. */
export function rotaDaUrl() {
  const [id, aba] = location.hash.slice(1).split("/");
  return { pagina: PAGINAS.find((p) => p.id === id) ?? PAGINAS[0], aba };
}
