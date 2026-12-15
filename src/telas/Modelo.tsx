import { useState } from "react";
import { Abas } from "../componentes/Abas";
import { Legenda } from "../componentes/Legenda";

type Tabela = { nome: string; linhas: [string, string] };
/** Fatos: medidas e o que é cada linha. Dimensões: atributos. */
const TABELAS: Record<string, Tabela> = {
  turma: { nome: "Turmas", linhas: ["vagas e matrículas", "uma linha por turma e data"] },
  demanda: { nome: "Demanda", linhas: ["matrículas e crianças na fila", "uma linha por distrito, etapa e data"] },
  ambiente: { nome: "Ambientes", linhas: ["espaços registrados", "uma linha por escola e tipo de espaço"] },
  orcamento: { nome: "Orçamento", linhas: ["previsto, congelado e entregue", "uma linha por classificação e ano"] },
  servidor: { nome: "Servidores", linhas: ["cargos", "uma linha por escola, cargo, vínculo e idade"] },
  refeicao: { nome: "Refeições", linhas: ["refeições e dias letivos", "uma linha por tipo de unidade e mês"] },
  preco: { nome: "Preços", linhas: ["valor pago por refeição", "uma linha por região, refeição e ano"] },
  distrito: { nome: "Distrito", linhas: ["os 96 distritos da cidade", "usado nos mapas"] },
  escola: { nome: "Escola", linhas: ["nome, tipo e rede", "região (DRE) e distrito"] },
  etapa: { nome: "Etapa", linhas: ["creche, pré-escola,", "fundamental I e II e outras"] },
  tempo: { nome: "Tempo", linhas: ["data, mês e ano", "de cada base"] },
  classificacao: { nome: "Classificação", linhas: ["tipo de gasto, projeto", "e origem do dinheiro"] },
  regiao: { nome: "Região", linhas: ["as 13 diretorias regionais", "de educação (DREs)"] },
  tipo: { nome: "Tipo de unidade", linhas: ["creche, EMEI, EMEF e outros,", "como no relatório de refeições"] },
  macroetapa: { nome: "Macroetapa", linhas: ["infantil, fundamental e outras", "liga o gasto às etapas"] },
};
type Tema = { id: string; nome: string; fatos: string[]; dimensoes: string[]; ligacoes: [string, string][]; respostas: string[] };
const TEMAS: Tema[] = [
  { id: "vagas", nome: "Matrículas e vagas", fatos: ["turma", "demanda"], dimensoes: ["escola", "distrito", "etapa", "tempo"],
    ligacoes: [["turma", "escola"], ["turma", "etapa"], ["turma", "tempo"], ["demanda", "distrito"], ["demanda", "etapa"], ["demanda", "tempo"], ["escola", "distrito"]],
    respostas: ["Taxa de ocupação por região, distrito e escola", "Fila de creche e vagas livres no mesmo distrito", "Mudança nas matrículas de jun/25 a jun/26"] },
  { id: "infraestrutura", nome: "Infraestrutura", fatos: ["ambiente", "turma"], dimensoes: ["escola", "distrito", "etapa"],
    ligacoes: [["ambiente", "escola"], ["turma", "escola"], ["turma", "etapa"], ["escola", "distrito"]],
    respostas: ["Escolas sem cada espaço, por etapa", "Alunos nas escolas onde falta o espaço"] },
  { id: "orcamento", nome: "Orçamento", fatos: ["orcamento"], dimensoes: ["tempo", "classificacao", "macroetapa", "etapa"],
    ligacoes: [["orcamento", "tempo"], ["orcamento", "classificacao"], ["classificacao", "macroetapa"], ["macroetapa", "etapa"]],
    respostas: ["Taxa de entrega por tipo de gasto e ano", "Situação dos maiores projetos", "Mudança no previsto por etapa"] },
  { id: "servidores", nome: "Servidores", fatos: ["servidor"], dimensoes: ["escola", "distrito", "regiao", "tempo"],
    ligacoes: [["servidor", "escola"], ["servidor", "regiao"], ["servidor", "tempo"], ["escola", "distrito"]],
    respostas: ["Professores sem cargo efetivo, até a escola", "Professores com 60 anos ou mais", "Mudança ano a ano"] },
  { id: "alimentacao", nome: "Alimentação", fatos: ["preco", "refeicao", "turma", "orcamento"], dimensoes: ["regiao", "tipo", "tempo", "classificacao"],
    ligacoes: [["preco", "regiao"], ["preco", "tempo"], ["refeicao", "tipo"], ["refeicao", "tempo"], ["turma", "tipo"], ["turma", "tempo"], ["orcamento", "tempo"], ["orcamento", "classificacao"]],
    respostas: ["Regiões que pagam mais por refeição", "Meses abaixo do mínimo de refeições na creche", "Dinheiro do PNAE ainda sem entrega"] },
];

const L = 330, A = 84, PASSO = 102, X2 = 470, ALTURA = 3 * PASSO + A;
/** Distribui a coluna no centro da altura, que é igual em todos os temas. */
const posicoes = (ids: string[], x: number) => ids.map((id, i) => ({ id, x, y: (ALTURA - (ids.length - 1) * PASSO - A) / 2 + i * PASSO }));

/** Modelo de dados por tema: só as tabelas usadas em cada tela e como elas se ligam. */
export function Modelo({ aba }: { aba?: string }) {
  const tema = TEMAS.find((t) => t.id === aba) ?? TEMAS[0];
  const [foco, setFoco] = useState<string>();
  const caixas = [...posicoes(tema.fatos, 0), ...posicoes(tema.dimensoes, X2)];
  const caixa = (id: string) => caixas.find((c) => c.id === id)!;
  const ativa = foco && caixas.some((c) => c.id === foco) ? foco : undefined;
  const ligada = (id: string) => !ativa || id === ativa || tema.ligacoes.some((l) => l.includes(id) && l.includes(ativa));
  const nomes = (ids: string[]) => ids.map((id) => TABELAS[id].nome).join(", ");
  return (
    <section className="cartao">
      <div className="cabeca">
        <h2>Como os dados se ligam</h2>
        <Abas pagina="metodologia" abas={TEMAS} atual={tema.id} />
      </div>
      <Legenda itens={[{ nome: "Fato", cores: ["#e30513"] }, { nome: "Dimensão", cores: ["#05647d"] }]} />
      <div className="por-tema">
        <div className="rolavel">
          <svg className="modelo" role="img" viewBox={`-2 -2 ${X2 + L + 4} ${ALTURA + 4}`} aria-label={`${tema.nome}: ${nomes(tema.fatos)}, com filtros por ${nomes(tema.dimensoes)}.`}>
            {tema.ligacoes.map(([a, b]) => {
              const de = caixa(a), para = caixa(b), y1 = de.y + A / 2, y2 = para.y + A / 2, meio = (L + X2) / 2;
              const d = de.x === para.x ? `M${de.x + L / 2} ${de.y + A}V${para.y}` : `M${L} ${y1}C${meio} ${y1} ${meio} ${y2} ${X2} ${y2}`;
              return <path key={a + b} d={d} className={ativa && (a === ativa || b === ativa ? "forte" : "fraca")} />;
            })}
            {caixas.map((c) => (
              <g key={c.id} className={`${c.x ? "dimensao" : "fato"}${ligada(c.id) ? "" : " fraca"}`} transform={`translate(${c.x} ${c.y})`} onMouseEnter={() => setFoco(c.id)} onMouseLeave={() => setFoco(undefined)}>
                <rect width={L} height={A} rx="8" />
                <text x="16" y="27" className="titulo">{TABELAS[c.id].nome}</text>
                {TABELAS[c.id].linhas.map((l, i) => <text key={l} x="16" y={49 + i * 20}>{l}</text>)}
              </g>
            ))}
          </svg>
        </div>
        <div>
          <h3>O que isso permite ver</h3>
          <ul>{tema.respostas.map((r) => <li key={r}>{r}</li>)}</ul>
          <a className="botao" href={`#${tema.id}`}>Ver {tema.nome}</a>
        </div>
      </div>
    </section>
  );
}
