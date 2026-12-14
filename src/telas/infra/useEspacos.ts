import { useArquivo } from "../../dados/useArquivo";

/** `faltam`: posições, na lista de espaços da etapa, dos que não estão no cadastro. */
export type LinhaEscola = [nome: string, distrito: number, alunos: number, faltam: number[]];
const importar = () => import("../../dados/espacos.json");

/** Unidades analisadas de cada etapa, das maiores para as menores. */
export const useEspacos = () => useArquivo<Record<string, LinhaEscola[]>>(importar);
