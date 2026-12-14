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
  [*Onde agir na merenda?*], [Preço pago por região, refeições por criança na creche e dinheiro do PNAE sem entrega.], [Preço acima da média pede revisão do contrato. Creche em tempo integral: ao menos 3 refeições por dia.],
)

= 2. Fontes
Todas as bases são do Portal de Dados Abertos da Prefeitura de São Paulo. O nome leva à página da base.
#let base(nome, endereco) = link("https://dados.prefeitura.sp.gov.br/dataset/" + endereco, nome)
#table(columns: (auto, 1fr, auto),
  [Base], [Uso], [Referência],
  base([Perfil das turmas], "perfil-das-turmas-e-unidades-educacionais-em-funcionamento"), [vagas, matrículas e dados das escolas], [dez/24, jun/25, dez/25 e jun/26],
  base([Demanda e matrículas], "demanda-e-matriculas"), [fila de creche por distrito], [dez/24, dez/25 e out/26],
  base([Cadastro de escolas], "cadastro-de-escolas-municipais-conveniadas-e-privadas"), [coordenadas e subprefeitura], [dez/25],
  base([Ambientes das unidades], "ambientes-das-unidades-educacionais"), [espaços registrados em cada escola], [set/26],
  base([Execução orçamentária], "execucao-orcamentaria"), [previsto, congelado, contratado e entregue], [2018 a 19/11/2026],
  base([Perfil dos servidores], "microdados-servidores-perfil"), [vínculo e idade dos professores], [dez/23, dez/24 e dez/25],
  base([Refeições servidas], "alimentacao-escolar-relatorio-de-refeicoes-servidas"), [refeições por mês e tipo de unidade], [só 2025, pois a contagem mudou],
  base([Valor unitário das refeições], "alimentacao-escolar-valor-unitario-das-refeicoes"), [preço pago por refeição em cada região], [2024 e 2025],
  base([Distritos], "distritos"), [contornos dos mapas], [96 distritos],
)

= 3. Etapas do ETL
#let caixa(titulo, corpo, cor) = block(fill: cor, radius: 5pt, inset: 9pt, width: 100%, height: 2.2cm, text(fill: white, size: 9pt)[*#titulo* \ #corpo])
#let seta = align(horizon + center, text(size: 15pt, fill: cinza)[>])
#block(breakable: false, grid(columns: (1fr, 14pt, 1fr, 14pt, 1fr, 14pt, 1fr), gutter: 3pt,
  caixa([1\. Coletar], [baixa os arquivos originais, sem alterar], petroleo), seta,
  caixa([2\. Tratar e modelar], [limpa, padroniza e cria as tabelas], petroleo), seta,
  caixa([3\. Verificar], [#m.testes.len() testes; se um falhar, nada é gravado], vermelho), seta,
  caixa([4\. Agregar], [gera os números e os mapas do painel], petroleo),
))

#block(breakable: false, table(columns: (6.2cm, 1fr),
  [Problema na fonte], [Tratamento],
  [Codificação e formato dos números], [Acentos são lidos corretamente em qualquer arquivo, e "1.234,56" vira número.],
  [Nomes com grafias diferentes], [Distritos e regiões são comparados em maiúsculas e sem acento. "Parque infantil" e "playground" viram um só espaço.],
  [Ensino fundamental em uma só etapa], [Dividido pela série: do 1º ao 5º ano é Fundamental I; do 6º ao 9º, Fundamental II.],
  [Aluno repetido em atividades complementares], [Essas turmas ficam fora do total de alunos.],
  [Orçamento de toda a Prefeitura], [Só o órgão 16, Secretaria Municipal de Educação. A origem do dinheiro é analisada de 2023 em diante; antes, vem vazia.],
  [Código da escola errado em servidores], [O detalhe por distrito e escola usa só dez/25.],
))

= 4. Regras de cálculo
#let regras(titulo, ..linhas) = block(breakable: false)[
  == #titulo
  #table(columns: (4.4cm, 1fr), [Indicador], [Cálculo], ..linhas)
]
#regras([Matrículas e vagas],
  [Taxa de ocupação], [matrículas ÷ vagas das turmas abertas, em jun/26],
  [Vagas livres], [vagas − matrículas],
  [Mudança em 1 ano], [matrículas de jun/26 − matrículas de jun/25, sempre no mesmo mês],
  [Fila de creche], [até 30 dias + mais de 30 dias + unidade específica, em out/26],
  [Fila maior que as vagas livres], [distritos em que a fila passa das vagas livres de creche],
)
#regras([Infraestrutura],
  [Unidades analisadas], [unidades com ao menos 5 tipos de ambiente no cadastro: #num(d.infra.analisadas). As demais têm cadastro incompleto.],
  [Espaços avaliados], [Creche e pré-escola: sanitário acessível, parque infantil, refeitório e brinquedoteca. Fundamental: sanitário acessível, quadra, sala de leitura e laboratórios de informática e de ciências.],
  [Taxa sem o espaço], [unidades sem registro do espaço ÷ unidades analisadas da etapa],
)
#regras([Orçamento],
  [Previsto], [orçado atualizado até 19/11/2026],
  [Entregue], [valor liquidado: serviço feito e conferido],
  [Contratado, a entregar], [empenhado − liquidado],
  [Congelado], [bloqueado pela Prefeitura],
  [Ainda não usado], [previsto − empenhado − congelado],
  [Taxa de entrega], [entregue ÷ previsto],
)
#regras([Servidores],
  [Taxa sem cargo efetivo], [cargos sem vínculo efetivo ÷ cargos de professor da rede direta, em dez/25],
  [Taxa com 60 anos ou mais], [cargos de professores efetivos com 60 anos ou mais ÷ cargos de professores efetivos],
  [Privacidade], [O painel não tem dados individuais. Escolas com até 2 professores de 60 anos ou mais mostram "até 2".],
)
#regras([Alimentação],
  [Preço por refeição], [valor unitário pago às empresas em 2025. A média da cidade é a simples das 13 regiões. Campo Limpo tem dois lotes, e o valor é a média deles.],
  [Refeições por dia letivo], [refeições e lanches ÷ dias letivos, de fev a nov/25. Dezembro fica fora porque a rede parceira informou só 10 dias.],
  [Refeições por criança, por dia], [refeições por dia letivo ÷ matrículas de dez/25 no mesmo tipo de unidade. Inclui as crianças de pré-escola atendidas nas creches. O mínimo de 3 vem da Resolução FNDE 4/2026, art. 18.],
  [Origem do dinheiro], [valor entregue nos projetos 6553 e 2801, por origem: Prefeitura, salário-educação e PNAE. Não inclui o Leve Leite.],
)

= 5. Verificações
O modelo só é gravado se passar em #m.testes.len() testes automáticos, e todos passaram. Eles conferem se:
- nenhuma turma, distrito ou ambiente se repete, e toda escola tem rede, região e distrito;
- orçamento, servidores e refeições somam o mesmo antes e depois do tratamento;
- a soma dos distritos é igual ao total publicado;
- as matrículas das turmas batem com as da base de demanda, com diferença máxima aceita de 0,5%.

// Números do teste de 14/12/2026. Erro = soma das diferenças ÷ soma da demanda real, nos 96 distritos.
#block(breakable: false, above: 1.7em)[
= 6. Teste de previsão para creche
Foi testada uma previsão da demanda de creche por distrito, com um ano de antecedência. Demanda é a soma de matrículas e fila. O teste simulou cada ano de 2011 a 2026, usando só os dados que existiam até o ano anterior, e comparou cinco métodos com a conta mais simples: repetir o ano anterior.

#table(columns: (1fr, auto, auto), align: (left, right, right),
  [Método], [Erro médio], [Anos em que superou repetir],
  [*Repetir o ano anterior*], [*7,1%*], [referência],
  [Tendência do distrito], [7,8%], [7 de 16],
  [Metade da variação da cidade], [8,0%], [7 de 16],
  [Regressão linear], [8,7%], [4 de 16],
  [Reta de 3 anos do distrito], [9,1%], [6 de 16],
  [Variação da cidade], [10,0%], [6 de 16],
)
*Resultado:* nenhum método foi melhor que repetir o ano anterior de forma consistente. Por isso, *a previsão não entrou no painel*. Um próximo passo é incluir nascimentos por distrito.

#text(size: 8.5pt, fill: cinza)[O teste usa a base Demanda e matrículas, de 2006 a 2026: setembro até 2022, outubro depois.]
]

= 7. Limitações
- *Critérios do painel:* os limites de ocupação e de cadastro não são normas oficiais.
- *Vagas* são as das turmas abertas, não a capacidade do prédio.
- *Espaço sem registro* pode existir na escola e não estar no cadastro.
- *Datas diferentes:* fila (out/26) e vagas (jun/26) podem ser comparadas, mas não subtraídas.
- *Orçamento:* 2026 não fechou, e os valores não têm correção pela inflação. A fonte não informa a escola, então não há custo por escola.
- *Refeições:* nas creches parceiras, a fonte conta pelo cadastro de alunos; nas outras, pelas refeições servidas. A comparação é aproximada.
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
#let legenda = chave(vermelho, [O que é medido]) + chave(petroleo, [Como filtrar e agrupar])

= Anexo. Modelo dimensional
Sete fatos guardam o que é medido, e seis dimensões servem para filtrar e agrupar. #text(weight: "bold")[PK] é a chave que identifica a linha; #text(weight: "bold")[FK], a que aponta para outra tabela. Linha cheia: ligação por chave. Linha tracejada: ligação por um campo em comum.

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

*Ligações por campo em comum:* preço e região, por `dre`; refeições e escolas, por tipo de unidade, com uma tabela de correspondência. Orçamento, refeições e preços se juntam às outras tabelas pelo ano.
