import { useEffect, useState } from "react";

/** Carrega um JSON grande só quando a tela precisa dele. `importar` deve ser uma função fixa. */
export function useArquivo<T>(importar: () => Promise<{ default: unknown }>) {
  const [conteudo, setConteudo] = useState<T>();
  const [falhou, setFalhou] = useState(false);
  useEffect(() => {
    let ativo = true;
    importar().then((m) => ativo && setConteudo(m.default as T), () => ativo && setFalhou(true));
    return () => { ativo = false; };
  }, [importar]);
  return { conteudo, falhou };
}
