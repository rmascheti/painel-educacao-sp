import { useState } from "react";
import { numero } from "../dados";
import { endereco, FONTES, type Fonte } from "../dados/fontes";

type Tabela = { id: string; nome: string; resumo: string; x: number; y: number };
const L = 230, A = 62;
const TABELAS: Tabela[] = [
  { id: "fato_ambiente", nome: "Ambientes", resumo: "tipo de espaço por escola", x: 0, y: 20 },
  { id: "fato_turma", nome: "Turmas", resumo: "vagas e matrículas", x: 0, y: 165 },
  { id: "fato_servidor", nome: "Servidores", resumo: "cargos por escola e idade", x: 0, y: 330 },
  { id: "dim_distrito", nome: "Distrito", resumo: "96 distritos", x: 385, y: 0 },
  { id: "dim_escola", nome: "Escola", resumo: "nome, tipo, rede e DRE", x: 385, y: 115 },
  { id: "dim_etapa", nome: "Etapa", resumo: "da creche ao fundamental II", x: 385, y: 230 },
  { id: "dim_tempo", nome: "Tempo", resumo: "data de cada retrato", x: 385, y: 345 },
  { id: "fato_demanda", nome: "Demanda", resumo: "matrículas e fila", x: 770, y: 20 },
  { id: "fato_orcamento", nome: "Orçamento", resumo: "previsto, entregue, congelado", x: 770, y: 165 },
  { id: "dim_classificacao", nome: "Classificação", resumo: "grupo, projeto e etapa", x: 770, y: 275 },
  { id: "fato_refeicao", nome: "Refeições", resumo: "por mês e tipo de unidade", x: 770, y: 385 },
];
/** Ligações. `parcial`: por um atributo (ano ou etapa agrupada), e não pela chave. */
const LIGACOES: [de: string, para: string, parcial?: boolean][] = [
  ["fato_ambiente", "dim_escola"], ["fato_turma", "dim_escola"], ["fato_turma", "dim_etapa"], ["fato_turma", "dim_tempo"],
  ["fato_servidor", "dim_tempo"], ["fato_servidor", "dim_escola"], ["dim_escola", "dim_distrito"],
  ["fato_demanda", "dim_distrito"], ["fato_demanda", "dim_etapa"], ["fato_demanda", "dim_tempo"],
  ["fato_orcamento", "dim_classificacao"], ["fato_orcamento", "dim_etapa", true], ["fato_orcamento", "dim_tempo", true],
  ["fato_refeicao", "dim_tempo", true],
];
const tabela = (id: string) => TABELAS.find((t) => t.id === id)!;

function linha(de: Tabela, para: Tabela) {
  if (de.x === para.x) {
    const [cima, baixo] = de.y < para.y ? [de, para] : [para, de];
    return `M${cima.x + L / 2} ${cima.y + A}V${baixo.y}`;
  }
  const direita = para.x > de.x;
  const x1 = direita ? de.x + L : de.x, x2 = direita ? para.x : para.x + L, meio = (x1 + x2) / 2;
  return `M${x1} ${de.y + A / 2}C${meio} ${de.y + A / 2} ${meio} ${para.y + A / 2} ${x2} ${para.y + A / 2}`;
}

export function Metodologia() {
  const [ativa, setAtiva] = useState<string>();
  const ligada = (id: string) => !ativa || id === ativa || LIGACOES.some(([a, b]) => (a === ativa && b === id) || (b === ativa && a === id));
  return (
    <>
      <h1>Modelo e metodologia</h1>
      <section className="cartao">
        <h2>Como os dados se ligam</h2>
        <div className="rolavel">
          <svg className="modelo" role="img" viewBox="-2 -2 1004 452" aria-label="Modelo de dados com seis tabelas de fatos (ambientes, turmas, servidores, demanda, orçamento e refeições) e cinco dimensões (distrito, escola, etapa, tempo e classificação).">
            {LIGACOES.map(([a, b, parcial]) => (
              <path key={a + b} d={linha(tabela(a), tabela(b))} className={[parcial && "parcial", ativa && (a === ativa || b === ativa ? "forte" : "fraca")].filter(Boolean).join(" ")} />
            ))}
            {TABELAS.map((t) => (
              <g key={t.id} className={`${t.id.startsWith("fato") ? "fato" : "dimensao"}${ligada(t.id) ? "" : " fraca"}`} transform={`translate(${t.x} ${t.y})`} onMouseEnter={() => setAtiva(t.id)} onMouseLeave={() => setAtiva(undefined)}>
                <rect width={L} height={A} rx="8" /><text x="14" y="26" className="titulo">{t.nome}</text><text x="14" y="47">{t.resumo}</text>
              </g>
            ))}
          </svg>
        </div>
        <ul className="legenda">
          <li><i style={{ background: "#e30513" }} />Fatos: o que é medido</li>
          <li><i style={{ background: "#05647d" }} />Dimensões: como filtrar e agrupar</li>
          <li><svg width="28" height="4" aria-hidden="true"><path d="M0 2H28" stroke="#6a6264" strokeWidth="2" strokeDasharray="5 4" /></svg>Ligação por atributo, não por chave</li>
        </ul>
      </section>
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
      <div className="dupla">
        <section className="cartao texto">
          <h2>Critérios</h2>
          <ul>
            <li><b>No limite:</b> 98% ou mais das vagas ocupadas. <b>Adequado:</b> 95% a 97,9%. <b>Com sobra:</b> menos de 95%.</li>
            <li><b>Falta de espaço:</b> 4 espaços na educação infantil e 5 no fundamental. Unidades com menos de 5 tipos de ambiente no cadastro ficam fora.</li>
            <li><b>Fila:</b> crianças na fila divididas por matriculadas mais fila.</li>
            <li><b>Entregue:</b> valor liquidado dividido pelo orçado atualizado.</li>
            <li><b>Sem cargo efetivo:</b> contratados e outros vínculos, sobre todos os cargos de professor da rede direta.</li>
            <li><b>60 anos ou mais:</b> só entre os efetivos, como sinal de reposição futura.</li>
          </ul>
        </section>
        <section className="cartao texto">
          <h2>Limitações</h2>
          <ul>
            <li>Os limites são critérios deste painel, não normas oficiais. A exceção é o de 30% sem cargo efetivo, do Plano Nacional de Educação, que vale para a rede inteira.</li>
            <li>"Vagas" são as das turmas abertas, não a capacidade do prédio.</li>
            <li>Um espaço sem registro pode existir na escola.</li>
            <li>As bases têm datas diferentes. Vagas e fila não devem ser subtraídas.</li>
            <li>2026 ainda não fechou no orçamento, e os valores não têm correção pela inflação.</li>
            <li>Os dados não mostram quais professores já podem se aposentar.</li>
            <li>Refeições só são mostradas em 2025, porque a forma de contagem mudou.</li>
          </ul>
        </section>
      </div>
      <p className="apoio">O modelo só é publicado se passar em 29 verificações: chaves únicas, totais conservados e comparação entre fontes. Exemplo: as {numero(267826)} matrículas do Fundamental I em dez/25, contadas pelas turmas, diferem 0,1% das publicadas na base de demanda.</p>
    </>
  );
}
