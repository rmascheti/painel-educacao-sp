import type { ComponentType } from "react";
import { EmConstrucao } from "./telas/EmConstrucao";
import { MatriculasVagas } from "./telas/vagas/MatriculasVagas";
import { VisaoExecutiva } from "./telas/VisaoExecutiva";

export type Pagina = { id: string; nome: string; Tela: ComponentType<{ aba?: string }> };

export const PAGINAS: Pagina[] = [
  { id: "visao", nome: "Visão executiva", Tela: VisaoExecutiva },
  { id: "vagas", nome: "Matrículas e vagas", Tela: MatriculasVagas },
  { id: "infraestrutura", nome: "Infraestrutura", Tela: EmConstrucao },
  { id: "orcamento", nome: "Orçamento", Tela: EmConstrucao },
  { id: "servidores", nome: "Servidores", Tela: EmConstrucao },
  { id: "alimentacao", nome: "Alimentação", Tela: EmConstrucao },
  { id: "metodologia", nome: "Modelo e metodologia", Tela: EmConstrucao },
];

/** Endereços no formato #pagina ou #pagina/aba. */
export function rotaDaUrl() {
  const [id, aba] = location.hash.slice(1).split("/");
  return { pagina: PAGINAS.find((p) => p.id === id) ?? PAGINAS[0], aba };
}
