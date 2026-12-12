import type { Pagina } from "../paginas";

export function Menu({ paginas, atual }: { paginas: Pagina[]; atual: string }) {
  return (
    <aside className="menu">
      <p className="marca">Rede municipal de ensino</p>
      <nav aria-label="Páginas do painel">
        {paginas.map((p) => (
          <a key={p.id} href={`#${p.id}`} aria-current={p.id === atual ? "page" : undefined}>{p.nome}</a>
        ))}
      </nav>
      <p className="fonte">Dados abertos da Prefeitura de São Paulo. Não é uma publicação oficial.</p>
    </aside>
  );
}
