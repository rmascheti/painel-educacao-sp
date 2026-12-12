import { useState, type MouseEvent } from "react";
import type { Nivel } from "./Caminho";
import mapa from "../dados/mapa.json";

export type Area = {
  id: string; d: string; cor: string; nome: string; detalhe: string;
  numero?: number; centro?: number[]; numeroClaro?: boolean; inativa?: boolean;
};

export const contornoDistrito = (id: number | string) => (mapa.distritos as Record<string, string>)[id];
export const contornoRegiao = (nome: string) => (mapa.regioes as Record<string, { d: string; centro: number[] }>)[nome];

/** Enquadra as áreas pedidas, com folga, mantendo a proporção do mapa inteiro. */
function enquadrar(caminhos: string[]) {
  const n = caminhos.join(" ").match(/[\d.]+/g)!.map(Number);
  const xs = n.filter((_, i) => i % 2 === 0), ys = n.filter((_, i) => i % 2 === 1);
  const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  const escala = Math.max((x1 - x0) / mapa.largura, (y1 - y0) / mapa.altura) * 1.1;
  const w = mapa.largura * escala, h = mapa.altura * escala;
  return `${(x0 + x1 - w) / 2} ${(y0 + y1 - h) / 2} ${w} ${h}`;
}

type Props = {
  titulo: string; areas: Area[]; foco?: string[]; selecionada?: string;
  aoClicar?: (id: string) => void;
  /** Nível anterior: mostra o botão de voltar sobre o mapa. */
  voltar?: Nivel;
};

/**
 * Mapa clicável com dica ao passar o mouse. A lista ao lado do mapa traz os mesmos
 * dados e botões, então quem usa teclado ou leitor de tela não depende dele.
 */
export function Mapa({ titulo, areas, foco, selecionada, aoClicar, voltar }: Props) {
  const [dica, setDica] = useState<{ area: Area; x: number; y: number }>();
  const mover = (area: Area) => (e: MouseEvent<SVGPathElement>) => {
    const r = e.currentTarget.ownerSVGElement!.parentElement!.getBoundingClientRect();
    setDica({ area, x: e.clientX - r.left, y: e.clientY - r.top });
  };
  const escolhida = areas.find((a) => a.id === selecionada);
  return (
    <div className="mapa" onMouseLeave={() => setDica(undefined)}>
      <svg role="img" aria-label={titulo} viewBox={foco ? enquadrar(foco) : `0 0 ${mapa.largura} ${mapa.altura}`}>
        {areas.map((a) => (
          <path
            key={a.id} d={a.d} fill={a.cor} className={a.inativa ? "inativa" : aoClicar && "clicavel"}
            onMouseMove={a.inativa ? () => setDica(undefined) : mover(a)}
            onClick={a.inativa ? undefined : () => { setDica(undefined); aoClicar?.(a.id); }}
          />
        ))}
        {escolhida && <path d={escolhida.d} className="contorno" />}
        {areas.map((a) => a.numero && a.centro && (
          <text key={a.id} x={a.centro[0]} y={a.centro[1]} fill={a.numeroClaro ? "#fff" : undefined}>{a.numero}</text>
        ))}
      </svg>
      {voltar && <button type="button" className="voltar" aria-label={`Voltar para ${voltar.nome}`} onClick={voltar.abrir}>← Voltar</button>}
      {dica && (
        <div className="dica-mapa" aria-hidden="true" style={{ left: dica.x, top: dica.y }}>
          <b>{dica.area.nome}</b>{dica.area.detalhe}
        </div>
      )}
    </div>
  );
}
