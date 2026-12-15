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
  grid(columns: (1fr, auto), [Painel da Rede Municipal de Ensino de São Paulo], counter(page).display("1 de 1", both: true))
})
#show heading.where(level: 1): it => block(above: 1.7em, below: 0.8em, sticky: true, text(size: 15pt, weight: "bold", it.body))
#show heading.where(level: 2): it => block(above: 1.3em, below: 0.6em, sticky: true, text(size: 11pt, weight: "bold", fill: vermelho, it.body))
#show link: set text(fill: petroleo)
#set table(stroke: (x, y) => (bottom: 0.5pt + linha), inset: (x: 5pt, y: 5.5pt), align: left + top)
#show table: set text(size: 9pt)
#show table: set par(leading: 0.5em)
#show table.cell.where(y: 0): it => { set text(fill: cinza); strong(it) }
#set list(spacing: 0.85em)

// ---------- resumo ----------
#text(size: 22pt, weight: "bold")[Regras de negócio e ETL]
#v(-0.6em)
#text(size: 12pt, fill: cinza)[Painel da Rede Municipal de Ensino de São Paulo]

Como os dados públicos da Prefeitura viram os números do painel: de onde vêm, como são tratados, como se calcula cada indicador e quais são os limites. Projeto independente, não é uma publicação oficial da Prefeitura.

#let vinculo = d.servidores.vinculo
= 1. Em resumo
#table(columns: (3.6cm, 1fr, 1fr),
  [Pergunta], [Como o painel responde], [Como ler],
  [*Faltam vagas?*], [Matrículas divididas pelas vagas das turmas abertas.], [98% ou mais: no limite. De 95% a 97,9%: adequado. Menos de 95%: com sobra.],
  [*Quem espera creche?*], [Todas as crianças na fila, inclusive as que esperam uma escola específica.], [A fila pode ser maior que as vagas livres em um distrito, mesmo com sobra na cidade.],
  [*Falta estrutura?*], [Escolas sem registro de espaços essenciais, como sanitário acessível.], [Vale o que está no cadastro. Confirme com a escola antes de decidir.],
  [*O dinheiro virou entrega?*], [Valor entregue dividido pelo previsto mais atual.], [2026 está incompleto: os dados vão até 19/11.],
  [*Os professores são efetivos?*], [Cargos sem vínculo efetivo divididos por todos os cargos de professor.], [O Plano Nacional de Educação pede no máximo 30% até 2031. A cidade tem #pct(vinculo.valor, casas: 1).],
  [*Onde agir na merenda?*], [Preço pago por região, refeições por criança na creche e dinheiro do PNAE sem entrega.], [Preço acima da média: vale rever o contrato. Creche em tempo integral: ao menos 3 refeições por dia.],
)

= 2. Fontes
Todas as bases são do Portal de Dados Abertos da Prefeitura de São Paulo. Clique no nome da base para abrir a página dela.
#let base(nome, endereco) = link("https://dados.prefeitura.sp.gov.br/dataset/" + endereco, nome)
#table(columns: (auto, 1fr, auto),
  [Base], [Uso], [Referência],
  base([Perfil das turmas], "perfil-das-turmas-e-unidades-educacionais-em-funcionamento"), [vagas, matrículas e dados das escolas], [dez/24, jun/25, dez/25 e jun/26],
  base([Demanda e matrículas], "demanda-e-matriculas"), [fila de creche por distrito], [dez/24, dez/25 e out/26],
  base([Cadastro de escolas], "cadastro-de-escolas-municipais-conveniadas-e-privadas"), [coordenadas e subprefeitura], [dez/25],
  base([Ambientes das unidades], "ambientes-das-unidades-educacionais"), [espaços registrados em cada escola], [set/26],
  base([Execução orçamentária], "execucao-orcamentaria"), [previsto, congelado, contratado e entregue], [2018 a 19/11/2026],
  base([Perfil dos servidores], "microdados-servidores-perfil"), [vínculo e idade dos professores], [dez/23, dez/24 e dez/25],
  base([Refeições servidas], "alimentacao-escolar-relatorio-de-refeicoes-servidas"), [refeições por mês e tipo de unidade], [2025],
  base([Valor unitário das refeições], "alimentacao-escolar-valor-unitario-das-refeicoes"), [preço pago por refeição em cada região], [2024 e 2025],
  base([Distritos], "distritos"), [contornos dos mapas], [96 distritos],
)

= 3. Etapas do ETL
#let caixa(titulo, corpo) = block(fill: petroleo, radius: 5pt, inset: 9pt, width: 100%, height: 1.75cm, text(fill: white, size: 9pt)[*#titulo* \ #corpo])
#let seta = align(horizon + center, text(size: 15pt, fill: cinza)[>])
#block(breakable: false, grid(columns: (1fr, 14pt, 1fr, 14pt, 1fr, 14pt, 1fr), gutter: 3pt,
  caixa([1\. Coletar], [baixa os arquivos originais, sem alterar]), seta,
  caixa([2\. Tratar], [corrige e cria fatos e dimensões]), seta,
  caixa([3\. Testar], [#m.testes.len() testes; se um falhar, nada é gravado]), seta,
  caixa([4\. Calcular], [gera os indicadores e os mapas do painel]),
))

#block(breakable: false)[
== O que é corrigido na etapa 2
#table(columns: (4.1cm, 1fr, 5.6cm),
  [Problema na base], [O que foi feito], [Exemplo],
  [Números em formato de texto], [Convertidos para número.], ["1.234,56" vira 1234,56],
  [Nomes escritos de formas diferentes], [Maiúsculas, sem acento e sem espaços a mais.], ["São Mateus" e "SAO MATEUS" viram o mesmo distrito],
  [Dois nomes para o mesmo espaço], [Reunidos em um só nome.], ["Play ground" vira "Parque infantil"],
  [Fundamental em uma só etapa], [Separado pela série da turma.], [3º ano vira Fundamental I; 7º ano, Fundamental II],
  [Aluno contado duas vezes], [Turmas de atividades complementares saem do total de alunos.], [quem está no 5º ano e no reforço conta uma vez],
  [Orçamento de toda a Prefeitura], [Fica só a Secretaria Municipal de Educação.], [órgão de código 16],
  [Código da escola ilegível em servidores, em 2023 e 2024], [Nesses anos, a análise vai só até a região (DRE).], [por distrito e escola, só dez/25],
)
]

= 4. Regras de cálculo
As taxas aparecem no painel em porcentagem: 0,96 é 96%.
#show math.equation: set text(size: 11pt)
#show math.equation.where(block: true): set align(left)
#show math.equation.where(block: true): set block(spacing: 0pt)
#let regras(titulo, variaveis, ..itens) = block(breakable: false, above: 1.5em)[
  == #titulo
  #block(below: 1.1em, text(size: 9pt, fill: cinza)[#variaveis.])
  #grid(columns: (5.2cm, 1fr), row-gutter: 0.95em, align: horizon, ..itens)
]
#let nota(corpo) = block(above: 0.9em, text(size: 9pt, corpo))

#regras([Matrículas e vagas],
  [*Vagas:* as das turmas abertas. *Fila:* crianças à espera de creche, em out/26],
  [Taxa de ocupação], $ "Ocupação" = "Matrículas" / "Vagas" $,
  [Vagas livres], $ "Vagas_livres" = "Vagas" - "Matrículas" $,
  [Mudança em 1 ano], $ "Mudança" = "Matrículas"_"jun/26" - "Matrículas"_"jun/25" $,
  [Fila de creche], $ "Fila" = "Fila"_"até_30_dias" + "Fila"_"mais_de_30_dias" + "Fila"_"unidade_específica" $,
  [Fila maior que as vagas livres], $ "Fila"_"distrito" > "Vagas_livres"_"distrito" $,
)
#regras([Infraestrutura],
  [*Unidades:* creches e escolas analisadas em cada etapa],
  [Taxa sem o espaço], $ "Taxa" = "Unidades_sem_registro_do_espaço" / "Unidades_analisadas" $,
)
#nota[*Unidades analisadas:* só as que têm 5 ou mais tipos de ambiente no cadastro, #num(d.infra.analisadas) no total. Com menos, o cadastro é tratado como incompleto.]
#nota[*Espaços avaliados:* sanitário acessível em todas as etapas. Na creche e na pré-escola, também parque infantil, refeitório e brinquedoteca. No fundamental, também quadra, sala de leitura e laboratórios de informática e de ciências.]
#regras([Orçamento],
  [*Previsto:* orçamento atualizado. *Contratado:* valor empenhado. *Entregue:* valor liquidado, com o serviço feito e conferido. *Congelado:* bloqueado pela Prefeitura],
  [Taxa de entrega], $ "Entrega" = "Entregue" / "Previsto" $,
  [Contratado, a entregar], $ "A_entregar" = "Contratado" - "Entregue" $,
  [Ainda não usado], $ "Não_usado" = "Previsto" - "Contratado" - "Congelado" $,
)
#regras([Servidores],
  [*Cargos:* os de professor da rede direta, em dez/25],
  [Taxa sem cargo efetivo], $ "Taxa" = "Cargos_sem_vínculo_efetivo" / "Total_de_cargos" $,
  [Taxa com 60 anos ou mais], $ "Taxa" = "Cargos_efetivos_com_60_anos_ou_mais" / "Cargos_efetivos" $,
)
#nota[*Privacidade:* o painel não tem dados individuais. Escolas com até 2 professores de 60 anos ou mais mostram "até 2".]
#regras([Alimentação],
  [*Refeições:* inclui lanches. *Matrículas:* as de dez/25, no mesmo tipo de unidade],
  [Preço médio da cidade], $ "Preço_médio" = "Soma_dos_preços_das_13_regiões" / 13 $,
  [Refeições por criança, por dia], $ "Refeições_por_criança" = "Refeições_do_mês" / ("Dias_letivos_do_mês" dot "Matrículas") $,
)
#nota[*Preço:* as 13 regiões têm o mesmo peso. Campo Limpo tem dois lotes, e o valor é a média deles.]
#nota[*Meses usados:* de fev a dez/25. Janeiro, mês de férias, está em branco na base. Em dezembro, a rede direta teve 15 dias letivos, e a parceira informou só 10; cada rede usa os seus dias.]

= 5. Verificações
O modelo só é gravado se passar em #m.testes.len() testes automáticos, e todos passaram. Eles conferem se:
- nenhuma turma, distrito ou ambiente se repete, e toda escola tem rede, região e distrito;
- orçamento, servidores e refeições somam o mesmo antes e depois do tratamento;
- a soma dos distritos é igual ao total publicado;
- as matrículas das turmas batem com as da base de demanda, com diferença máxima aceita de 0,5%.

= 6. Limitações
- *Critérios do painel:* os limites de ocupação e de cadastro não são normas oficiais.
- *Vagas* são as das turmas abertas, não a capacidade do prédio.
- *Espaço sem registro* pode existir na escola e não estar no cadastro.
- *Datas diferentes:* fila (out/26) e vagas (jun/26) podem ser comparadas, mas não subtraídas.
- *Orçamento:* 2026 não fechou, e os valores não têm correção pela inflação. A fonte não informa a escola, então não há custo por escola.
- *Refeições:* a contagem mudou em 2025, por isso não há anos anteriores. Nas creches parceiras, a fonte conta pelo cadastro de alunos; nas outras, pelas refeições servidas. A comparação é aproximada.
- *Preço por refeição:* sem a quantidade por região e as condições do contrato, não dá para calcular economia.
- *Servidores:* são cargos, não pessoas. Quem tem dois cargos conta duas vezes.

#pagebreak(weak: true)
// ---------- anexo: diagrama, com medidas em cm ----------
#let traco(tracejado: false, ..pontos) = place(top + left, curve(
  stroke: (paint: cinza, thickness: 0.8pt, dash: if tracejado { "dashed" } else { none }),
  curve.move(pontos.pos().first().map(v => v * 1cm)),
  ..pontos.pos().slice(1).map(p => curve.line(p.map(v => v * 1cm))),
))
#let chave(cor, t) = box(baseline: 1pt, rect(width: 8pt, height: 8pt, radius: 2pt, fill: cor)) + h(4pt) + text(size: 9pt, t) + h(12pt)
#let legenda = chave(vermelho, [Fato]) + chave(petroleo, [Dimensão])

= Anexo. Modelo dimensional
São sete fatos e oito dimensões, todos ligados por chave. *PK* é a chave que identifica cada linha da tabela, e *FK* é a chave que aponta para outra tabela.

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
// colunas: fatos e dimensões ligadas só a eles em 0; dimensões em 6,15; fatos e região em 12,3
#let (e, c, r) = (4.7, 6.15, 12.3)
#let f = c + 4.7
#let fora = r + 5.05
#let (tempo, escola, distrito, etapa, macro, classe) = (0, 2.7, 7.4, 10.1, 13.3, 15.5)
#let (turma, ambiente, tipo, refeicao, orcamento) = (0.8, 5.5, 7.75, 10.55, 14.5)
#let (servidor, regiao, preco, demanda) = (0, 4.15, 6.3, 9.5)
#block(width: 17cm, height: 20cm, breakable: false, {
  let cheia(a, ka, m, b, kb, xa, xb) = traco((xa, meio(a, ka)), (m, meio(a, ka)), (m, meio(b, kb)), (xb, meio(b, kb)))
  cheia(turma, 1, 5.2, tempo, 0, e, c)
  cheia(turma, 2, 5.65, escola, 0, e, c)
  cheia(turma, 3, 5.25, etapa, 0, e, c)
  cheia(ambiente, 0, 5.65, escola, 0, e, c)
  cheia(orcamento, 1, 5.4, classe, 0, e, c)
  cheia(turma, 4, -0.35, tipo, 0, 0, 0)
  cheia(refeicao, 1, -0.35, tipo, 0, 0, 0)
  cheia(servidor, 0, 11.6, tempo, 0, r, f)
  cheia(servidor, 1, 11.85, escola, 0, r, f)
  cheia(escola, 2, 12.05, regiao, 0, f, r)
  cheia(servidor, 2, fora, regiao, 0, r + 4.7, r + 4.7)
  cheia(preco, 1, fora, regiao, 0, r + 4.7, r + 4.7)
  cheia(demanda, 0, 11.25, tempo, 0, r, f)
  cheia(demanda, 1, 11.6, distrito, 0, r, f)
  cheia(demanda, 2, 11.85, etapa, 0, r, f)
  traco((c + 2.35, escola + 4), (c + 2.35, distrito))
  traco((c + 2.35, etapa + 2), (c + 2.35, macro))
  traco((c + 2.35, macro + 1), (c + 2.35, classe))
  tabela(0, turma, "fato_turma", (("PK", "id_turma"), ("FK", "data_ref"), ("FK", "id_escola"), ("FK", "id_etapa"), ("FK", "id_tipo_unidade"), ("", "serie, turno"), ("", "vagas, matriculas")), vermelho)
  tabela(0, ambiente, "fato_ambiente", (("FK", "id_escola"), ("", "ambiente, espaco")), vermelho)
  tabela(0, tipo, "dim_tipo_unidade", (("PK", "id_tipo_unidade"), ("", "tipo_unidade"), ("", "gestao")), petroleo)
  tabela(0, refeicao, "fato_refeicao", (("", "ano, mes"), ("FK", "id_tipo_unidade"), ("", "refeicoes, dias_uteis")), vermelho)
  tabela(0, orcamento, "fato_orcamento", (("", "ano"), ("FK", "id_classificacao"), ("", "vl_orcado_inicial"), ("", "vl_orcado_atualizado"), ("", "vl_congelado"), ("", "vl_empenhado"), ("", "vl_liquidado, vl_pago")), vermelho)
  tabela(c, tempo, "dim_tempo", (("PK", "data_ref"), ("", "ano, mes"), ("", "fechamento_ano")), petroleo)
  tabela(c, escola, "dim_escola", (("PK", "id_escola"), ("FK", "id_distrito"), ("FK", "id_regiao"), ("", "tipo"), ("", "nome, rede, cod_inep"), ("", "subprefeitura"), ("", "latitude, longitude")), petroleo)
  tabela(c, distrito, "dim_distrito", (("PK", "id_distrito"), ("", "distrito"), ("", "latitude, longitude")), petroleo)
  tabela(c, etapa, "dim_etapa", (("PK", "id_etapa"), ("FK", "id_macroetapa"), ("", "etapa, ordem"), ("", "regular")), petroleo)
  tabela(c, macro, "dim_macroetapa", (("PK", "id_macroetapa"), ("", "macroetapa")), petroleo)
  tabela(c, classe, "dim_classificacao", (("PK", "id_classificacao"), ("FK", "id_macroetapa"), ("", "grupo_despesa, programa"), ("", "subfuncao"), ("", "projeto_atividade"), ("", "unidade_orcamentaria"), ("", "vinculo_recurso")), petroleo)
  tabela(r, servidor, "fato_servidor", (("FK", "data_ref"), ("FK", "id_escola"), ("FK", "id_regiao"), ("", "cargo, vinculo"), ("", "faixa_idade"), ("", "cargos")), vermelho)
  tabela(r, regiao, "dim_regiao", (("PK", "id_regiao"), ("", "regiao")), petroleo)
  tabela(r, preco, "fato_preco_refeicao", (("", "ano, lote"), ("FK", "id_regiao"), ("", "tipo_refeicao"), ("", "preco")), vermelho)
  tabela(r, demanda, "fato_demanda", (("FK", "data_ref"), ("FK", "id_distrito"), ("FK", "id_etapa"), ("", "matriculas, fila_total"), ("", "fila por tipo de espera")), vermelho)
})

*Ano:* orçamento, refeições e preços não têm data de retrato e se ligam às outras tabelas pelo ano.
