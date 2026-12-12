import { reais } from "../dados";

export type Valores = { orcado: number; congelado: number; empenhado: number; liquidado: number };
const PARTES = [
  { nome: "Entregue", texto: "serviço feito e conferido", cor: "#0897bb", valor: (v: Valores) => v.liquidado },
  { nome: "Contratado, a entregar", texto: "reservado, ainda não feito", cor: "#a9dae6", valor: (v: Valores) => v.empenhado - v.liquidado },
  { nome: "Congelado", texto: "bloqueado pela Prefeitura", cor: "#e30513", valor: (v: Valores) => v.congelado },
  { nome: "Ainda não usado", texto: "livre para gastar", cor: "#ddd7d8", valor: (v: Valores) => v.orcado - v.empenhado - v.congelado },
];
export const LEGENDA_ORCAMENTO = PARTES.map((p) => ({ nome: p.nome, cores: [p.cor] }));
export const SITUACOES_EXPLICADAS = PARTES.map((p) => ({ termo: p.nome, texto: p.texto, cores: [p.cor] }));

/** Barra dividida pela situação do dinheiro. O comprimento é o valor previsto, em relação a `maximo`. */
export function BarraOrcamento({ valores, maximo = valores.orcado }: { valores: Valores; maximo?: number }) {
  const partes = PARTES.map((p) => ({ ...p, v: Math.max(0, p.valor(valores)) }));
  const texto = partes.map((p) => `${p.nome}: ${reais(p.v)}`).join("\n");
  return (
    <span className="empilhada" role="img" aria-label={texto.replaceAll("\n", "; ")} title={texto} style={{ width: `${(valores.orcado / maximo) * 100}%` }}>
      {partes.filter((p) => p.v > 0).map((p) => <i key={p.nome} style={{ flexGrow: p.v, background: p.cor }} />)}
    </span>
  );
}
