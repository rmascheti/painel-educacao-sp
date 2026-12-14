import { useState } from "react";
import { Dica } from "../componentes/Dica";
import { MapaNiveis, type Local } from "../componentes/MapaNiveis";
import { dados, numero, porcento } from "../dados";
import { tonsExplicados } from "../dados/comparacao";
import { useArquivo } from "../dados/useArquivo";

const s = dados.servidores;
const contar = <T extends { com60: number; total: number }>(l: T) => ({ ...l, parte: l.com60, todo: l.total });

/** Mapa e quadro de professores com 60 anos ou mais. */
export function ProfessoresPorRegiao() {
  const [local, setLocal] = useState<Local>({});
  return (
    <section className="cartao">
      <h2>
        Professores com 60 anos ou mais, por região
        <Dica
          sobre="Professores com 60 anos ou mais"
          resumo="Onde a reposição de professores pode ser necessária primeiro."
          itens={tonsExplicados(porcento(s.valor, 1))}
          atencao="Os dados não mostram quem já pode se aposentar."
          nota="Quem tem dois cargos conta duas vezes. Quem trabalha fora das escolas não entra nos distritos."
          dados="dez/25"
        />
      </h2>
      <MapaNiveis
        titulo="Professores efetivos com 60 anos ou mais" media={s.valor} legenda="Mais professores com 60 anos ou mais" colunas={["60 ou mais", "Proporção"]}
        regioes={s.regioes.map(contar)} distritos={s.distritos.map(contar)} local={local} aoMudar={setLocal}
        escolas={(d) => <Escolas distrito={d} />}
      />
    </section>
  );
}

/** `com60` nulo: 0 a 2 professores, sem o número exato para não indicar a idade de ninguém. */
type Linha = [nome: string, distrito: number, total: number, com60: number | null];
const importar = () => import("../dados/professores.json");

function Escolas({ distrito }: { distrito: number }) {
  const { conteudo, falhou } = useArquivo<Linha[]>(importar);
  if (falhou) return <p className="apoio">Não foi possível carregar as escolas. Recarregue a página.</p>;
  if (!conteudo) return <p className="apoio">Carregando escolas…</p>;
  const linhas = conteudo.filter((l) => l[1] === distrito).sort((a, b) => (b[3] ?? 0) - (a[3] ?? 0) || a[0].localeCompare(b[0]));
  return (
    <table>
      <thead><tr><th>Escola</th><th className="num">60 ou mais</th><th className="num">Professores</th></tr></thead>
      <tbody>
        {linhas.map(([nome, , total, com60], i) => (
          <tr key={i}><td className="quebra">{nome}</td><td className="num"><strong>{com60 ?? "até 2"}</strong></td><td className="num">{numero(total)}</td></tr>
        ))}
      </tbody>
    </table>
  );
}
