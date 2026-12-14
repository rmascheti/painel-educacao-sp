import type { ComponentType } from "react";
import { Alimentacao } from "./telas/alimentacao/Alimentacao";
import { Inicio } from "./telas/Inicio";
import { Infraestrutura } from "./telas/infra/Infraestrutura";
import { Leis } from "./telas/Leis";
import { Metodologia } from "./telas/Metodologia";
import { Orcamento } from "./telas/orcamento/Orcamento";
import { Servidores } from "./telas/servidores/Servidores";
import { MatriculasVagas } from "./telas/vagas/MatriculasVagas";

export const NOME_PAINEL = "Painel da Rede Municipal de Ensino de São Paulo";

export type Pagina = { id: string; nome: string; Tela: ComponentType<{ aba?: string }> };

export const PAGINAS: Pagina[] = [
  { id: "inicio", nome: "Início", Tela: Inicio },
  { id: "vagas", nome: "Matrículas e vagas", Tela: MatriculasVagas },
  { id: "infraestrutura", nome: "Infraestrutura", Tela: Infraestrutura },
  { id: "orcamento", nome: "Orçamento", Tela: Orcamento },
  { id: "servidores", nome: "Servidores", Tela: Servidores },
  { id: "alimentacao", nome: "Alimentação", Tela: Alimentacao },
  { id: "leis", nome: "Leis e metas", Tela: Leis },
  { id: "metodologia", nome: "Modelo e metodologia", Tela: Metodologia },
];

/** Endereços no formato #pagina ou #pagina/aba. */
export function rotaDaUrl() {
  const [id, aba] = location.hash.slice(1).split("/");
  return { pagina: PAGINAS.find((p) => p.id === id) ?? PAGINAS[0], aba };
}
