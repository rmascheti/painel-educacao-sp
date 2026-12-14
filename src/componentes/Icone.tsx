/** Ícones de linha, 20 × 20, um por página. */
const TRACOS: Record<string, string> = {
  inicio: "M3 9.5 10 3.5l7 6M5 8v8.5h10V8M8.5 16.5V12h3v4.5",
  vagas: "M7 9a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5ZM2.5 16.500c0-3 2-4.5 4.5-4.500s4.5 1.5 4.5 4.500M13 4.200a2.5 2.5 0 0 1 0 4.600M14.5 12.300c1.8.5 3 1.9 3 4.2",
  infraestrutura: "M4 17V3.500h8V17M12 8h4v9M2.5 17h15M6.5 6.500h3M6.5 9.500h3M6.5 12.500h3",
  orcamento: "M3 17h14M5 14v-4M10 14V4M15 14V7.5",
  servidores: "M10 9.500a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM4 17c0-3.5 2.5-5 6-5s6 1.5 6 5",
  alimentacao: "M5 3v4a2 2 0 0 0 4 0V3M7 3v14M14.5 17v-6M14.5 11c-1.5 0-2-1.5-2-3.500S13.5 3 14.5 3z",
  leis: "M10 3v14M6 17h8M4 5.500h12M4 5.500 1.800 11h4.400zM16 5.500 13.800 11h4.400zM1.800 11a2.200 2 0 0 0 4.400 0M13.800 11a2.200 2 0 0 0 4.400 0",
  metodologia: "M3 3.500h5v4H3zM12 3.500h5v4h-5zM7.5 12.500h5v4h-5zM5.5 7.500V10h9V7.500M10 10v2.5",
};

export function Icone({ nome }: { nome: string }) {
  return <svg className="icone" viewBox="0 0 20 20" aria-hidden="true"><path d={TRACOS[nome]} /></svg>;
}
