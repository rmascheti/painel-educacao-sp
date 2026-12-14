import { BarraDividida } from "../../componentes/BarraDividida";
import { Colunas } from "../../componentes/Colunas";
import { Dica } from "../../componentes/Dica";
import { COR_BARRA, COR_DESTAQUE, Legenda } from "../../componentes/Legenda";
import { dados, numero, reais } from "../../dados";

const a = dados.alimentacao;
const ORIGENS = [
  { id: "prefeitura", nome: "Prefeitura", cor: "#05647d", texto: "impostos e outras receitas da cidade" },
  { id: "salario", nome: "Salário-educação", cor: "#a9dae6", texto: "contribuição das empresas, repassada pelo governo federal" },
  { id: "pnae", nome: "PNAE", cor: COR_DESTAQUE, texto: "programa federal de alimentação escolar" },
] as const;
const ANOS = a.origem.map((o) => ({ ...o, total: o.prefeitura + o.salario + o.pnae }));
const MAIOR = Math.max(...ANOS.map((o) => o.total));

/** Gasto com alimentação escolar, que faz parte do custeio. */
export function Merenda() {
  return (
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
          {ANOS.map((o) => (
            <li key={o.ano}>
              <p><strong>{o.ano}</strong>{o.ano === 2026 && <span className="apoio"> até 19/11</span>}</p>
              <p><strong>{reais(o.total)}</strong></p>
              <BarraDividida titulo={`Merenda em ${o.ano}`} partes={ORIGENS.map((x) => ({ nome: x.nome, cor: x.cor, valor: o[x.id] }))} largura={(o.total / MAIOR) * 100} />
            </li>
          ))}
        </ul>
      </section>
      <section className="cartao">
        <h2>
          Gasto com alimentação por ano
          <Dica sobre="Gasto com alimentação por ano" resumo="Valor entregue em merenda e no programa Leve Leite." dados="até 19/11/2026" />
        </h2>
        <p className="apoio">Em milhões de reais</p>
        <Legenda itens={[{ nome: "Ano completo", cores: [COR_BARRA] }, { nome: "2026, até 19/11", parcial: true }]} />
        <Colunas titulo="Gasto com alimentação por ano, em milhões de reais" itens={a.gastos.map((g) => ({ nome: String(g.ano), valor: g.merenda + g.leite, rotulo: numero(g.merenda + g.leite), parcial: g.ano === 2026 }))} />
      </section>
    </div>
  );
}
