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
const CORES = TONS.map((t) => t.cor);
export const LEGENDA_COMPARACAO = [
  { nome: "Abaixo da média da cidade", cores: CORES.slice(0, 2) },
  { nome: "Na média ou acima", cores: CORES.slice(2) },
];
/** Tons explicados no tooltip, com o valor da média. */
export const tonsExplicados = (media: string) => [
  { termo: "Tons escuros", texto: `média da cidade (${media}) ou acima`, cores: CORES.slice(2) },
  { termo: "Tons claros", texto: "abaixo da média", cores: CORES.slice(0, 2) },
];
