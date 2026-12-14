import type { Pagina } from "../paginas";
import { Icone } from "./Icone";

export function Menu({ paginas, atual }: { paginas: Pagina[]; atual: string }) {
  return (
    <aside className="menu">
      <nav aria-label="Páginas do painel">
        {paginas.map((p) => (
          <a key={p.id} href={`#${p.id}`} aria-current={p.id === atual ? "page" : undefined}><Icone nome={p.id} />{p.nome}</a>
        ))}
      </nav>
      <p className="fonte">Dados abertos da Prefeitura de São Paulo. Não é uma publicação oficial.</p>
    </aside>
  );
}
