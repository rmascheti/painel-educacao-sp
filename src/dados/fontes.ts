const PORTAL = "https://dados.prefeitura.sp.gov.br/dataset/";

/**
 * Bases usadas no painel. Ao trocar um arquivo em dados/coletar.py, atualize aqui:
 * `ate` é a data mais recente dos dados, e `atualizada`, o dia em que o portal publicou esse arquivo.
 */
export const FONTES = {
  turmas: { nome: "Perfil das turmas", conjunto: "perfil-das-turmas-e-unidades-educacionais-em-funcionamento",
    uso: "Vagas, matrículas, ocupação e dados das escolas", referencia: "dez/24, jun/25, dez/25 e jun/26", ate: "jun/26", atualizada: "08/07/2026" },
  demanda: { nome: "Demanda e matrículas", conjunto: "demanda-e-matriculas",
    uso: "Fila de creche por distrito", referencia: "out/26", ate: "out/26", atualizada: "19/11/2026" },
  ambientes: { nome: "Ambientes das unidades educacionais", conjunto: "ambientes-das-unidades-educacionais",
    uso: "Espaços registrados em cada escola", referencia: "set/26", ate: "set/26", atualizada: "07/10/2026" },
  orcamento: { nome: "Execução orçamentária", conjunto: "execucao-orcamentaria",
    uso: "Previsto, entregue e congelado", referencia: "2018 a 19/11/2026", ate: "19/11/2026", atualizada: "19/11/2026" },
  servidores: { nome: "Perfil dos servidores", conjunto: "microdados-servidores-perfil",
    uso: "Vínculo e idade dos professores", referencia: "dez/23, dez/24 e dez/25", ate: "dez/25", atualizada: "07/05/2026" },
  refeicoes: { nome: "Relatório de refeições servidas", conjunto: "alimentacao-escolar-relatorio-de-refeicoes-servidas",
    uso: "Refeições por criança na creche", referencia: "2025", ate: "dez/25", atualizada: "18/11/2026" },
  precos: { nome: "Valor unitário das refeições", conjunto: "alimentacao-escolar-valor-unitario-das-refeicoes",
    uso: "Preço pago por refeição em cada região", referencia: "2024 e 2025", ate: "2025", atualizada: "08/04/2026" },
  distritos: { nome: "Distritos (contornos)", conjunto: "distritos",
    uso: "Mapas", referencia: "lei de 1992", ate: "1992", atualizada: "07/12/2015" },
};
export type Fonte = keyof typeof FONTES;
export const endereco = (f: Fonte) => PORTAL + FONTES[f].conjunto;
