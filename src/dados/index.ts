import painel from "./painel.json";

export const dados = painel;

/** Formata no padrão brasileiro: numero(1234.5, 1) → "1.234,5". */
export const numero = (valor: number, casas = 0) =>
  valor.toLocaleString("pt-BR", { minimumFractionDigits: casas, maximumFractionDigits: casas });

export const porcento = (valor: number, casas = 0) => `${numero(valor, casas)}%`;
