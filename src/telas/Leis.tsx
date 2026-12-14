import type { ReactNode } from "react";
import { Fontes } from "../componentes/Fontes";
import { dados, numero, porcento } from "../dados";

const { vagas, infra, orcamento, servidores } = dados;
const fundamental = infra.etapas.find((e) => e.nome === "Fundamental")!;
const semEspaco = (nome: string) => fundamental.espacos.find((e) => e.nome === nome)!.sem;

const PLANALTO = "https://www.planalto.gov.br/ccivil_03/";
const PNE = `${PLANALTO}_ato2023-2026/2026/lei/l15388.htm`;
const CONSTITUICAO = `${PLANALTO}constituicao/constituicao.htm`;

type Regra = { texto: ReactNode; norma: string; href: string };
type Tema = { nome: string; regras: Regra[]; numeros: { valor: string; nome: string }[]; nota: ReactNode; href: string; tela: string };

/** Textos conferidos nas normas em 14/12/2026 (D-052). */
const TEMAS: Tema[] = [
  {
    nome: "Vaga em creche",
    regras: [
      { texto: <><b>Atender 100% da procura</b> por creche até 2036.</>, norma: "Plano Nacional de Educação, meta 1.a", href: PNE },
      { texto: <>A família pode <b>exigir a vaga</b> na Justiça.</>, norma: "STF, Tema 548", href: "https://portal.stf.jus.br/jurisprudenciaRepercussao/tema.asp?num=548" },
      { texto: <>O município deve levantar a procura todo ano e <b>planejar novas vagas</b> onde faltar.</>, norma: "Lei 14.851/2024", href: `${PLANALTO}_ato2023-2026/2024/lei/L14851.htm` },
      { texto: <><b>Manter a fila zerada.</b></>, norma: "Programa de Metas 2025–2028, meta 77", href: "https://prefeitura.sp.gov.br/documents/d/planejamento/00_balanco_semestral_jun_26_vf_-pdf" },
    ],
    numeros: [
      { valor: numero(vagas.fila.total), nome: "crianças na fila em ago/26" },
      { valor: numero(vagas.fila.mais30), nome: "na fila pelo critério da Prefeitura" },
    ],
    nota: <>A Prefeitura conta só quem espera <b>há mais de 30 dias, sem escolher uma escola</b>. O painel conta todas as crianças.</>,
    href: "#vagas/creche", tela: "Matrículas e vagas",
  },
  {
    nome: "Espaços nas escolas",
    regras: [
      { texto: <>Toda escola pública deve ter <b>biblioteca, laboratórios, quadra coberta, refeitório e acessibilidade</b>, conforme a etapa.</>, norma: "LDB, art. 25-A (Lei 15.360/2026)", href: `${PLANALTO}_ato2023-2026/2026/lei/L15360.htm` },
      { texto: <>Garantir condições mínimas de infraestrutura em todas as escolas <b>até 2029</b>.</>, norma: "Plano Nacional de Educação, meta 19.c", href: PNE },
    ],
    numeros: [
      { valor: numero(semEspaco("Lab. de ciências")), nome: "escolas sem laboratório de ciências" },
      { valor: numero(semEspaco("Sanitário acessível")), nome: "escolas sem sanitário acessível" },
    ],
    nota: <>De {numero(fundamental.unidades)} escolas de ensino fundamental. O espaço pode existir e não estar no cadastro.</>,
    href: "#infraestrutura/fundamental", tela: "Infraestrutura",
  },
  {
    nome: "Dinheiro da educação",
    regras: [
      { texto: <>Aplicar no ensino ao menos <b>25% da receita de impostos</b>.</>, norma: "Constituição, art. 212", href: CONSTITUICAO },
      { texto: <>Na cidade de São Paulo, o mínimo sobe para <b>31%</b> e inclui a educação inclusiva.</>, norma: "Lei Orgânica do Município, art. 208", href: "https://legislacao.prefeitura.sp.gov.br/lei-0-de-04-de-abril-de-1990" },
    ],
    numeros: [{ valor: porcento((orcamento.total.liquidado / orcamento.total.orcado) * 100), nome: "do orçamento de 2026 entregue até 19/11" }],
    nota: <>O painel mostra se o dinheiro previsto virou entrega. Ele <b>não calcula os mínimos</b>, que dependem da receita de impostos.</>,
    href: "#orcamento", tela: "Orçamento",
  },
  {
    nome: "Professores efetivos",
    regras: [
      { texto: <>Ter <b>no máximo 30%</b> dos profissionais do magistério sem cargo efetivo até 2031.</>, norma: "Plano Nacional de Educação, meta 17.d", href: PNE },
    ],
    numeros: [
      { valor: porcento(servidores.vinculo.valor), nome: "dos cargos de professor não são efetivos" },
      { valor: numero(servidores.com60), nome: "professores efetivos com 60 anos ou mais" },
    ],
    nota: <>Dados de dez/25. A cidade está dentro do limite, mas as <b>aposentadorias</b> podem mudar isso se não houver reposição.</>,
    href: "#servidores/efetivos", tela: "Servidores",
  },
];

export function Leis() {
  return (
    <>
      <h1>Leis e metas</h1>
      {TEMAS.map((t) => (
        <section key={t.nome} className="cartao lei">
          <div>
            <h2>{t.nome}</h2>
            <ul>
              {t.regras.map((r) => (
                <li key={r.norma}><p>{r.texto}</p><a className="externo" href={r.href} target="_blank" rel="noreferrer">{r.norma}</a></li>
              ))}
            </ul>
          </div>
          <div>
            <h3>No painel</h3>
            <dl>{t.numeros.map((n) => <div key={n.nome}><dd className="numero">{n.valor}</dd><dt>{n.nome}</dt></div>)}</dl>
            <p className="apoio">{t.nota}</p>
            <a className="botao" href={t.href}>Ver {t.tela}</a>
          </div>
        </section>
      ))}
      <Fontes usadas={["turmas", "demanda", "ambientes", "orcamento", "servidores"]} />
    </>
  );
}
