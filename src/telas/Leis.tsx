import type { ReactNode } from "react";
import { Fontes } from "../componentes/Fontes";
import { dados, numero, porcento } from "../dados";

const { vagas, infra, orcamento, servidores, alimentacao } = dados;
/** A norma existe, mas as bases usadas não medem o cumprimento. */
const SEM_DADO = "Sem dado";
const abaixo = alimentacao.creches[0].meses.filter((m) => m.valor < 3);
const fundamental = infra.etapas.find((e) => e.nome === "Fundamental")!;
const semEspaco = (nome: string) => fundamental.espacos.find((e) => e.nome === nome)!.sem;

const PLANALTO = "https://www.planalto.gov.br/ccivil_03/";
const PNE = `${PLANALTO}_ato2023-2026/2026/lei/l15388.htm`;
const CONSTITUICAO = `${PLANALTO}constituicao/constituicao.htm`;

type Regra = { texto: ReactNode; norma: string; href: string };
type Tema = { nome: string; regras: Regra[]; numeros: { valor: string; nome: string }[]; href: string; tela: string };

/** Textos conferidos nas normas em 14/12/2026 (D-052). */
const TEMAS: Tema[] = [
  {
    nome: "Vaga em creche",
    regras: [
      { texto: <><b>Atender 100% da procura</b> por creche até 2036.</>, norma: "Plano Nacional de Educação, meta 1.a", href: PNE },
      { texto: <>A família pode <b>exigir a vaga</b> na Justiça.</>, norma: "STF, Tema 548", href: "https://portal.stf.jus.br/jurisprudenciaRepercussao/tema.asp?num=548" },
      { texto: <>O município deve levantar a procura todo ano e <b>planejar novas vagas</b> onde faltar.</>, norma: "Lei 14.851/2024", href: `${PLANALTO}_ato2023-2026/2024/lei/L14851.htm` },
      { texto: <><b>Manter a fila zerada.</b></>, norma: "Programa de Metas 2025-2028, meta 77", href: "https://prefeitura.sp.gov.br/documents/d/planejamento/00_balanco_semestral_jun_26_vf_-pdf" },
    ],
    numeros: [
      { valor: numero(vagas.fila.total), nome: "crianças na fila em out/26" },
      { valor: numero(vagas.fila.mais30), nome: "há mais de 30 dias na fila, sem escolher escola" },
    ],
    href: "#vagas/creche", tela: "Matrículas e vagas",
  },
  {
    nome: "Espaços nas escolas",
    regras: [
      { texto: <>Toda escola pública deve ter <b>biblioteca, laboratórios, quadra coberta, refeitório e acessibilidade</b>, conforme a etapa.</>, norma: "LDB, art. 25-A (Lei 15.360/2026)", href: `${PLANALTO}_ato2023-2026/2026/lei/L15360.htm` },
      { texto: <>Garantir condições mínimas de infraestrutura em todas as escolas <b>até 2029</b>.</>, norma: "Plano Nacional de Educação, meta 19.c", href: PNE },
    ],
    numeros: [
      { valor: numero(semEspaco("Lab. de ciências")), nome: "escolas de fundamental sem registro de laboratório de ciências" },
      { valor: numero(semEspaco("Sanitário acessível")), nome: "escolas de fundamental sem registro de sanitário acessível" },
    ],
    href: "#infraestrutura/fundamental", tela: "Infraestrutura",
  },
  {
    nome: "Dinheiro da educação",
    regras: [
      { texto: <>Aplicar no ensino ao menos <b>25% da receita de impostos</b>.</>, norma: "Constituição, art. 212", href: CONSTITUICAO },
      { texto: <>Na cidade de São Paulo, o mínimo sobe para <b>31%</b> e inclui a educação inclusiva.</>, norma: "Lei Orgânica do Município, art. 208", href: "https://legislacao.prefeitura.sp.gov.br/lei-0-de-04-de-abril-de-1990" },
    ],
    numeros: [
      { valor: SEM_DADO, nome: "sobre a parte da receita de impostos aplicada no ensino" },
      { valor: porcento((orcamento.total.liquidado / orcamento.total.orcado) * 100), nome: "do orçamento de 2026 entregue até 19/11" },
    ],
    href: "#orcamento", tela: "Orçamento",
  },
  {
    nome: "Professores efetivos",
    regras: [
      { texto: <>Reduzir progressivamente o número de profissionais do magistério sem cargo efetivo a <b>no máximo 30%</b> (trinta por cento) em cada rede pública.</>, norma: "Plano Nacional de Educação, meta 17.d", href: PNE },
    ],
    numeros: [
      { valor: porcento(servidores.vinculo.valor), nome: "dos cargos de professor não são efetivos" },
      { valor: numero(servidores.com60), nome: "professores efetivos com 60 anos ou mais" },
    ],
    href: "#servidores/efetivos", tela: "Servidores",
  },
  {
    nome: "Alimentação escolar",
    regras: [
      { texto: <>Usar ao menos <b>45% do dinheiro do PNAE</b> em compras da agricultura familiar.</>, norma: "Lei 15.226/2025", href: `${PLANALTO}_ato2023-2026/2025/lei/L15226.htm` },
      { texto: <>Servir <b>ao menos 3 refeições por dia</b> na creche em tempo integral.</>, norma: "Resolução FNDE 4/2026, art. 18", href: "https://www.gov.br/fnde/pt-br/acesso-a-informacao/legislacao/resolucoes/2026/resolucao-cd_fnde-no-4-de-26-de-fevereiro-de-2026.pdf" },
      { texto: <>Aumentar a compra de <b>alimentos orgânicos</b> ano a ano, até 100% em 2026.</>, norma: "Lei municipal 16.140/2015 e Decreto 56.913/2016", href: "https://legislacao.prefeitura.sp.gov.br/leis/decreto-56913-de-05-de-abril-de-2016" },
    ],
    numeros: [
      { valor: `${abaixo.length} meses`, nome: "de 2025 com menos de 3 refeições por criança nas creches municipais" },
      { valor: SEM_DADO, nome: "sobre compras da agricultura familiar e de orgânicos" },
    ],
    href: "#alimentacao", tela: "Alimentação",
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
            <a className="botao" href={t.href}>Ver {t.tela}</a>
          </div>
        </section>
      ))}
      <Fontes usadas={["turmas", "demanda", "ambientes", "orcamento", "servidores", "refeicoes"]} />
    </>
  );
}
