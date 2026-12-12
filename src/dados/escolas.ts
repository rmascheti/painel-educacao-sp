import { useEffect, useState } from "react";

export type Escola = { nome: string; distrito: number; vagas: number; matriculas: number };
type Linha = [nome: string, distrito: number, vagas: number, matriculas: number];

/** Escolas de um distrito em uma etapa. O arquivo só é baixado no primeiro uso. */
export function useEscolas(etapa: string, distrito: number) {
  const [todas, setTodas] = useState<Record<string, Linha[]>>();
  const [falhou, setFalhou] = useState(false);
  useEffect(() => {
    let ativo = true;
    import("./escolas.json").then(
      (m) => ativo && setTodas(m.default as unknown as Record<string, Linha[]>),
      () => ativo && setFalhou(true),
    );
    return () => { ativo = false; };
  }, []);
  const escolas = todas?.[etapa]
    .filter((l) => l[1] === distrito)
    .map(([nome, d, vagas, matriculas]): Escola => ({ nome, distrito: d, vagas, matriculas }));
  return { escolas, falhou };
}
