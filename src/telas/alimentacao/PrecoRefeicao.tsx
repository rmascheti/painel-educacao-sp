import { useState } from "react";
import { Dica } from "../../componentes/Dica";
import { Escolha } from "../../componentes/Escolha";
import { Legenda } from "../../componentes/Legenda";
import { contornoRegiao, Mapa } from "../../componentes/Mapa";
import { ordenar, TituloOrdenavel, type Ordem } from "../../componentes/Ordenacao";
import { dados, numero, porcento } from "../../dados";
import { LEGENDA_COMPARACAO, tom, tonsExplicados } from "../../dados/comparacao";

const PRECOS = dados.alimentacao.precos;
const preco = (v: number) => `R$ ${numero(v, 2)}`;
/** Com sinal; o que arredonda para zero fica sem ele. */
const sinal = (v: number) => { const p = Math.round(v) || 0; return `${p > 0 ? "+" : ""}${porcento(p)}`; };

/** Valor pago às empresas em cada região, para achar contratos a rever. */
export function PrecoRefeicao() {
  const [nome, setNome] = useState(PRECOS[0].nome);
  const [mudou, setMudou] = useState(false);
  const trocar = (v: string) => { setNome(v); setMudou(true); };
  const [ordem, setOrdem] = useState<Ordem>({ coluna: "preco", decrescente: true });
  const tipo = PRECOS.find((p) => p.nome === nome)!;
  const linhas = tipo.regioes.map((r) => ({ ...r, diferenca: (r.preco / tipo.media - 1) * 100, aumento: (r.preco / r.antes - 1) * 100 }))
    .sort((a, b) => b.preco - a.preco);
  return (
    <section className="cartao">
      <h2>
        <span>Preço por região: <em key={nome} className={mudou ? "mudou" : undefined}>{nome}</em></span>
        <Dica
          sobre={`Preço por região: ${nome}`}
          resumo="Valor que a Prefeitura paga às empresas por refeição servida, em 2025."
          itens={tonsExplicados(preco(tipo.media))}
          acao="Rever os contratos das regiões acima da média."
          nota="Só escolas da Prefeitura. A média é a das 13 regiões. Campo Limpo tem dois contratos, e o valor é a média deles. Os contratos podem ter regras diferentes."
          dados="2024 e 2025"
        />
      </h2>
      <div className="lado">
        <div>
          <div className="seletor"><Escolha rotulo="Refeição" opcoes={PRECOS.map((p) => p.nome)} valor={nome} aoMudar={trocar} /></div>
          <Mapa titulo={`Preço por região: ${nome}`} areas={linhas.map((r) => ({
            id: r.nome, nome: r.nome, d: contornoRegiao(r.nome), cor: tom(r.preco, tipo.media),
            detalhe: `${preco(r.preco)} · ${sinal(r.diferenca)} da média`,
          }))} />
          <Legenda itens={LEGENDA_COMPARACAO} />
        </div>
        <div className="lista">
          <div className="rolavel">
            <table>
              <thead>
                <tr>
                  <th>#</th>
                  <TituloOrdenavel coluna="nome" nome="Região (DRE)" ordem={ordem} aoMudar={setOrdem} />
                  <TituloOrdenavel coluna="preco" nome="Preço" numerica ordem={ordem} aoMudar={setOrdem} />
                  <TituloOrdenavel coluna="diferenca" nome="Da média" numerica ordem={ordem} aoMudar={setOrdem} />
                  <TituloOrdenavel coluna="aumento" nome="Em 1 ano" numerica ordem={ordem} aoMudar={setOrdem} />
                </tr>
              </thead>
              <tbody>
                {ordenar(linhas, ordem).map((r, i) => (
                  <tr key={r.nome}>
                    <td>{i + 1}</td><td><i className="amostra" style={{ background: tom(r.preco, tipo.media) }} />{r.nome}</td>
                    <td className="num"><strong>{preco(r.preco)}</strong></td><td className="num">{sinal(r.diferenca)}</td><td className="num">{sinal(r.aumento)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  );
}
