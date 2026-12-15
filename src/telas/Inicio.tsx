import { Fontes } from "../componentes/Fontes";
import { contornoDistrito, Mapa } from "../componentes/Mapa";
import { dados, DISTRITOS as TODOS, numero, porcento, reais } from "../dados";
import { NOME_PAINEL } from "../paginas";

const { vagas, infra, orcamento } = dados;
const NUMEROS = [
  { href: "#vagas", valor: numero(vagas.total.matriculas), nome: "matrículas", apoio: `${porcento(vagas.total.ocupacao)} das vagas ocupadas` },
  { href: "#vagas/creche", valor: numero(vagas.fila.total), nome: "crianças na fila", apoio: "à espera de creche" },
  { href: "#infraestrutura", valor: numero(infra.semSanitario), nome: "unidades sem registro de sanitário acessível", apoio: `${porcento((infra.semSanitario / infra.analisadas) * 100)} das analisadas` },
  { href: "#orcamento", valor: reais(orcamento.total.orcado), nome: "de orçamento em 2026", apoio: `${porcento((orcamento.total.liquidado / orcamento.total.orcado) * 100)} entregue até 19/11` },
];

/** Quanto mais escuro, mais matrículas. */
const TONS = ["#eadfe0", "#eec9ca", "#e9a5a7", "#df7a7e", "#cb474d"];
const DISTRITOS = Object.entries(TODOS).map(([id, d]) => ({
  id, ...d, matriculas: vagas.etapas.reduce((s, e) => s + (e.distritos.find((x) => String(x.id) === id)?.matriculas ?? 0), 0),
})).sort((a, b) => a.matriculas - b.matriculas);
const AREAS = DISTRITOS.map((d, i) => ({
  id: d.id, nome: d.nome, d: contornoDistrito(d.id), cor: TONS[Math.floor((i / DISTRITOS.length) * TONS.length)],
  detalhe: `${numero(d.matriculas)} matrículas`,
}));

export function Inicio() {
  return (
    <div className="inicio">
      <div className="apresentacao">
        <header>
          <h1>{NOME_PAINEL}</h1>
          <p>Dados públicos para apoiar decisões sobre as escolas municipais de São Paulo.</p>
        </header>
        <ul className="numeros">
          {NUMEROS.map((n) => (
            <li key={n.nome}><a href={n.href}><strong>{n.valor}</strong><span>{n.nome}</span><span className="apoio">{n.apoio}</span></a></li>
          ))}
        </ul>
        <section>
          <h2>Para quem é</h2>
          <p><b>Secretaria de Educação:</b> decidir onde abrir vagas, reformar e investir primeiro.</p>
          <p><b>Diretorias Regionais (DREs):</b> ver sua região e achar as escolas que precisam de atenção.</p>
        </section>
        <Fontes usadas={["turmas", "demanda", "ambientes", "orcamento"]} />
      </div>
      <figure>
        <Mapa titulo="Matrículas na rede municipal, da creche ao fundamental, em cada um dos 96 distritos de São Paulo" areas={AREAS} />
        <figcaption>
          <b>Matrículas por distrito, da creche ao fundamental, em jun/26</b>
          <span className="escala">{numero(DISTRITOS[0].matriculas)}<span aria-hidden="true">{TONS.map((t) => <i key={t} style={{ background: t }} />)}</span>{numero(DISTRITOS.at(-1)!.matriculas)}</span>
        </figcaption>
      </figure>
    </div>
  );
}
