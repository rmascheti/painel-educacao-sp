import { useState } from "react";
import { Caminho, type Nivel } from "../componentes/Caminho";
import { Dica } from "../componentes/Dica";
import { Legenda } from "../componentes/Legenda";
import { contornoDistrito, contornoRegiao, Mapa, type Area } from "../componentes/Mapa";
import { dados, numero, porcento } from "../dados";
import { tom, tonsExplicados, TONS_COMPARACAO } from "../dados/comparacao";
import { useArquivo } from "../dados/useArquivo";

const s = dados.servidores;
const DISTRITOS = dados.vagas.distritos as Record<string, { nome: string; dre: string }>;

/** Mapa e lista de professores com 60 anos ou mais: cidade → região → distrito → escolas. */
export function ProfessoresPorRegiao() {
  const [regiao, setRegiao] = useState<string>();
  const [distrito, setDistrito] = useState<string>();

  const linhas = (regiao
    ? s.distritos.filter((d) => DISTRITOS[d.id].dre === regiao).map((d) => ({ ...d, id: String(d.id), nome: DISTRITOS[d.id].nome }))
    : s.regioes.map((r) => ({ ...r, id: r.nome }))
  ).sort((a, b) => b.valor - a.valor || b.com60 - a.com60);

  const abrir = (id: string) => (regiao ? setDistrito(id) : setRegiao(id));
  const anteriores: Nivel[] = [];
  if (regiao) anteriores.push({ nome: "Todas as regiões", abrir: () => { setDistrito(undefined); setRegiao(undefined); } });
  if (regiao && distrito) anteriores.push({ nome: regiao, abrir: () => setDistrito(undefined) });

  const ativas: Area[] = linhas.map((r, i) => {
    const cor = tom(r.valor, s.valor);
    return {
      id: r.id, nome: r.nome, cor, d: regiao ? contornoDistrito(r.id) : contornoRegiao(r.id).d,
      detalhe: `${porcento(r.valor, 1)} · ${numero(r.com60)} de ${numero(r.total)}`,
      ...(!regiao && { numero: i + 1, centro: contornoRegiao(r.id).centro, numeroClaro: cor === TONS_COMPARACAO.at(-1) }),
    };
  });
  const comDados = new Set(linhas.map((r) => r.id));
  const inativas: Area[] = regiao
    ? Object.keys(DISTRITOS).filter((id) => !comDados.has(id)).map((id) => ({ id, nome: "", detalhe: "", d: contornoDistrito(id), cor: "#f1eced", inativa: true }))
    : [];
  const foco = regiao ? Object.keys(DISTRITOS).filter((id) => DISTRITOS[id].dre === regiao).map(contornoDistrito) : undefined;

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
      <div className="lado">
        <div>
          <Mapa
            titulo="Professores efetivos com 60 anos ou mais. Os números seguem a lista." areas={[...inativas, ...ativas]} foco={foco}
            selecionada={distrito} aoClicar={abrir} voltar={anteriores.at(-1)}
          />
          <Legenda itens={[{ nome: "Mais professores com 60 anos ou mais", cores: TONS_COMPARACAO }]} />
        </div>
        <div className="lista">
          {regiao && <Caminho anteriores={anteriores} atual={distrito ? DISTRITOS[distrito].nome : regiao} />}
          <div className="rolavel">
            {distrito ? <Escolas distrito={Number(distrito)} /> : (
              <table>
                <thead><tr>{!regiao && <th>#</th>}<th>{regiao ? "Distrito" : "Região (DRE)"}</th><th className="num">60 ou mais</th><th className="num">Proporção</th></tr></thead>
                <tbody>
                  {linhas.map((r, i) => (
                    <tr key={r.id} className="clicavel" onClick={() => abrir(r.id)}>
                      {!regiao && <td>{i + 1}</td>}
                      <td><i className="amostra" style={{ background: tom(r.valor, s.valor) }} /><button type="button">{r.nome}</button></td>
                      <td className="num">{numero(r.com60)} de {numero(r.total)}</td><td className="num"><strong>{porcento(r.valor, 1)}</strong></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>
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
