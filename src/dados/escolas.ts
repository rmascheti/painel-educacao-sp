import { useArquivo } from "./useArquivo";

export type Escola = { nome: string; vagas: number; matriculas: number };
type Linha = [nome: string, distrito: number, vagas: number, matriculas: number];
const importar = () => import("./escolas.json");

/** Escolas de um distrito em uma etapa. */
export function useEscolas(etapa: string, distrito: number) {
  const { conteudo, falhou } = useArquivo<Record<string, Linha[]>>(importar);
  const escolas = conteudo?.[etapa]
    .filter((l) => l[1] === distrito)
    .map(([nome, , vagas, matriculas]): Escola => ({ nome, vagas, matriculas }));
  return { escolas, falhou };
}
