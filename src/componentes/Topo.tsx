import { NOME_PAINEL } from "../paginas";

/** Barra fixa com o botão do menu e o nome do painel. */
export function Topo({ menuAberto, alternarMenu }: { menuAberto: boolean; alternarMenu: () => void }) {
  return (
    <header className="topo">
      <button type="button" aria-label={menuAberto ? "Ocultar menu" : "Mostrar menu"} aria-expanded={menuAberto} onClick={alternarMenu}>
        <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M2 5h16M2 10h16M2 15h16" /></svg>
      </button>
      <a href="#inicio"><img src="./icone.svg" alt="" />{NOME_PAINEL}</a>
    </header>
  );
}
