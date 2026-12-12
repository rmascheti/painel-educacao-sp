import painel from "./painel.json";

export const dados = painel;

/** Formata no padrão brasileiro: numero(1234.5, 1) → "1.234,5". */
export const numero = (valor: number, casas = 0) =>
  valor.toLocaleString("pt-BR", { minimumFractionDigits: casas, maximumFractionDigits: casas }).replace("-", "−");

export const porcento = (valor: number, casas = 0) => `${numero(valor, casas)}%`;

/** Com sinal: variacao(17018) → "+17.018". */
export const variacao = (valor: number) => (valor > 0 ? "+" : "") + numero(valor);

/** Recebe milhões: reais(1457.7) → "R$ 1,5 bi". */
export const reais = (milhoes: number) =>
  milhoes >= 1000 ? `R$ ${numero(milhoes / 1000, 1)} bi` : `R$ ${numero(milhoes, milhoes > 0 && milhoes < 10 ? 1 : 0)} mi`;
