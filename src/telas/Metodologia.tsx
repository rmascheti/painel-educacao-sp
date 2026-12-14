import { endereco, FONTES, type Fonte } from "../dados/fontes";
import { Modelo } from "./Modelo";

export function Metodologia({ aba }: { aba?: string }) {
  return (
    <>
      <header className="cabeca">
        <h1>Modelo e metodologia</h1>
        <a className="botao" href="./regras-de-negocio-e-etl.pdf" download>Baixar regras de negócio e ETL (PDF)</a>
      </header>
      <Modelo aba={aba} />
      <section className="cartao">
        <h2>Fontes</h2>
        <p className="apoio">Portal de Dados Abertos da Prefeitura de São Paulo</p>
        <div className="rolavel">
          <table>
            <thead><tr><th>Base</th><th>Uso no painel</th><th>Referência</th><th>Última atualização</th></tr></thead>
            <tbody>
              {(Object.keys(FONTES) as Fonte[]).map((f) => (
                <tr key={f}><th scope="row"><a className="externo" href={endereco(f)} target="_blank" rel="noreferrer">{FONTES[f].nome}</a></th><td>{FONTES[f].uso}</td><td>{FONTES[f].referencia}</td><td>{FONTES[f].atualizada}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}
