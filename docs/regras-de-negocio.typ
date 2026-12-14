// Regras de negócio e ETL do painel. Gerar com: npm run pdf
// Os números vêm de src/dados/painel.json e docs/modelo.json, os dois gerados por dados/agregar.py.
#let d = json("/src/dados/painel.json")
#let m = json("/docs/modelo.json")

#let vermelho = rgb("#c40010")
#let petroleo = rgb("#05647d")
#let cinza = rgb("#5f5759")
#let linha = rgb("#e1dadb")
#let fundo = rgb("#f5f3f3")

#let num(n, casas: 0) = {
  let t = str(calc.round(calc.abs(n), digits: casas))
  let p = t.split(".")
  let i = p.at(0)
  let r = ""
  for (k, c) in i.clusters().enumerate() {
    if k > 0 and calc.rem(i.len() - k, 3) == 0 { r += "." }
    r += c
  }
  if casas > 0 {
    let f = p.at(1, default: "")
    r += "," + f + "0" * (casas - f.len())
  }
  (if n < 0 { "−" }) + r
}
#let pct(n, casas: 0) = num(n, casas: casas) + "%"

#set document(title: "Regras de negócio e ETL: Painel da Rede Municipal de Ensino de São Paulo")
#set text(font: ("Lato", "Liberation Sans"), size: 10pt, lang: "pt", region: "BR", fill: rgb("#231f20"))
#set smartquote(enabled: false)
#set par(leading: 0.62em, spacing: 0.95em)
#set page(paper: "a4", margin: (x: 2cm, top: 2cm, bottom: 1.9cm), footer: context {
  set text(size: 8pt, fill: cinza)
  grid(columns: (1fr, auto), [Painel da Rede Municipal de Ensino de São Paulo - Dados até 19/11/2026], counter(page).display("1 de 1", both: true))
})
#show heading.where(level: 1): it => block(above: 1.7em, below: 0.8em, sticky: true, text(size: 15pt, weight: "bold", it.body))
#show heading.where(level: 2): it => block(above: 1.3em, below: 0.6em, sticky: true, text(size: 11pt, weight: "bold", fill: vermelho, it.body))
#show link: set text(fill: petroleo)
#set table(stroke: (x, y) => (bottom: 0.5pt + linha), inset: (x: 5pt, y: 5.5pt), align: left + top)
#show table: set text(size: 9pt)
#show table: set par(leading: 0.5em)
#show table.cell.where(y: 0): it => { set text(fill: cinza); strong(it) }
#set list(spacing: 0.85em)
#let destaque(valor, texto) = block(fill: fundo, radius: 5pt, inset: 10pt, width: 100%)[
  #text(size: 17pt, weight: "bold")[#valor] \ #text(size: 9pt, fill: cinza)[#texto]
]

// ---------- página 1: para gestores ----------
#text(size: 22pt, weight: "bold")[Regras de negócio e ETL]
#v(-0.6em)
#text(size: 12pt, fill: cinza)[Painel da Rede Municipal de Ensino de São Paulo]

O painel reúne dados públicos da Prefeitura para apoiar decisões sobre as escolas municipais. Esta página resume as regras principais. As seguintes detalham fontes, tratamento, modelo, cálculos e limites.

#let creche = d.vagas.etapas.at(0)
#let total = d.orcamento.total
#let vinculo = d.servidores.vinculo
#grid(columns: (1fr,) * 4, gutter: 8pt,
  destaque(pct(d.vagas.total.ocupacao, casas: 1), [taxa de ocupação das vagas]),
  destaque(num(d.vagas.fila.total), [crianças na fila de creche]),
  destaque(pct(total.liquidado / total.orcado * 100), [do orçamento de 2026 entregue]),
  destaque(pct(vinculo.valor), [dos cargos de professor sem cargo efetivo]),
)

= Em resumo
#table(columns: (3.6cm, 1fr, 1fr),
  [Pergunta], [Como o painel responde], [Como ler],
  [*Faltam vagas?*], [Matrículas divididas pelas vagas das turmas abertas.], [98% ou mais: no limite. De 95% a 97,9%: adequado. Menos de 95%: com sobra.],
  [*Quem espera creche?*], [Todas as crianças na fila, inclusive as que esperam uma escola específica.], [A Prefeitura só considera fila quem espera há mais de 30 dias e aceita outra escola. Em out/26, esse grupo era de #num(d.vagas.fila.mais30).],
  [*Falta estrutura?*], [Escolas sem registro de espaços essenciais, como sanitário acessível.], [Vale o que está no cadastro. Confirme com a escola antes de decidir.],
  [*O dinheiro virou entrega?*], [Valor entregue dividido pelo previsto mais atual.], [2026 está incompleto: os dados vão até 19/11.],
  [*Os professores são efetivos?*], [Cargos sem vínculo efetivo divididos por todos os cargos de professor.], [O Plano Nacional de Educação pede no máximo 30% até 2031. A cidade tem #pct(vinculo.valor, casas: 1).],
  [*Onde agir na merenda?*], [Preço pago por refeição em cada região, refeições por criança na creche e dinheiro do PNAE sem entrega.], [Preço acima da média pede revisão do contrato. Creche em tempo integral: ao menos 3 refeições por dia.],
)

#pagebreak()
// ---------- parte técnica ----------
= 1. Fontes
Todas as bases vêm do #link("https://dados.prefeitura.sp.gov.br")[Portal de Dados Abertos da Prefeitura de São Paulo] e são baixadas por script, pela API do portal.
#table(columns: (auto, 1fr, auto),
  [Base], [Uso], [Referência],
  [Perfil das turmas], [vagas, matrículas, ocupação e dados das escolas], [dez/24, jun/25, dez/25 e jun/26],
  [Demanda e matrículas], [fila de creche por distrito; conferência das matrículas], [dez/24, dez/25 e out/26],
  [Cadastro de escolas], [coordenadas e subprefeitura], [dez/25],
  [Ambientes das unidades], [espaços registrados em cada escola], [set/26],
  [Execução orçamentária], [previsto, congelado, contratado e entregue], [2018 a 19/11/2026],
  [Perfil dos servidores], [vínculo e idade dos professores], [dez/23, dez/24 e dez/25],
  [Refeições servidas], [refeições por mês e tipo de unidade], [2025],
  [Valor unitário das refeições], [preço pago por refeição em cada região], [2024 e 2025],
  [Distritos], [contornos dos mapas], [divisão oficial de 96 distritos],
)

= 2. Etapas do ETL
#let caixa(titulo, corpo, cor) = block(fill: cor, radius: 5pt, inset: 9pt, width: 100%, height: 2.9cm, text(fill: white, size: 9pt)[*#titulo* \ #corpo])
#let seta = align(horizon + center, text(size: 15pt, fill: cinza)[>])
#grid(columns: (1fr, 14pt, 1fr, 14pt, 1fr, 14pt, 1fr), gutter: 3pt,
  caixa([1\. Coletar], [`coletar.py` \ baixa os arquivos originais, sem alterar], petroleo), seta,
  caixa([2\. Tratar e modelar], [`modelo.py` \ limpa, padroniza e cria fatos e dimensões], petroleo), seta,
  caixa([3\. Verificar], [#m.testes.len() testes \ se um falhar, nada é gravado], vermelho), seta,
  caixa([4\. Agregar], [`agregar.py` e `mapa.py` \ geram os números e os mapas do painel], petroleo),
)

== Tratamentos
#table(columns: (6.2cm, 1fr),
  [Problema na fonte], [Tratamento],
  [Codificação varia entre arquivos], [Leitura em UTF-8 e, se falhar, em cp1252 e latin-1.],
  [Valores em formato brasileiro], ["1.234,56" vira número. Texto inesperado interrompe o processo.],
  [Nomes de distrito e região com grafias diferentes], [Comparação em maiúsculas, sem acento e sem espaços extras. Regiões seguem uma tabela com as 13 DREs.],
  [Ensino fundamental em uma só etapa], [Dividido pela série: do 1º ao 5º ano é Fundamental I; do 6º ao 9º, Fundamental II.],
  [Aluno contado de novo em atividades complementares], [Essas turmas ficam fora do total de alunos.],
  [Vários nomes para o mesmo espaço], [Agrupados. Exemplo: "parque infantil" e "playground" são um só espaço, assim como sala de leitura e biblioteca.],
  [Coordenadas fora da cidade], [Descartadas.],
  [Orçamento de toda a Prefeitura], [Só o órgão 16, Secretaria Municipal de Educação, de 2018 em diante.],
  [Origem do dinheiro vazia até 2022], [Marcada como "Não informado". A análise por origem começa em 2023.],
  [Código da escola dos servidores corrompido até 2024], [O detalhe por distrito e escola usa só dez/25.],
  [Contagem de refeições mudou em 2025], [Anos anteriores não são usados.],
)

#pagebreak(weak: true)
= 3. Modelo de dados
O modelo tem sete tabelas de fatos, com o que é medido, e seis dimensões, usadas para filtrar e agrupar. As dimensões em comum permitem cruzar bases diferentes, como fila e vagas livres no mesmo distrito. Os diagramas estão no anexo.
#let n(t) = num(m.tabelas.at(t))
#table(columns: (auto, 1fr, 1fr, auto), align: (left + top, left + top, left + top, right + top),
  [Fato], [Uma linha é], [Liga com], [Linhas],
  [`fato_turma`], [uma turma em uma data], [escola, etapa e tempo], [#n("fato_turma")],
  [`fato_demanda`], [um distrito, uma etapa e uma data], [distrito, etapa e tempo], [#n("fato_demanda")],
  [`fato_ambiente`], [um tipo de ambiente em uma escola], [escola], [#n("fato_ambiente")],
  [`fato_orcamento`], [uma classificação em um ano], [classificação e, por ela, macroetapa; ano], [#n("fato_orcamento")],
  [`fato_servidor`], [escola, cargo, vínculo e faixa de idade em uma data], [escola e tempo], [#n("fato_servidor")],
  [`fato_refeicao`], [um tipo de unidade em um mês], [ano; tipo da escola, por tabela de correspondência], [#n("fato_refeicao")],
  [`fato_preco_refeicao`], [um lote de contrato, um tipo de refeição e um ano], [região (DRE); ano], [#n("fato_preco_refeicao")],
)
#table(columns: (auto, 1fr, auto), align: (left + top, left + top, right + top),
  [Dimensão], [Conteúdo], [Linhas],
  [`dim_escola`], [nome, tipo, rede, região (DRE), distrito e coordenadas], [#n("dim_escola")],
  [`dim_distrito`], [nome e centro de cada distrito], [#n("dim_distrito")],
  [`dim_etapa`], [etapa, chave da macroetapa e se conta no total de alunos], [#n("dim_etapa")],
  [`dim_macroetapa`], [nível em que o orçamento é publicado, como Educação Infantil; liga etapa e classificação], [#n("dim_macroetapa")],
  [`dim_tempo`], [data, mês e ano de cada retrato], [#n("dim_tempo")],
  [`dim_classificacao`], [grupo de despesa, programa, projeto, unidade, chave da macroetapa e origem do dinheiro], [#n("dim_classificacao")],
)

= 4. Regras de cálculo
#block(breakable: false)[
== Matrículas e vagas
#table(columns: (4.4cm, 1fr),
  [Indicador], [Cálculo],
  [Taxa de ocupação], [matrículas ÷ vagas das turmas abertas, em jun/26],
  [Vagas livres], [vagas − matrículas],
  [Mudança em 1 ano], [matrículas de jun/26 − matrículas de jun/25. O mês é o mesmo porque, entre dezembro e junho, muda o ano letivo.],
  [Fila de creche], [até 30 dias + mais de 30 dias + unidade específica, em out/26],
  [Fila maior que as vagas livres], [distritos em que a fila passa das vagas livres de creche],
)
]
#block(breakable: false)[
== Infraestrutura
#table(columns: (4.4cm, 1fr),
  [Indicador], [Cálculo],
  [Unidades analisadas], [unidades com ao menos 5 tipos de ambiente no cadastro: #num(d.infra.analisadas). As demais têm cadastro incompleto e ficam fora.],
  [Espaços avaliados], [Creche e pré-escola: sanitário acessível, parque infantil, refeitório e brinquedoteca. Fundamental: sanitário acessível, quadra, sala de leitura, laboratório de informática e laboratório de ciências.],
  [Taxa sem o espaço], [unidades sem registro do espaço ÷ unidades analisadas da etapa],
  [Cores do mapa], [comparação com a média da cidade: tons escuros na média ou acima; tons claros abaixo],
)
]
#block(breakable: false)[
== Orçamento
#table(columns: (4.4cm, 1fr),
  [Indicador], [Cálculo],
  [Previsto], [orçado atualizado, com as mudanças feitas até 19/11/2026. "Previsto inicial" é o valor do começo do ano.],
  [Entregue], [valor liquidado: serviço feito e conferido],
  [Contratado, a entregar], [empenhado − liquidado],
  [Congelado], [bloqueado pela Prefeitura],
  [Ainda não usado], [previsto − empenhado − congelado. Em pessoal, inclui as folhas do fim do ano e o 13º.],
  [Taxa de entrega], [entregue ÷ previsto],
)
]
#block(breakable: false)[
== Servidores
#table(columns: (4.4cm, 1fr),
  [Indicador], [Cálculo],
  [Taxa sem cargo efetivo], [contratados e outros vínculos não efetivos ÷ cargos de professor da rede direta, em dez/25],
  [Cores do mapa], [azul até 30%, limite do Plano Nacional de Educação; vermelho acima dele. O limite vale para a rede inteira e, por região ou escola, é só referência.],
  [Taxa com 60 anos ou mais], [cargos de professores efetivos com 60 anos ou mais ÷ cargos de professores efetivos],
  [Privacidade], [O painel não tem dados individuais. Escolas com até 2 professores de 60 anos ou mais mostram "até 2".],
)
]
#block(breakable: false)[
== Alimentação
#table(columns: (4.4cm, 1fr),
  [Indicador], [Cálculo],
  [Preço por refeição], [valor unitário pago às empresas em 2025, nas escolas da Prefeitura. A média é a simples das 13 regiões, sem peso pelo número de refeições. Campo Limpo tem dois lotes, e o valor é a média deles.],
  [Refeições por dia letivo], [refeições e lanches de fev a nov/25 ÷ dias letivos do período. Dezembro fica fora porque a rede parceira informou só 10 dias.],
  [Refeições por criança, por dia], [em cada mês, refeições por dia letivo ÷ matrículas de dez/25 no mesmo tipo de unidade. Inclui as crianças de pré-escola atendidas nas creches, porque a fonte conta por tipo de unidade. A creche dos CEMEIs conta em creches municipais. O mínimo de 3 vem da Resolução FNDE 4/2026, art. 18.],
  [Situação do dinheiro do PNAE], [entregue, contratado, congelado e ainda não usado, como em Orçamento, só no vínculo do PNAE],
  [Origem do dinheiro], [valor entregue nos projetos 6553 e 2801, pelo vínculo do recurso: Prefeitura, salário-educação e PNAE. Não inclui o Leve Leite.],
  [Gasto por ano], [os mesmos projetos mais o Leve Leite (2873). Fica em Orçamento, na aba Custeio.],
)
]

#pagebreak(weak: true)
= 5. Verificações
O modelo só é gravado se passar em #m.testes.len() testes automáticos. Todos passaram na última execução.
#table(columns: (4.4cm, 1fr),
  [Tipo], [O que é conferido],
  [Chaves e integridade], [turma, distrito e ambiente sem repetição; escolas sempre com rede, região e distrito; vagas e matrículas sem valores vazios ou negativos],
  [Totais conservados], [orçamento, servidores e refeições somam o mesmo antes e depois do tratamento],
  [Fonte com ela mesma], [soma dos distritos igual ao total publicado; orçamento consolidado igual aos arquivos anuais de 2024, 2025 e 2026],
  [Uma fonte com outra], [matrículas contadas pelas turmas e publicadas na base de demanda, com diferença máxima aceita de 0,5%],
)
#let conc = m.testes.filter(t => t.teste.starts-with("matrículas") and t.teste.contains("2025-12")).map(t => (t.teste.split(" ").at(1), ..t.detalhe.split(" e ").map(int)))
#let nomes = (CRECHE: "Creche", PRE: "Pré-escola", FUND1: "Fundamental I", FUND2: "Fundamental II")
#block(breakable: false)[
  == Matrículas de dez/25 nas duas fontes
  #table(columns: (1fr, auto, auto, auto), align: (left, right, right, right),
    [Etapa], [Pelas turmas], [Base de demanda], [Diferença],
    ..conc.map(c => ([#nomes.at(c.at(0))], [#num(c.at(1))], [#num(c.at(2))], [#pct(calc.abs(c.at(1) - c.at(2)) / c.at(2) * 100, casas: 2)])).flatten(),
  )
]

= 6. Limitações
- *Limites de ocupação e de cadastro* são critérios deste painel, não normas oficiais. O de 30% sem cargo efetivo vem do Plano Nacional de Educação.
- *Vagas* são as das turmas abertas, não a capacidade do prédio.
- *Espaço sem registro* pode existir na escola e não estar no cadastro.
- *As datas das bases são diferentes.* Fila (out/26) e vagas (jun/26) podem ser comparadas, mas não subtraídas.
- *Orçamento de 2026* ainda não fechou, e os valores não têm correção pela inflação.
- *Orçamento e matrículas* podem mudar juntos sem que um cause o outro.
- *Aposentadoria:* os dados não mostram quem já pode se aposentar.
- *Refeições:* nas creches parceiras, a fonte conta pelo cadastro de alunos; nas outras unidades, pelas refeições servidas. A comparação entre elas é aproximada. Como a conta usa todas as crianças matriculadas, as faltas reduzem o número.
- *Mínimo de refeições:* a regra é de 2026, e os dados são de 2025. O painel usa o mínimo como referência.
- *Preço por refeição:* a base não traz o número de refeições por região nem as condições de cada contrato. Por isso, o painel não calcula economia.
- *Agricultura familiar e orgânicos:* as bases usadas não mostram quanto foi comprado.
- *Cargos, não pessoas:* quem tem dois cargos conta duas vezes.

#v(0.6em)
#text(size: 8.5pt, fill: cinza)[Projeto independente, feito com dados abertos. Não é uma publicação oficial da Prefeitura de São Paulo.]

#pagebreak(weak: true)
// ---------- anexo: diagramas, com medidas em cm ----------
#let traco(tracejado: false, ..pontos) = place(top + left, curve(
  stroke: (paint: cinza, thickness: 0.8pt, dash: if tracejado { "dashed" } else { none }),
  curve.move(pontos.pos().first().map(v => v * 1cm)),
  ..pontos.pos().slice(1).map(p => curve.line(p.map(v => v * 1cm))),
))
#let rotulo(x, y, t) = place(top + left, dx: x * 1cm, dy: y * 1cm, text(size: 8pt, weight: "bold", fill: cinza, t))
#let chave(cor, t) = box(baseline: 1pt, rect(width: 8pt, height: 8pt, radius: 2pt, fill: cor)) + h(4pt) + text(size: 9pt, t) + h(12pt)
#let legenda = chave(vermelho, [O que é medido]) + chave(petroleo, [Como filtrar e agrupar])

= Anexo. Modelo de dados em diagramas
== Modelo conceitual
O que existe na rede de ensino e como uma coisa se liga à outra. *1* e *N* mostram a quantidade: uma escola tem várias turmas, e cada turma é de uma escola.

#legenda
#let entidade(x, y, l, nome, apoio, cor) = place(top + left, dx: x * 1cm, dy: y * 1cm,
  block(width: l * 1cm, height: 1.1cm, radius: 4pt, fill: cor, inset: 3pt, align(center + horizon, {
    set par(leading: 0.4em)
    text(size: 9pt, weight: "bold", fill: white, nome)
    linebreak()
    text(size: 7.5pt, fill: white, apoio)
  })))
#block(width: 17cm, height: 7.9cm, breakable: false, {
  traco((1.5, 1), (1.5, 2.4)); rotulo(1.65, 1.15, "N"); rotulo(1.65, 1.95, "1")
  traco((5.2, 1), (5.2, 2.4)); rotulo(5.35, 1.15, "N"); rotulo(5.35, 1.95, "1")
  traco((7.4, 1), (7.4, 2.4)); rotulo(7.55, 1.15, "N"); rotulo(7.55, 1.95, "1")
  traco((10.6, 1), (10.6, 1.7), (9, 1.7), (9, 2.4)); rotulo(10.75, 1.15, "1"); rotulo(9.15, 1.95, "N")
  traco((12.6, 0.55), (14.2, 0.55)); rotulo(12.7, 0.15, "1"); rotulo(13.85, 0.15, "N")
  traco((3, 2.85), (4.4, 2.85)); rotulo(3.1, 2.45, "1"); rotulo(4.05, 2.45, "N")
  traco((9.4, 2.85), (10.4, 2.85)); rotulo(9.5, 2.45, "1"); rotulo(10.05, 2.45, "N")
  traco((13, 2.65), (14.2, 2.65)); rotulo(13.1, 2.25, "N"); rotulo(13.95, 2.25, "1")
  traco((3, 4.75), (6, 4.75), (6, 3.3)); rotulo(3.1, 4.35, "1"); rotulo(6.15, 3.45, "N")
  traco((3, 5.2), (10.4, 5.2)); rotulo(3.1, 5.28, "1"); rotulo(10.05, 5.28, "N")
  traco((13, 5), (13.6, 5), (13.6, 3.05), (14.2, 3.05)); rotulo(13.1, 5.08, "N"); rotulo(13.95, 3.13, "1")
  traco((15.6, 3.3), (15.6, 4.6)); rotulo(15.75, 3.45, "N"); rotulo(15.75, 4.15, "1")
  traco((15.6, 5.5), (15.6, 6.8)); rotulo(15.75, 5.65, "1"); rotulo(15.75, 6.35, "N")
  traco((13, 7.3), (14.2, 7.3)); rotulo(13.1, 6.9, "N"); rotulo(13.95, 6.9, "1")
  entidade(0, 0, 3, [Preço da refeição], [por contrato e ano], vermelho)
  entidade(3.6, 0, 2.5, [Espaço], [quadra, sala etc.], vermelho)
  entidade(6.5, 0, 2.7, [Cargo], [vínculo e idade], vermelho)
  entidade(9.8, 0, 2.8, [Tipo de unidade], [creche, EMEI, EMEF], petroleo)
  entidade(14.2, 0, 2.8, [Refeições], [servidas por mês], vermelho)
  entidade(0, 2.3, 3, [Região], [diretoria de educação], petroleo)
  entidade(4.4, 2.3, 5, [Escola], [nome, rede e endereço], petroleo)
  entidade(10.4, 2.3, 2.6, [Turma], [vagas e matrículas], vermelho)
  entidade(14.2, 2.3, 2.8, [Etapa], [creche, pré-escola etc.], petroleo)
  entidade(0, 4.5, 3, [Distrito], [divisão da cidade], petroleo)
  entidade(10.4, 4.5, 2.6, [Demanda], [matrículas e fila], vermelho)
  entidade(14.2, 4.5, 2.8, [Nível de ensino], [infantil, médio etc.], petroleo)
  entidade(10.4, 6.75, 2.6, [Gasto do ano], [previsto e entregue], vermelho)
  entidade(14.2, 6.75, 2.8, [Classificação], [projeto, tipo, origem], petroleo)
})
*Tempo:* cada medida vale para uma data ou um período, que fica fora do desenho para facilitar a leitura.

*O gasto não chega à escola:* a fonte do orçamento informa o nível de ensino, não a unidade. Por isso, o painel não mostra custo por escola.

#pagebreak()
== Modelo dimensional
As tabelas que foram construídas a partir do modelo conceitual. #text(weight: "bold")[PK] é a chave que identifica a linha; #text(weight: "bold")[FK], a que aponta para outra tabela. Linha cheia: ligação por chave. Linha tracejada: ligação por um campo em comum.

#legenda
#let alt = 0.5
#let cab = 0.65
// meio da linha k de uma tabela que começa em y
#let meio(y, k) = y + cab + alt * (k + 0.5)
#let tabela(x, y, nome, campos, cor) = place(top + left, dx: x * 1cm, dy: y * 1cm,
  block(width: 4.7cm, radius: 4pt, clip: true, stroke: 0.8pt + cor, fill: white, {
    set block(spacing: 0pt)
    block(width: 100%, height: cab * 1cm, fill: cor, inset: (x: 6pt), align(horizon, text(size: 9pt, weight: "bold", fill: white, nome)))
    for (marca, campo) in campos {
      block(width: 100%, height: alt * 1cm, inset: (x: 6pt), align(horizon, grid(columns: (0.65cm, 1fr),
        text(size: 7pt, weight: "bold", fill: cor, marca), text(size: 8pt, campo))))
    }
  }))
// colunas: fatos em 0, dimensões em 6,15 e fatos em 12,3
#let (e, c, r) = (4.7, 6.15, 12.3)
#let f = c + 4.7
#let (tempo, escola, distrito, etapa, macro, classe) = (0, 2.7, 7.4, 10.1, 13.3, 15.5)
#let (turma, ambiente, orcamento) = (0.8, 5.6, 14.5)
#let (servidor, demanda, preco, refeicao) = (0, 7.6, 3.5, 12)
#block(width: 17cm, height: 20cm, breakable: false, {
  let cheia(a, ka, m, b, kb, xa, xb) = traco((xa, meio(a, ka)), (m, meio(a, ka)), (m, meio(b, kb)), (xb, meio(b, kb)))
  let comum(a, ka, m, b, kb, xa, xb) = traco(tracejado: true, (xa, meio(a, ka)), (m, meio(a, ka)), (m, meio(b, kb)), (xb, meio(b, kb)))
  cheia(turma, 1, 5.2, tempo, 0, e, c)
  cheia(turma, 2, 5.65, escola, 0, e, c)
  cheia(turma, 3, 5.25, etapa, 0, e, c)
  cheia(ambiente, 0, 5.65, escola, 0, e, c)
  cheia(orcamento, 1, 5.4, classe, 0, e, c)
  cheia(servidor, 0, 11.6, tempo, 0, r, f)
  cheia(servidor, 1, 11.85, escola, 0, r, f)
  cheia(demanda, 0, 11.25, tempo, 0, r, f)
  cheia(demanda, 1, 11.6, distrito, 0, r, f)
  cheia(demanda, 2, 11.85, etapa, 0, r, f)
  comum(preco, 1, 11.6, escola, 2, r, f)
  comum(refeicao, 1, 12.05, escola, 3, r, f)
  traco((c + 2.35, escola + 3), (c + 2.35, distrito))
  traco((c + 2.35, etapa + 2), (c + 2.35, macro))
  traco((c + 2.35, macro + 1), (c + 2.35, classe))
  tabela(0, turma, "fato_turma", (("PK", "id_turma"), ("FK", "data_ref"), ("FK", "id_escola"), ("FK", "id_etapa"), ("", "serie, turno"), ("", "vagas, matriculas")), vermelho)
  tabela(0, ambiente, "fato_ambiente", (("FK", "id_escola"), ("", "ambiente, espaco")), vermelho)
  tabela(0, orcamento, "fato_orcamento", (("", "ano"), ("FK", "id_classificacao"), ("", "vl_orcado_inicial"), ("", "vl_orcado_atualizado"), ("", "vl_congelado"), ("", "vl_empenhado"), ("", "vl_liquidado, vl_pago")), vermelho)
  tabela(c, tempo, "dim_tempo", (("PK", "data_ref"), ("", "ano, mes"), ("", "fechamento_ano")), petroleo)
  tabela(c, escola, "dim_escola", (("PK", "id_escola"), ("FK", "id_distrito"), ("", "dre"), ("", "tipo"), ("", "nome, rede, cod_inep"), ("", "subprefeitura"), ("", "latitude, longitude")), petroleo)
  tabela(c, distrito, "dim_distrito", (("PK", "id_distrito"), ("", "distrito"), ("", "latitude, longitude")), petroleo)
  tabela(c, etapa, "dim_etapa", (("PK", "id_etapa"), ("FK", "id_macroetapa"), ("", "etapa, ordem"), ("", "regular")), petroleo)
  tabela(c, macro, "dim_macroetapa", (("PK", "id_macroetapa"), ("", "macroetapa")), petroleo)
  tabela(c, classe, "dim_classificacao", (("PK", "id_classificacao"), ("FK", "id_macroetapa"), ("", "grupo_despesa, programa"), ("", "subfuncao"), ("", "projeto_atividade"), ("", "unidade_orcamentaria"), ("", "vinculo_recurso")), petroleo)
  tabela(r, servidor, "fato_servidor", (("FK", "data_ref"), ("FK", "id_escola"), ("", "dre, cargo, vinculo"), ("", "faixa_idade"), ("", "cargos")), vermelho)
  tabela(r, preco, "fato_preco_refeicao", (("", "ano, lote"), ("", "dre"), ("", "tipo_refeicao"), ("", "preco")), vermelho)
  tabela(r, demanda, "fato_demanda", (("FK", "data_ref"), ("FK", "id_distrito"), ("FK", "id_etapa"), ("", "matriculas, fila_total"), ("", "fila por tipo de espera")), vermelho)
  tabela(r, refeicao, "fato_refeicao", (("", "ano, mes"), ("", "tipo_unidade"), ("", "gestao"), ("", "refeicoes, dias_uteis")), vermelho)
})

*Gasto e etapa:* `dim_macroetapa` reúne as etapas no nível em que o orçamento é publicado. Gasto e matrículas são somados por ano e macroetapa antes de se juntar.

*Ligações por campo em comum:*
- *Preço e região:* `dre` tem os mesmos nomes nas duas tabelas.
- *Refeições e escolas:* `tipo_unidade` agrupa vários valores de `tipo`, por uma tabela de correspondência.
- *Ano:* orçamento, refeições e preços não têm data de retrato e se juntam às outras tabelas pelo ano.

#pagebreak()
== De onde vem cada tabela
Todos os arquivos são do Portal de Dados Abertos da Prefeitura de São Paulo. O nome do conjunto leva à página dele no portal. A data é a da publicação do arquivo usado.
#let conjunto(nome, endereco) = link("https://dados.prefeitura.sp.gov.br/dataset/" + endereco, nome)
// mesma altura de linha nas duas colunas, para cada data ficar ao lado do seu arquivo
#let linhas(itens) = stack(..itens.map(i => box(height: 12pt, align(horizon, i))))
#let arquivos(..nomes) = linhas(nomes.pos().map(n => text(size: 8.4pt, raw(n))))
#let datas(..d) = linhas(d.pos())
#table(columns: (3.4cm, 4.3cm, 1fr, 2.1cm),
  [Tabela], [Conjunto no portal], [Arquivo], [Publicação],
  [`fato_turma` \ `dim_escola`], conjunto([Perfil das turmas e unidades educacionais em funcionamento], "perfil-das-turmas-e-unidades-educacionais-em-funcionamento"),
  arquivos("perfil_das_turmas_122024.csv", "perfil_das_turmas_062025.csv", "perfil_das_turmas_122025.csv", "perfil-das-turmas_062026.csv"), datas([22/01/2025], [13/08/2025], [26/01/2026], [08/07/2026]),
  [`dim_escola` \ (local e subprefeitura)], conjunto([Cadastro de escolas municipais, conveniadas e privadas], "cadastro-de-escolas-municipais-conveniadas-e-privadas"),
  arquivos("escolas122025.csv"), datas([26/01/2026]),
  [`fato_demanda` \ `dim_distrito`], conjunto([Demanda registrada e matrículas], "demanda-e-matriculas"),
  arquivos("publicacao-demanda-e-matriculas-dez-2024.csv", "publicacao-demanda-e-matriculas-dez-2025-.csv", "publicacao-demanda-e-matricula-out-2026.csv"), datas([28/10/2025], [20/01/2026], [19/11/2026]),
  [`fato_ambiente`], conjunto([Ambientes das unidades educacionais], "ambientes-das-unidades-educacionais"),
  arquivos("ambientes_set26.csv"), datas([07/10/2026]),
  [`fato_servidor`], conjunto([Microdados: perfil dos servidores da educação municipal], "microdados-servidores-perfil"),
  arquivos("perfilservidor23.csv", "perfilservidor24.csv", "perfilservidor2025.csv"), datas([16/04/2024], [16/05/2025], [07/05/2026]),
  [`fato_orcamento` \ `dim_classificacao`], conjunto([Execução orçamentária], "execucao-orcamentaria"),
  arquivos("basedadosexecucaoconsolidados_2026.csv"), datas([19/11/2026]),
  [Só para conferir o orçamento], [#conjunto([Execução orçamentária], "execucao-orcamentaria") (2026) e #conjunto([Base de dados da execução], "base-dados-execucao") (2024 e 2025)],
  arquivos("basedadosexecucao_1224-1.csv", "basedadosexecucao_1225.csv", "basedadosexecucao_2026.csv"), datas([03/11/2025], [20/01/2026], [19/11/2026]),
  [`fato_refeicao`], conjunto([Relatório de refeições servidas], "alimentacao-escolar-relatorio-de-refeicoes-servidas"),
  arquivos("refeicoes-servidas-jan-a-dez-2025.csv"), datas([18/11/2026]),
  [`fato_preco_refeicao`], conjunto([Valor unitário das refeições], "alimentacao-escolar-valor-unitario-das-refeicoes"),
  arquivos("valorunitariorefeicoes24.csv", "valores-unitarios-2025.csv"), datas([16/04/2025], [08/04/2026]),
  [Mapas], conjunto([Distritos do Município de São Paulo], "distritos"),
  arquivos("layerdistrito.zip"), datas([07/12/2015]),
)
- *Criadas pelo projeto:* `dim_etapa`, que organiza as etapas e séries das turmas; `dim_macroetapa`, que usa os nomes do orçamento; e `dim_tempo`, com as datas das bases.
- *Centro do distrito:* é a média das coordenadas das escolas, do cadastro de escolas.
- *Nome repetido no portal:* os dados de out/26 da fila foram publicados com o nome do arquivo de agosto, `publicacao-demanda-e-matricula-ago-2026.csv`. O painel usa os de outubro (título Out/2026), salvos com "out" no nome.
