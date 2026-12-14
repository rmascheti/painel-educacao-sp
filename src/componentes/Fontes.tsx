import { endereco, FONTES, type Fonte } from "../dados/fontes";

/** Quando a tela usa um arquivo mais antigo da base, informe as datas dele. */
type Uso = Fonte | { fonte: Fonte; ate: string; atualizada: string };

/** Rodapé discreto com as bases de dados da tela e a última atualização de cada uma. */
export function Fontes({ usadas }: { usadas: Uso[] }) {
  return (
    <footer className="fontes">
      <p>Fontes: Portal de Dados Abertos da Prefeitura de São Paulo</p>
      <ul>
        {usadas.map((u) => {
          const f = typeof u === "string" ? u : u.fonte;
          const { nome, ate, atualizada } = typeof u === "string" ? FONTES[u] : { ...FONTES[f], ...u };
          return (
            <li key={f}>
              <a href={endereco(f)} target="_blank" rel="noreferrer">{nome}</a>: dados até {ate}, última atualização em {atualizada}
            </li>
          );
        })}
      </ul>
    </footer>
  );
}
