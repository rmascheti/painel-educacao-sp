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

export const TEXTO_FAIXAS = "No limite: 98% ou mais das vagas ocupadas. Adequado: 95% a 97,9%. Com sobra: menos de 95%.";
