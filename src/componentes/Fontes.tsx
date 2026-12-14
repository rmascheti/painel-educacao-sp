import { endereco, FONTES, type Fonte } from "../dados/fontes";

/** Rodapé discreto com as bases de dados da tela e a última atualização de cada uma. */
export function Fontes({ usadas }: { usadas: Fonte[] }) {
  return (
    <footer className="fontes">
      <p>Fontes: Portal de Dados Abertos da Prefeitura de São Paulo</p>
      <ul>
        {usadas.map((f) => (
          <li key={f}>
            <a href={endereco(f)} target="_blank" rel="noreferrer">{FONTES[f].nome}</a>: dados até {FONTES[f].ate}, última atualização em {FONTES[f].atualizada}
          </li>
        ))}
      </ul>
    </footer>
  );
}
