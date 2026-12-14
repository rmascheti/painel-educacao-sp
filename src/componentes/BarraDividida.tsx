import { useState } from "react";
import { porcento, reais } from "../dados";

export type Parte = { nome: string; cor: string; valor: number };

/** Barra dividida em partes, com a mesma dica dos mapas ao passar o mouse. `largura` em % do espaço. */
export function BarraDividida({ titulo, partes, largura = 100 }: { titulo: string; partes: Parte[]; largura?: number }) {
  const [onde, setOnde] = useState<{ x: number; y: number }>();
  const total = partes.reduce((s, p) => s + p.valor, 0);
  const parcela = (v: number) => { const p = (v / total) * 100; return porcento(p, p > 0 && p < 1 ? 1 : 0); };
  return (
    <>
      <span
        className="empilhada" role="img" style={{ width: `${largura}%` }}
        aria-label={`${titulo}. ${partes.map((p) => `${p.nome}: ${reais(p.valor)}`).join("; ")}`}
        onMouseMove={(e) => setOnde({ x: Math.min(Math.max(e.clientX, 170), innerWidth - 170), y: e.clientY })}
        onMouseLeave={() => setOnde(undefined)}
      >
        {partes.filter((p) => p.valor > 0).map((p) => <i key={p.nome} style={{ flexGrow: p.valor, background: p.cor }} />)}
      </span>
      {onde && (
        <span className={onde.y < 220 ? "dica-mapa dica-barra abaixo" : "dica-mapa dica-barra"} aria-hidden="true" style={{ left: onde.x, top: onde.y }}>
          <b>{titulo}</b>
          {partes.map((p) => <span key={p.nome}><i style={{ background: p.cor }} />{p.nome}<em>{reais(p.valor)}</em><em>{parcela(p.valor)}</em></span>)}
        </span>
      )}
    </>
  );
}
