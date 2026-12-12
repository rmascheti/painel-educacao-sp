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
/** Tons explicados no tooltip, com o valor da média. */
export const tonsExplicados = (media: string) => [
  { termo: "Tons escuros", texto: `média da cidade (${media}) ou acima`, cores: TONS_COMPARACAO.slice(2) },
  { termo: "Tons claros", texto: "abaixo da média", cores: TONS_COMPARACAO.slice(0, 2) },
];
