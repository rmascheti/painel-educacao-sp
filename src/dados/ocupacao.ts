/** Faixas de ocupação das vagas, da maior sobra ao limite. `ate` é exclusivo. */
const FAIXAS = [
  { ate: 93, cor: "#7cc7da", situacao: "Com sobra" },
  { ate: 94, cor: "#a9dae6", situacao: "Com sobra" },
  { ate: 95, cor: "#d3edf4", situacao: "Com sobra" },
  { ate: 98, cor: "#ddd7d8", situacao: "Adequado" },
  { ate: 99, cor: "#f08a85", situacao: "No limite" },
  { ate: Infinity, cor: "#d0000d", situacao: "No limite" },
] as const;

export const faixa = (ocupacao: number) => FAIXAS.find((f) => ocupacao < f.ate)!;

export const LEGENDA_OCUPACAO = ["Com sobra", "Adequado", "No limite"].map((nome) => ({
  nome, cores: FAIXAS.filter((f) => f.situacao === nome).map((f) => f.cor as string),
}));

const LIMITES: Record<string, string> = { "Com sobra": "menos de 95%", Adequado: "95% a 97,9%", "No limite": "98% ou mais" };
/** Faixas explicadas no tooltip, da mais cheia à com mais sobra. */
export const FAIXAS_EXPLICADAS = LEGENDA_OCUPACAO.map((l) => ({ termo: l.nome, texto: LIMITES[l.nome], cores: l.cores })).reverse();
