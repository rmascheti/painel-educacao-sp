import { useEffect, useState } from "react";
import { Menu } from "./componentes/Menu";
import { Topo } from "./componentes/Topo";
import { NOME_PAINEL, PAGINAS, rotaDaUrl } from "./paginas";

const CHAVE = "menu-aberto";
const telaPequena = () => matchMedia("(max-width: 760px)").matches;

/** No computador, vale a última escolha da pessoa. No celular, o menu começa fechado. */
function menuInicial() {
  if (telaPequena()) return false;
  try { return localStorage.getItem(CHAVE) !== "nao"; } catch { return true; }
}

export function App() {
  const [{ pagina, aba }, setRota] = useState(rotaDaUrl);
  const [menuAberto, setMenuAberto] = useState(menuInicial);

  useEffect(() => {
    const mudar = () => {
      setRota(rotaDaUrl());
      scrollTo(0, 0);
      if (telaPequena()) setMenuAberto(false);
    };
    addEventListener("hashchange", mudar);
    return () => removeEventListener("hashchange", mudar);
  }, []);

  useEffect(() => { document.title = `${pagina.nome} · ${NOME_PAINEL}`; }, [pagina]);

  const alternarMenu = () => {
    setMenuAberto(!menuAberto);
    if (!telaPequena()) try { localStorage.setItem(CHAVE, menuAberto ? "nao" : "sim"); } catch { /* sem armazenamento: só não lembra a escolha */ }
  };

  return (
    <>
      <Topo menuAberto={menuAberto} alternarMenu={alternarMenu} />
      <div className={menuAberto ? "app" : "app sem-menu"}>
        {menuAberto && <Menu paginas={PAGINAS} atual={pagina.id} />}
        <main><pagina.Tela aba={aba} /></main>
      </div>
    </>
  );
}
