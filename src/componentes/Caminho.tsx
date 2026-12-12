export type Nivel = { nome: string; abrir: () => void };

/** Caminho até o nível atual. Cada nível anterior é um botão. */
export function Caminho({ anteriores, atual }: { anteriores: Nivel[]; atual: string }) {
  return (
    <nav className="caminho" aria-label="Nível do mapa">
      {anteriores.map((n) => (
        <span key={n.nome}><button type="button" onClick={n.abrir}>{n.nome}</button><span aria-hidden="true"> › </span></span>
      ))}
      <strong aria-current="true">{atual}</strong>
    </nav>
  );
}
