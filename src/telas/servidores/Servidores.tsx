import { Abas } from "../../componentes/Abas";
import { Fontes } from "../../componentes/Fontes";
import { Com60 } from "./Com60";
import { Efetivos } from "./Efetivos";

const ABAS = [{ id: "efetivos", nome: "Cargos efetivos", Tela: Efetivos }, { id: "60-ou-mais", nome: "60 anos ou mais", Tela: Com60 }];

export function Servidores({ aba }: { aba?: string }) {
  const atual = ABAS.find((a) => a.id === aba) ?? ABAS[0];
  return (
    <>
      <header className="cabeca"><h1>Servidores</h1><Abas pagina="servidores" abas={ABAS} atual={atual.id} /></header>
      <atual.Tela key={atual.id} />
      <Fontes usadas={["servidores", "turmas"]} />
    </>
  );
}
