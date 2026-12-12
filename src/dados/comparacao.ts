/** Tons para comparar regiões com a média da cidade: quanto mais escuro, maior o problema. */
const TONS = [
  { ate: 0.75, cor: "#fae3e1" },
  { ate: 1, cor: "#f4b9b5" },
  { ate: 1.25, cor: "#ea7772" },
  { ate: Infinity, cor: "#d0000d" },
];

export function tom(valor: number, media: number) {
  const razao = media > 0 ? valor / media : 0;
  return TONS.find((t) => razao < t.ate)!.cor;
}
export const TONS_COMPARACAO = TONS.map((t) => t.cor);
export const TEXTO_TONS = "As cores comparam a região com a média da cidade: os dois tons claros ficam abaixo dela e os dois escuros, na média ou acima.";
