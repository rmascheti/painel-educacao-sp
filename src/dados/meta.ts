/** Máximo de profissionais do magistério sem cargo efetivo (Plano Nacional de Educação, meta 17.d). */
export const META_SEM_EFETIVO = 30;

/** Azuis claros abaixo da meta, mais fortes quanto menor a proporção. Vermelhos só acima dela, mais fortes quanto maior. `ate` é inclusivo. */
const FAIXAS = [
  { ate: 15, cor: "#9dd3e1" },
  { ate: 25, cor: "#c0e3ec" },
  { ate: META_SEM_EFETIVO, cor: "#dff0f5" },
  { ate: 40, cor: "#f08a85" },
  { ate: 50, cor: "#dd4743" },
  { ate: Infinity, cor: "#b3000b" },
];
const AZUIS = FAIXAS.slice(0, 3).map((f) => f.cor), VERMELHOS = FAIXAS.slice(3).map((f) => f.cor);

export const corDaMeta = (valor: number) => FAIXAS.find((f) => valor <= f.ate)!.cor;
export const LEGENDA_META = [{ nome: "Abaixo do limite", cores: AZUIS }, { nome: "Acima do limite", cores: VERMELHOS }];
export const META_EXPLICADA = [
  { termo: "Acima do limite", texto: "até 40%, até 50% e mais de 50% sem cargo efetivo. Quanto mais forte o vermelho, maior a proporção", cores: VERMELHOS },
  { termo: "Abaixo do limite", texto: "até 15%, até 25% e até 30%. Quanto mais forte o azul, menor a proporção", cores: AZUIS },
];
