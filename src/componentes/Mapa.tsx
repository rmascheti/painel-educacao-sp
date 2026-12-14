import { useId, useState, type MouseEvent } from "react";
import type { Nivel } from "./Caminho";
import { DISTRITOS } from "../dados";
import mapa from "../dados/mapa.json";

export type Area = {
  id: string; d: string; cor: string; nome: string; detalhe: string;
  /** Só desenho de fundo, sem dica nem clique. */
  inativa?: boolean;
  /** Dentro da região aberta, mas sem o que o mapa mede: listras e motivo na dica. */
  semDados?: boolean;
};

export const contornoDistrito = (id: number | string) => (mapa.distritos as Record<string, string>)[id];
export const contornoRegiao = (nome: string) => (mapa.regioes as Record<string, string>)[nome];

/** Mesmas listras do mapa, para a legenda. */
export const LISTRAS = "repeating-linear-gradient(135deg, #a89fa1 0 1.5px, #f7f5f5 1.5px 5px)";

/** Distritos sem dados quando há uma região aberta: os dela, com o motivo, e os de fora, só como fundo. */
export function distritosSemDados(regiao: string, comDados: string[], motivo: string): Area[] {
  return Object.entries(DISTRITOS).filter(([id]) => !comDados.includes(id)).map(([id, d]) => {
    const dentro = d.dre === regiao;
    return { id, nome: d.nome, detalhe: motivo, d: contornoDistrito(id), cor: "#f1eced", semDados: dentro, inativa: !dentro };
  });
}

/** Enquadra as áreas pedidas, com folga, mantendo a proporção do mapa inteiro. */
function enquadrar(caminhos: string[]) {
  const n = caminhos.join(" ").match(/[\d.]+/g)!.map(Number);
  const xs = n.filter((_, i) => i % 2 === 0), ys = n.filter((_, i) => i % 2 === 1);
  const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  const escala = Math.max((x1 - x0) / mapa.largura, (y1 - y0) / mapa.altura) * 1.1;
  const w = mapa.largura * escala, h = mapa.altura * escala;
  return [(x0 + x1 - w) / 2, (y0 + y1 - h) / 2, w, h];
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
  const listras = useId();
  const quadro = foco ? enquadrar(foco) : [0, 0, mapa.largura, mapa.altura];
  const passo = quadro[2] / 70;
  const escolhida = areas.find((a) => a.id === selecionada);
  return (
    <div className="mapa" onMouseLeave={() => setDica(undefined)}>
      <svg role="img" aria-label={titulo} viewBox={quadro.join(" ")}>
        <pattern id={listras} width={passo} height={passo} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect width={passo} height={passo} fill="#f7f5f5" /><rect width={passo * 0.28} height={passo} fill="#a89fa1" />
        </pattern>
        {areas.map((a) => (
          <path
            key={a.id} d={a.d} fill={a.semDados ? `url(#${listras})` : a.cor} className={a.inativa || a.semDados ? undefined : aoClicar && "clicavel"}
            onMouseMove={a.inativa ? () => setDica(undefined) : mover(a)}
            onClick={a.inativa || a.semDados ? undefined : () => { setDica(undefined); aoClicar?.(a.id); }}
          />
        ))}
        {escolhida && <path d={escolhida.d} className="contorno" />}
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
