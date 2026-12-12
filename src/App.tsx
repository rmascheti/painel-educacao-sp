import { useEffect, useState } from "react";
import { Menu } from "./componentes/Menu";
import { PAGINAS, paginaDaUrl } from "./paginas";

export function App() {
  const [pagina, setPagina] = useState(paginaDaUrl);

  useEffect(() => {
    const mudar = () => { setPagina(paginaDaUrl()); scrollTo(0, 0); };
    addEventListener("hashchange", mudar);
    return () => removeEventListener("hashchange", mudar);
  }, []);

  useEffect(() => { document.title = `${pagina.nome} · Rede municipal de ensino`; }, [pagina]);

  return (
    <div className="app">
      <Menu paginas={PAGINAS} atual={pagina.id} />
      <main>
        <h1>{pagina.nome}</h1>
        <pagina.Tela />
      </main>
    </div>
  );
}
