import type { ComponentType } from "react";
import { EmConstrucao } from "./telas/EmConstrucao";
import { VisaoExecutiva } from "./telas/VisaoExecutiva";

export type Pagina = { id: string; nome: string; Tela: ComponentType };

export const PAGINAS: Pagina[] = [
  { id: "visao", nome: "Visão executiva", Tela: VisaoExecutiva },
  { id: "vagas", nome: "Matrículas e vagas", Tela: EmConstrucao },
  { id: "infraestrutura", nome: "Infraestrutura", Tela: EmConstrucao },
  { id: "orcamento", nome: "Orçamento", Tela: EmConstrucao },
  { id: "servidores", nome: "Servidores", Tela: EmConstrucao },
  { id: "alimentacao", nome: "Alimentação", Tela: EmConstrucao },
  { id: "metodologia", nome: "Modelo e metodologia", Tela: EmConstrucao },
];

export const paginaDaUrl = () => PAGINAS.find((p) => p.id === location.hash.slice(1)) ?? PAGINAS[0];
