import { BarrasHorizontais } from "../componentes/BarrasHorizontais";
import { Colunas } from "../componentes/Colunas";
import { Dica } from "../componentes/Dica";
import { Faixa } from "../componentes/Faixa";
import { Fontes } from "../componentes/Fontes";
import { COR_BARRA, COR_DESTAQUE, Legenda } from "../componentes/Legenda";
import { dados, numero, porcento, reais } from "../dados";

const a = dados.alimentacao;
const milhoes = (n: number, casas = 1) => `${numero(n / 1e6, casas)} mi`;
const gasto = (ano: number) => { const g = a.gastos.find((x) => x.ano === ano)!; return g.merenda + g.leite; };

const ORIGENS = [
  { id: "prefeitura", nome: "Prefeitura", cor: "#05647d", texto: "impostos e outras receitas da cidade" },
  { id: "salario", nome: "Salário-educação", cor: "#a9dae6", texto: "contribuição das empresas, repassada pelo governo federal" },
  { id: "pnae", nome: "PNAE", cor: COR_DESTAQUE, texto: "programa federal de alimentação escolar" },
] as const;
const ANOS = a.origem.map((o) => ({ ...o, total: o.prefeitura + o.salario + o.pnae }));
const MAIOR = Math.max(...ANOS.map((o) => o.total));
const de2025 = ANOS.find((o) => o.ano === 2025)!;

export function Alimentacao() {
  return (
    <>
      <h1>Alimentação</h1>
      <Faixa itens={[
        { nome: "Refeições por dia letivo", valor: milhoes(a.porDia), apoio: "de fev a nov de 2025" },
        { nome: "Gasto em 2025", valor: reais(gasto(2025)), apoio: `${porcento((gasto(2025) / gasto(2024) - 1) * 100)} a mais que em 2024` },
        { nome: "Pago pelo PNAE em 2025", valor: reais(de2025.pnae), apoio: `${porcento((de2025.pnae / de2025.total) * 100)} do gasto com merenda` },
      ]} />
      <div className="dupla">
        <section className="cartao">
          <h2>
            De onde vem o dinheiro da merenda
            <Dica
              sobre="De onde vem o dinheiro da merenda"
              resumo="Valor entregue em merenda, por origem do dinheiro."
              itens={ORIGENS.map((o) => ({ termo: o.nome, texto: o.texto, cores: [o.cor] }))}
              nota="Sem o programa Leve Leite. Antes de 2023, os dados não separam a origem."
              dados="até 19/11/2026"
            />
          </h2>
          <Legenda itens={ORIGENS.map((o) => ({ nome: o.nome, cores: [o.cor] }))} />
          <ul className="origem">
            {ANOS.map((o) => {
              const texto = ORIGENS.map((x) => `${x.nome}: ${reais(o[x.id])} (${porcento((o[x.id] / o.total) * 100)})`).join("\n");
              return (
                <li key={o.ano}>
                  <p><strong>{o.ano}</strong>{o.ano === 2026 && <span className="apoio"> até 19/11</span>}</p>
                  <p><strong>{reais(o.total)}</strong></p>
                  <span className="empilhada" role="img" aria-label={texto.replaceAll("\n", "; ")} title={texto} style={{ width: `${(o.total / MAIOR) * 100}%` }}>
                    {ORIGENS.map((x) => <i key={x.id} style={{ flexGrow: o[x.id], background: x.cor }} />)}
                  </span>
                </li>
              );
            })}
          </ul>
        </section>
        <section className="cartao">
          <h2>
            Taxa de entrega do PNAE
            <Dica
              sobre="Taxa de entrega do PNAE"
              resumo="Parte do valor previsto do PNAE que virou alimento entregue."
              itens={a.pnae.map((p) => ({ termo: String(p.ano), texto: `${reais(p.entregue)} de ${reais(p.previsto)}` }))}
              dados="até 19/11/2026"
            />
          </h2>
          <Legenda itens={[{ nome: "Ano completo", cores: [COR_BARRA] }, { nome: "2026, até 19/11", parcial: true }]} />
          <Colunas titulo="Taxa de entrega do PNAE por ano" maximo={100} itens={a.pnae.map((p) => ({ nome: String(p.ano), valor: p.valor, rotulo: porcento(p.valor), parcial: p.ano === 2026 }))} />
        </section>
        <section className="cartao">
          <h2>
            Refeições por aluno, por dia
            <Dica
              sobre="Refeições por aluno, por dia"
              resumo="Refeições e lanches servidos por dia letivo, divididos pelas matrículas."
              itens={[{ termo: "Creche em tempo integral", texto: "a regra do PNAE pede ao menos 3 refeições por dia" }]}
              nota="Nas creches parceiras, a Prefeitura conta as refeições pelo cadastro de alunos. Nas outras, pelas refeições servidas."
              dados="refeições de fev a nov/25; matrículas de dez/25"
            />
          </h2>
          <Legenda itens={[{ nome: "Média de 2025", cores: [COR_BARRA] }]} />
          <BarrasHorizontais maximo={4} itens={a.porAluno.map((t) => ({ nome: t.nome, valor: t.valor, rotulo: numero(t.valor, 1) }))} />
        </section>
        <section className="cartao">
          <h2>
            Onde as refeições são servidas
            <Dica
              sobre="Onde as refeições são servidas"
              resumo="Parte das refeições de 2025 em cada tipo de unidade."
              itens={[{ termo: "Fundamental e outras", texto: "EMEF, EMEFM, CIEJA, EMEBS e CMCT" }]}
              nota="Educação indígena e especial somam 0,1% e ficaram fora do gráfico."
            />
          </h2>
          <Legenda itens={[{ nome: "Parte das refeições de 2025", cores: [COR_BARRA] }]} />
          <BarrasHorizontais maximo={60} itens={a.tipos.filter((t) => t.total / a.total > 0.01).map((t) => { const v = (t.total / a.total) * 100; return { nome: t.nome, valor: v, rotulo: porcento(v) }; })} />
        </section>
      </div>
      <section className="cartao">
        <h2>
          Gasto com alimentação por ano
          <Dica
            sobre="Gasto com alimentação por ano"
            resumo="Valor entregue em merenda e no programa Leve Leite."
            dados="até 19/11/2026"
          />
        </h2>
        <p className="apoio">Em milhões de reais</p>
        <Legenda itens={[{ nome: "Ano completo", cores: [COR_BARRA] }, { nome: "2026, até 19/11", parcial: true }]} />
        <Colunas titulo="Gasto com alimentação por ano, em milhões de reais" itens={a.gastos.map((g) => ({ nome: String(g.ano), valor: g.merenda + g.leite, rotulo: numero(g.merenda + g.leite), parcial: g.ano === 2026 }))} />
      </section>
      <Fontes usadas={["orcamento", "refeicoes", "turmas"]} />
    </>
  );
}
