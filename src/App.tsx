import { useEffect, useState } from "react";
import { Menu } from "./componentes/Menu";
import { PAGINAS, rotaDaUrl } from "./paginas";

export function App() {
  const [{ pagina, aba }, setRota] = useState(rotaDaUrl);

  useEffect(() => {
    const mudar = () => { setRota(rotaDaUrl()); scrollTo(0, 0); };
    addEventListener("hashchange", mudar);
    return () => removeEventListener("hashchange", mudar);
  }, []);

  useEffect(() => { document.title = `${pagina.nome} · Rede municipal de ensino`; }, [pagina]);

  return (
    <div className="app">
      <Menu paginas={PAGINAS} atual={pagina.id} />
      <main>
        <pagina.Tela aba={aba} />
      </main>
    </div>
  );
}
