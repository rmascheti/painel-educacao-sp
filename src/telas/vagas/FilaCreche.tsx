import { useState } from "react";
import { Caminho } from "../../componentes/Caminho";
import { Dica } from "../../componentes/Dica";
import { Faixa } from "../../componentes/Faixa";
import { COR_AZUL, COR_DESTAQUE, Legenda } from "../../componentes/Legenda";
import { ListaEscolas } from "../../componentes/ListaEscolas";
import { contornoDistrito, Mapa } from "../../componentes/Mapa";
import { ordenar, TituloOrdenavel, type Ordem } from "../../componentes/Ordenacao";
import { dados, numero, porcento } from "../../dados";

const { fila, etapas } = dados.vagas;
const NOMES = dados.vagas.distritos as Record<string, { nome: string; dre: string }>;
const VERMELHO = "#e30513", CINZA = "#d8d2d3";

const DISTRITOS = etapas[0].distritos.map((d) => {
  const id = String(d.id);
  return { id, ...NOMES[id], fila: (fila.distritos as Record<string, number>)[id], livres: d.vagas - d.matriculas };
});
const FILA_MAIOR = DISTRITOS.filter((d) => d.fila > d.livres).sort((a, b) => b.fila - a.fila);
const REGIOES = etapas[0].regioes
  .map((r) => ({ nome: r.nome, livres: r.vagas - r.matriculas, fila: DISTRITOS.filter((d) => d.dre === r.nome).reduce((s, d) => s + d.fila, 0) }))
  .sort((a, b) => b.fila - a.fila);
const MAIOR = Math.max(...REGIOES.flatMap((r) => [r.fila, r.livres]));

export function FilaCreche() {
  const [distrito, setDistrito] = useState<string>();
  const [ordem, setOrdem] = useState<Ordem>({ coluna: "fila", decrescente: true });
  const [ordemEscolas, setOrdemEscolas] = useState<Ordem>({ coluna: "livres", decrescente: true });
  const atual = DISTRITOS.find((d) => d.id === distrito);
  const voltar = { nome: "Todos os distritos", abrir: () => setDistrito(undefined) };
  return (
    <>
      <h2 className="parte">Fila de espera</h2>
      <Faixa itens={[
        { nome: "Crianças na fila", valor: numero(fila.total), apoio: "em ago/26" },
        { nome: "Por unidade específica", valor: numero(fila.unidadeEspecifica), apoio: `${porcento((fila.unidadeEspecifica / fila.total) * 100)} da fila` },
        { nome: "Fila maior que as vagas livres", valor: `${FILA_MAIOR.length} distritos`, apoio: `de ${DISTRITOS.length}` },
      ]} />

      <section className="cartao">
        <h2>
          Fila e vagas livres por região
          <Dica
            sobre="Fila e vagas livres por região"
            resumo="Crianças à espera e vagas livres, na mesma escala."
            itens={[
              { termo: numero(fila.unidadeEspecifica), texto: "esperam uma escola específica" },
              { termo: numero(fila.total - fila.unidadeEspecifica - fila.mais30), texto: "aceitam outra escola e esperam até 30 dias" },
              { termo: numero(fila.mais30), texto: "aceitam outra escola e esperam há mais de 30 dias, único grupo que a Prefeitura conta como fila" },
            ]}
            dados="fila de ago/26; vagas de jun/26"
          />
        </h2>
        <Legenda itens={[{ nome: "Crianças na fila", cores: [COR_DESTAQUE] }, { nome: "Vagas livres", cores: [COR_AZUL] }]} />
        <div className="rolavel">
          <table className="barras">
            <thead><tr><th>Região (DRE)</th><th>Na fila</th><th>Vagas livres</th></tr></thead>
            <tbody>
              {REGIOES.map((r) => (
                <tr key={r.nome}>
                  <th scope="row">{r.nome}</th>
                  {([["fila", r.fila], ["livres", r.livres]] as const).map(([tipo, v]) => (
                    <td key={tipo}><div><span className={`barra ${tipo}`} style={{ width: `${(v / MAIOR) * 24}rem` }} /><strong>{numero(v)}</strong></div></td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="cartao">
        <h2>
          Onde a fila é maior que as vagas livres
          <Dica
            sobre="Onde a fila é maior que as vagas livres"
            resumo="Distritos onde há mais crianças na fila do que vagas livres."
            nota="Clique em um distrito para ver as creches com vaga."
            dados="fila de ago/26; vagas de jun/26"
          />
        </h2>
        <div className="lado">
          <div>
            <Mapa
              titulo="Distritos onde a fila de creche é maior que as vagas livres" selecionada={distrito} aoClicar={setDistrito}
              voltar={atual && voltar}
              areas={DISTRITOS.map((d) => ({
                id: d.id, d: contornoDistrito(d.id), nome: d.nome, cor: d.fila > d.livres ? VERMELHO : CINZA,
                detalhe: `${numero(d.fila)} na fila · ${numero(d.livres)} vagas livres`,
              }))}
            />
            <Legenda itens={[{ nome: "Fila maior", cores: [VERMELHO] }, { nome: "Vagas livres cobrem a fila", cores: [CINZA] }]} />
          </div>
          <div className="lista">
            {atual && <Caminho anteriores={[voltar]} atual={`${atual.nome}: ${numero(atual.fila)} na fila`} />}
            <div className="rolavel">
              {atual ? <ListaEscolas etapa="CRECHE" distrito={Number(atual.id)} ordem={ordemEscolas} aoOrdenar={setOrdemEscolas} /> : (
                <table>
                  <thead>
                    <tr>
                      <th>#</th>
                      <TituloOrdenavel coluna="nome" nome="Distrito" ordem={ordem} aoMudar={setOrdem} />
                      <TituloOrdenavel coluna="fila" nome="Na fila" numerica ordem={ordem} aoMudar={setOrdem} />
                      <TituloOrdenavel coluna="livres" nome="Vagas livres" numerica ordem={ordem} aoMudar={setOrdem} />
                    </tr>
                  </thead>
                  <tbody>
                    {ordenar(FILA_MAIOR, ordem).map((d, i) => (
                      <tr key={d.id} className="clicavel" onClick={() => setDistrito(d.id)}>
                        <td>{i + 1}</td><td><button type="button">{d.nome}</button></td>
                        <td className="num"><strong>{numero(d.fila)}</strong></td><td className="num">{numero(d.livres)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
