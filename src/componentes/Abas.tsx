export type Aba = { id: string; nome: string };

/** Seletor no topo da tela. Cada aba tem endereço próprio: #pagina/aba. */
export function Abas({ pagina, abas, atual }: { pagina: string; abas: Aba[]; atual: string }) {
  return (
    <nav className="abas" aria-label="Etapa">
      {abas.map((a) => (
        <a key={a.id} href={`#${pagina}/${a.id}`} aria-current={a.id === atual ? "page" : undefined}>{a.nome}</a>
      ))}
    </nav>
  );
}
