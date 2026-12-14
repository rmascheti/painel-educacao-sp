"""Agrega o modelo dimensional no JSON consumido pelo painel React.

Saída: src/dados/painel.json (indicadores) escolas.json (vagas por escola) e
       espacos.json (unidades analisadas e os espaços que faltam em cada uma) e professores.json (por escola)
Uso:   python -I dados/agregar.py   (depois de modelo.py)

Os critérios dos indicadores estão em docs/regras-de-negocio.typ.
"""
from __future__ import annotations

import json
import unicodedata
from pathlib import Path

import pandas as pd

RAIZ = Path(__file__).resolve().parent.parent
MODELO = RAIZ / "dados" / "saida"
SAIDA = RAIZ / "src" / "dados"

ETAPAS = {"CRECHE": "Creche", "PRE": "Pré-escola", "FUND1": "Fundamental I", "FUND2": "Fundamental II"}
LIMITE = 98.0  # % de ocupação a partir da qual a etapa está "no limite"
MIN_TIPOS = 5  # menos tipos de ambiente que isso = cadastro incompleto, fora da análise
MIN_FALTAS = 2
MIN_ALERTAS = 3
INFANTIL = ["Sanitário acessível", "Parque infantil", "Refeitório", "Brinquedoteca"]
FUNDAMENTAL = ["Sanitário acessível", "Quadra", "Sala de leitura", "Lab. de informática", "Lab. de ciências"]
INFRA = [("Creche", ["CRECHE"], INFANTIL), ("Pré-escola", ["PRE"], INFANTIL),
         ("Fundamental", ["FUND1", "FUND2"], FUNDAMENTAL)]
GRUPOS = {"Custeio": "OUTRAS DESPESAS CORRENTES", "Pessoal": "PESSOAL E ENCARGOS SOCIAIS",
          "Investimentos": "INVESTIMENTOS"}


# nomes curtos dos projetos do orçamento, pelo código
PROJETOS = {
    "2100": "Administração", "2801": "Alimentação escolar (verba federal)", "2818": "Equipamentos de informática",
    "2826": "Operação de EMEFs", "2827": "Escolas bilíngues para surdos", "2828": "Creches parceiras",
    "2831": "Material pedagógico", "2841": "Verba das escolas: fundamental", "2849": "Transporte escolar: infantil",
    "2850": "Transporte escolar: fundamental", "2856": "Profissionais das creches (CEI)",
    "2857": "Profissionais do fundamental", "2858": "Profissionais das EMEIs", "2873": "Leve Leite",
    "2877": "Profissionais dos CEMEIs", "2883": "Operação de EMEFMs", "3020": "Educação Paulistana (BID)",
    "3359": "Construção de creches (CEI)", "3361": "Construção de EMEIs", "3362": "Reforma de EMEIs",
    "3363": "Construção de CEUs", "3364": "Reforma de CEUs", "3365": "Construção de EMEFs",
    "3366": "Reforma de EMEFs", "4360": "Operação de creches (CEI)", "4362": "Operação de EMEIs",
    "4364": "Operação de CEUs", "6553": "Alimentação escolar",
}
AREAS = {
    "PROF.DE ED.INFANTIL": "Educação infantil", "PROF.ED.INF.E ENS.FUND.I": "Infantil e fundamental I",
    **{f"PROF.ENS.FUND.II E MED.-{k}": v for k, v in {
        "ED.FISICA": "Educação Física", "INGLES": "Inglês", "PORTUGUES": "Português", "ARTES": "Artes",
        "CIENCIAS": "Ciências", "GEOGRAFIA": "Geografia", "HISTORIA": "História", "MATEMATICA": "Matemática"}.items()},
}
TIPOS = {"CR.P.CONV": "CEI parceiro", "CEI INDIR": "CEI indireto", "CEI DIRET": "CEI"}
MINUSCULAS = {"de", "da", "do", "dos", "das", "e", "o", "para"}
# as fontes publicam os nomes em maiúsculas e sem acento
ACENTOS = {p.lower(): p for p in (
    "Água Alípio América André Ângela Antônio Antônia Araújo Associação Belém Bonifácio Brás Brasilândia Butantã "
    "Cangaíba Capão Carrão Cecília César Cláudio Comunitária Conceição Consolação Criança Curuçá Estância Família "
    "Fátima Fé Flávio Getúlio Glória Gonçalves Grajaú Guimarães Hélio Inácio Irmã Jaçanã Jacuí Jaguaré Jaraguá João "
    "José Júlio Júnior Líder Limão Lúcia Luís Mário Missão Mônica Olímpio Paraíso Patrícia República Rogério Sacomã São Saúde "
    "Sé Sebastião Sônia Tatuapé Tremembé Vinícius Vitória").split()}
SEM_ACENTO = {unicodedata.normalize("NFKD", k).encode("ascii", "ignore").decode(): v for k, v in ACENTOS.items()}


def nome_proprio(texto: str) -> str:
    """'JARDIM SAO LUIS' -> 'Jardim São Luís'."""
    palavras = [p if p in MINUSCULAS else SEM_ACENTO.get(p, p.upper() if set(p) <= set("ivx") else p.capitalize())
                for p in texto.lower().split()]
    nome = " ".join(palavras)
    return nome[:1].upper() + nome[1:].replace("reguesia do o", "reguesia do Ó")


def nome_escola(tipo: str, nome: str) -> str:
    """'EMEF' + 'GUIMARAES, ULYSSES, DEP.' -> tipo, título e nome na ordem de leitura."""
    nome, _, titulo = nome.partition(",")
    titulo = titulo.split("-")[0].strip()
    return " ".join(x for x in (TIPOS.get(tipo, tipo), nome_proprio(titulo), nome_proprio(nome)) if x)


def nome_projeto(texto: str) -> str:
    """'3361 - Construção de ...' -> nome curto, se houver, ou a descrição sem o código."""
    nome = texto[7:].replace("Ampliação, Reforma e Requalificação", "Reforma").replace("Manutenção e Operação", "Operação")
    return PROJETOS.get(texto[:4], nome)


def pct(parte: float, todo: float, casas: int = 1) -> float:
    return round(float(parte) / float(todo) * 100, casas)


def faltas_por_escola(turma: pd.DataFrame, ambiente: pd.DataFrame):
    """Nº de espaços em falta por escola: em cada etapa e no conjunto de etapas que ela atende."""
    tipos = ambiente.groupby("id_escola").ambiente.nunique()
    validas = set(tipos[tipos >= MIN_TIPOS].index)
    tem = ambiente.dropna(subset="espaco").groupby("id_escola").espaco.agg(set).to_dict()
    exigidos: dict[int, set] = {}
    etapas = {}
    for nome, ids, espacos in INFRA:
        escolas = sorted(set(turma[turma.id_etapa.isin(ids)].id_escola) & validas)
        etapas[nome] = pd.Series({e: len(set(espacos) - tem.get(e, set())) for e in escolas})
        for e in escolas:
            exigidos.setdefault(e, set()).update(espacos)
    return etapas, pd.Series({e: len(x - tem.get(e, set())) for e, x in exigidos.items()})


def visao_executiva(t: dict[str, pd.DataFrame]) -> dict:
    escola = t["dim_escola"]
    turma = t["fato_turma"]
    turma = turma[(turma.data_ref == turma.data_ref.max()) & turma.id_etapa.isin(ETAPAS)]
    turma = turma.merge(escola[["id_escola", "dre", "id_distrito"]], on="id_escola", validate="m:1")

    total = turma.groupby("id_etapa")[["vagas", "matriculas"]].sum()
    livres = total.vagas - total.matriculas
    g = turma.groupby(["dre", "id_etapa"])[["vagas", "matriculas"]].sum()
    ocupacao = (g.matriculas / g.vagas * 100).round(1).unstack()
    no_limite = ocupacao >= LIMITE

    demanda = t["fato_demanda"]
    fila = demanda[(demanda.data_ref == demanda.data_ref.max()) & (demanda.id_etapa == "CRECHE")]
    dre_distrito = turma.groupby("id_distrito").dre.agg(["first", "nunique"])
    assert dre_distrito["nunique"].max() == 1, "distrito em mais de uma DRE"
    fila_dre = fila.groupby(fila.id_distrito.map(dre_distrito["first"])).fila_total.sum()
    assert fila_dre.sum() == fila.fila_total.sum(), "fila perdida na agregação por DRE"
    creche = g.matriculas.unstack()["CRECHE"]
    parte_fila = fila_dre / (fila_dre + creche) * 100
    media_fila = fila_dre.sum() / (fila_dre.sum() + creche.sum()) * 100

    faltas_etapa, faltas = faltas_por_escola(turma, t["fato_ambiente"])
    fund = faltas_etapa["Fundamental"] >= MIN_FALTAS
    por_dre = fund.groupby(fund.index.map(escola.set_index("id_escola").dre)).agg(["sum", "size"])
    media_espacos = fund.mean() * 100

    regioes = []
    for dre in ocupacao.index:
        com, de = int(por_dre["sum"][dre]), int(por_dre["size"][dre])
        etapas = [nome for e, nome in ETAPAS.items() if no_limite.loc[dre, e]]
        alerta_fila = bool(parte_fila[dre] > media_fila)
        alerta_espacos = bool(com / de * 100 > media_espacos)
        regioes.append({"nome": dre, "etapasNoLimite": etapas,
                        "fila": round(float(parte_fila[dre]), 1), "alertaFila": alerta_fila,
                        "escolasComFalta": com, "escolas": de, "alertaEspacos": alerta_espacos,
                        "alertas": len(etapas) + alerta_fila + alerta_espacos, "_fila": parte_fila[dre]})
    regioes.sort(key=lambda r: (-r["alertas"], -len(r["etapasNoLimite"]), -r["_fila"]))
    for r in regioes:
        del r["_fila"]

    orc = t["fato_orcamento"].merge(t["dim_classificacao"], on="id_classificacao", validate="m:1")
    orc = orc[orc.ano == orc.ano.max()].groupby("grupo_despesa")[["vl_liquidado", "vl_orcado_atualizado"]].sum()
    entregue = [{"nome": n, "valor": pct(orc.vl_liquidado[k], orc.vl_orcado_atualizado[k])} for n, k in GRUPOS.items()]

    return {
        "vagas": {"livres": int(livres.sum()), "parteCreche": pct(livres["CRECHE"], livres.sum()), "regioes": len(regioes),
                  "noLimite": [{"nome": n, "valor": int(no_limite[e].sum())} for e, n in ETAPAS.items()]},
        "infra": {"unidades": int((faltas >= MIN_FALTAS).sum()), "analisadas": len(faltas),
                  "etapas": [{"nome": n, "valor": pct((f >= MIN_FALTAS).sum(), len(f))} for n, f in faltas_etapa.items()]},
        "orcamento": {"entregue": entregue},
        "medias": {"fila": round(float(media_fila), 1), "espacos": round(float(media_espacos), 1)},
        "regioes": [r for r in regioes if r["alertas"] >= MIN_ALERTAS],
    }


def resumo(df: pd.DataFrame) -> dict:
    """Vagas, matrículas e ocupação de um conjunto de turmas."""
    v, m = int(df.vagas.sum()), int(df.matriculas.sum())
    return {"vagas": v, "matriculas": m, "ocupacao": pct(m, v)}


def matriculas_e_vagas(t: dict[str, pd.DataFrame]) -> tuple[dict, dict]:
    turma = t["fato_turma"][t["fato_turma"].id_etapa.isin(ETAPAS)]
    turma = turma.merge(t["dim_escola"][["id_escola", "nome", "tipo", "dre", "id_distrito"]], on="id_escola", validate="m:1")
    atual = turma.data_ref.max()
    antes = f"{int(atual[:4]) - 1}{atual[4:]}"  # mesma data do ano anterior: junho e dezembro não se comparam
    assert antes in set(turma.data_ref), f"sem turmas em {antes}"
    hoje = turma[turma.data_ref == atual]
    soma = turma.groupby("data_ref").matriculas.sum()

    etapas, escolas = [], {}
    for id_etapa, nome in ETAPAS.items():
        x, h = turma[turma.id_etapa == id_etapa], hoje[hoje.id_etapa == id_etapa]
        a, d = (x[x.data_ref == q].groupby("id_escola").matriculas.sum() for q in (antes, atual))
        etapas.append({
            "id": id_etapa, "nome": nome, **resumo(h), "variacao": int(d.sum() - a.sum()),
            "variacaoPct": round((d.sum() / a.sum() - 1) * 100, 1),
            "regioes": [{"nome": n, **resumo(g)} for n, g in h.groupby("dre")],
            "distritos": [{"id": int(i), **resumo(g)} for i, g in h.groupby("id_distrito")],
        })
        e = h.groupby(["id_escola", "tipo", "nome", "id_distrito"], as_index=False)[["vagas", "matriculas"]].sum()
        escolas[id_etapa] = [[nome_escola(r.tipo, r.nome), int(r.id_distrito), int(r.vagas), int(r.matriculas)]
                             for r in e.itertuples()]

    demanda = t["fato_demanda"]
    fila = demanda[demanda.data_ref == demanda.data_ref.max()]
    assert fila[fila.id_etapa != "CRECHE"].fila_total.sum() == 0, "há fila fora da creche: rever a tela"
    fila = fila[fila.id_etapa == "CRECHE"]
    dre = hoje.groupby("id_distrito").dre.first()
    return {
        "total": {**resumo(hoje), "variacaoPct": round((soma[atual] / soma[antes] - 1) * 100, 1)},
        "etapas": etapas,
        "distritos": {str(r.id_distrito): {"nome": nome_proprio(r.distrito), "dre": dre[r.id_distrito]}
                      for r in t["dim_distrito"].itertuples()},
        "fila": {"total": int(fila.fila_total.sum()), "mais30": int(fila.fila_mais_30_dias.sum()),
                 "unidadeEspecifica": int(fila.fila_unidade_especifica.sum()),
                 "distritos": {str(r.id_distrito): int(r.fila_total) for r in fila.itertuples()}},
    }, escolas


def infraestrutura(t: dict[str, pd.DataFrame]) -> tuple[dict, dict]:
    escola = t["dim_escola"].set_index("id_escola")
    turma = t["fato_turma"]
    turma = turma[(turma.data_ref == turma.data_ref.max()) & turma.id_etapa.isin(ETAPAS)]
    _, faltas = faltas_por_escola(turma, t["fato_ambiente"])
    com = t["fato_ambiente"].dropna(subset="espaco").groupby("espaco").id_escola.agg(set)

    etapas, escolas = [], {}
    for nome, ids, espacos in INFRA:
        alunos = turma[turma.id_etapa.isin(ids)].groupby("id_escola").matriculas.sum()
        x = pd.DataFrame({"alunos": alunos[alunos.index.isin(faltas.index)]})
        for e in espacos:
            x[e] = ~x.index.isin(com[e])
        x["dre"], x["id_distrito"] = escola.dre.reindex(x.index), escola.id_distrito.reindex(x.index)
        etapas.append({
            "nome": nome, "unidades": len(x),
            "espacos": [{"nome": e, "sem": int(x[e].sum()), "alunos": int(x.alunos[x[e]].sum())} for e in espacos],
            "regioes": [{"nome": d, "unidades": len(g), "sem": [int(g[e].sum()) for e in espacos]}
                        for d, g in x.groupby("dre")],
            "distritos": [{"id": int(d), "unidades": len(g), "sem": [int(g[e].sum()) for e in espacos]}
                          for d, g in x.groupby("id_distrito")],
        })
        escolas[nome] = [[nome_escola(escola.tipo[i], escola.nome[i]), int(r.id_distrito), int(r.alunos),
                          [k for k, e in enumerate(espacos) if r[e]]]
                         for i, r in x.sort_values("alunos", ascending=False).iterrows()]
    return {
        "analisadas": len(faltas), "semDoisOuMais": int((faltas >= MIN_FALTAS).sum()),
        "semSanitario": int((~faltas.index.isin(com["Sanitário acessível"])).sum()), "etapas": etapas,
    }, escolas


def orcamento(t: dict[str, pd.DataFrame]) -> dict:
    medidas = {"orcado": "vl_orcado_atualizado", "congelado": "vl_congelado", "empenhado": "vl_empenhado",
               "liquidado": "vl_liquidado"}
    o = t["fato_orcamento"].merge(t["dim_classificacao"], on="id_classificacao", validate="m:1")
    hoje = o[o.ano == o.ano.max()]
    milhoes = lambda df: {k: round(float(df[v].sum()) / 1e6, 2) for k, v in medidas.items()}

    grupos = []
    for nome, k in GRUPOS.items():
        x = hoje[hoje.grupo_despesa == k]
        assert (x.vl_orcado_atualizado - x.vl_empenhado - x.vl_congelado).min() > -1, "parte negativa do orçamento"
        anos = o[o.grupo_despesa == k].groupby("ano")[["vl_liquidado", "vl_orcado_atualizado"]].sum()
        projetos = [{"nome": nome_projeto(p), "etapa": m, **milhoes(g)}
                    for (p, m), g in x.groupby(["projeto_atividade", "macroetapa"]) if g.vl_orcado_atualizado.sum() > 0]
        etapa = x.groupby("macroetapa")[["vl_orcado_inicial", "vl_orcado_atualizado"]].sum() / 1e6
        grupos.append({
            "nome": nome, **milhoes(x),
            "anos": [{"ano": int(a), "valor": pct(r.vl_liquidado, r.vl_orcado_atualizado)} for a, r in anos.iterrows()],
            "etapas": [{"nome": m, "inicial": round(float(etapa.vl_orcado_inicial[m]), 1),
                        "atual": round(float(etapa.vl_orcado_atualizado[m]), 1)}
                       for m in ("Educação Infantil", "Ensino Fundamental")],
            "projetos": sorted(projetos, key=lambda p: -p["orcado"]),
        })
    return {"total": milhoes(hoje), "grupos": grupos}


MAX_OCULTO = 2


def servidores(t: dict[str, pd.DataFrame]) -> tuple[dict, list]:
    """Cargos de professor sem vínculo efetivo e, entre os efetivos, parcela com 60 anos ou mais.

    Por escola, de 0 a MAX_OCULTO professores com 60+ viram None, para não indicar a idade de ninguém.
    """
    s = t["fato_servidor"]
    s = s[s.cargo.fillna("").str.startswith("PROF.")]
    escola = t["dim_escola"][["id_escola", "nome", "tipo", "id_distrito"]]

    def sem_efetivo(df: pd.DataFrame) -> dict:
        n, v = int(df.cargos.sum()), int(df.cargos[df.vinculo != "EFETIVO"].sum())
        return {"parte": v, "todo": n, "valor": pct(v, n)}

    atual = s[s.data_ref == s.data_ref.max()]
    todos_na_escola = atual.dropna(subset="id_escola").merge(escola, on="id_escola", validate="m:1")
    vinculo = {
        **sem_efetivo(atual),
        "anos": [{"ano": int(d[:4]), **sem_efetivo(g)} for d, g in s.groupby("data_ref")],
        "regioes": [{"nome": d, **sem_efetivo(g)} for d, g in atual.groupby("dre")],
        "distritos": [{"id": int(i), **sem_efetivo(g)} for i, g in todos_na_escola.groupby("id_distrito")],
        "areas": sorted(({"nome": a, **sem_efetivo(g)} for a, g in atual.groupby(atual.cargo.map(AREAS))), key=lambda a: -a["valor"]),
    }
    s = s[s.vinculo == "EFETIVO"]

    def parcela(df: pd.DataFrame) -> dict:
        n, v = int(df.cargos.sum()), int(df.cargos[df.faixa_idade == "60 ou mais"].sum())
        return {"total": n, "com60": v, "valor": pct(v, n) if n else 0.0}

    hoje = s[s.data_ref == s.data_ref.max()]
    area = hoje.cargo.map(AREAS)
    na_escola = todos_na_escola[todos_na_escola.vinculo == "EFETIVO"]
    distritos = [{"id": int(i), **parcela(g)} for i, g in na_escola.groupby("id_distrito")]
    escolas = []
    for (tipo, nome, distrito, _), g in todos_na_escola.groupby(["tipo", "nome", "id_distrito", "id_escola"]):
        p = parcela(g[g.vinculo == "EFETIVO"])
        escolas.append([nome_escola(tipo, nome), int(distrito), p["total"], p["com60"] if p["com60"] > MAX_OCULTO else None,
                        sem_efetivo(g)["parte"]])
    return {
        **parcela(hoje),
        "vinculo": vinculo,
        "anos": [{"ano": int(d[:4]), **parcela(g)} for d, g in s.groupby("data_ref")],
        "regioes": [{"nome": d, **parcela(g)} for d, g in hoje.groupby("dre")],
        "distritos": distritos,
        "areas": sorted(({"nome": a, **parcela(g)} for a, g in hoje.groupby(area)), key=lambda a: -a["valor"]),
        "idades": [{"nome": f, "total": int(n)} for f, n in hoje.groupby("faixa_idade").cargos.sum()
                   .reindex(["até 29", "30 a 39", "40 a 49", "50 a 59", "60 ou mais"]).items()],
    }, escolas


# tipo de unidade no cadastro -> linha correspondente no relatório de refeições.
# Nos CEMEIs, as crianças de creche contam em "Creches municipais" e as de pré-escola em "Pré-escola (EMEI)".
TIPOS_REFEICAO = {
    "Creches parceiras": ["CR.P.CONV", "CEI INDIR"],
    "Creches municipais": ["CEI DIRET", "CEU CEI", "CCI/CIPS", "CEMEI", "CEU CEMEI"],
    "Pré-escola (EMEI)": ["EMEI", "CEU EMEI", "EMEI P FOM", "CEMEI", "CEU CEMEI"],
    "Fundamental e outras": ["EMEF", "CEU EMEF", "EMEFM", "EMEF P FOM", "CIEJA", "EMEBS", "CMCT"],
}
ORIGEM_MERENDA = {
    "Sem detalhamento": "prefeitura", "Ações Governamentais": "prefeitura",
    "PMSP-SME-FNDE/SALÁRIO EDUCAÇÃO": "salario", "PMSP-SME/FNDE-PNAE": "pnae",
    "PMSP-SME/Convênio SEDUC PNAE": "estado",
}


def alunos_por_tipo(t: dict[str, pd.DataFrame]) -> dict[str, int]:
    """Matrículas de dez/25 nas unidades de cada linha do relatório, sem atividades complementares."""
    m = t["fato_turma"].merge(t["dim_escola"][["id_escola", "tipo"]], on="id_escola", validate="m:1")
    m = m[(m.data_ref.str[:7] == "2025-12") & (m.id_etapa != "COMPL")]
    cemei, creche = m.tipo.isin(["CEMEI", "CEU CEMEI"]), m.id_etapa == "CRECHE"
    nenhuma = pd.Series(False, index=m.index)
    fora = {"Creches municipais": cemei & ~creche, "Pré-escola (EMEI)": cemei & creche}
    return {n: int(m[m.tipo.isin(tipos) & ~fora.get(n, nenhuma)].matriculas.sum()) for n, tipos in TIPOS_REFEICAO.items()}


def alimentacao(t: dict[str, pd.DataFrame]) -> dict:
    r = t["fato_refeicao"]
    cheios = r[r.mes.between(2, 11)]  # dezembro tem apuração parcial na rede parceira
    mes = cheios.groupby("mes").agg(refeicoes=("refeicoes", "sum"), dias=("dias_uteis", "first"))
    por_mes = cheios.pivot_table(index="mes", columns="tipo_unidade", values="refeicoes", aggfunc="sum").div(mes.dias, axis=0)
    p = t["fato_preco_refeicao"].groupby(["tipo_refeicao", "dre", "ano"]).preco.mean().unstack()  # Campo Limpo tem dois lotes
    ultimo, anterior = p.columns.max(), p.columns.min()
    o = t["fato_orcamento"].merge(t["dim_classificacao"], on="id_classificacao", validate="m:1")
    codigo = o.projeto_atividade.str[:4]
    gasto = lambda cods: o[codigo.isin(cods)].groupby("ano").vl_liquidado.sum() / 1e6
    merenda, leite = gasto(["6553", "2801"]), gasto(["2873"])
    m = o[codigo.isin(["6553", "2801"]) & (o.vinculo_recurso != "Não informado")]
    m = m.assign(origem=m.vinculo_recurso.map(ORIGEM_MERENDA))
    assert m.origem.notna().all(), "origem do dinheiro da merenda não mapeada"
    soma = m.groupby(["ano", "origem"])[["vl_liquidado", "vl_orcado_atualizado", "vl_congelado", "vl_empenhado"]].sum()
    entregue = (soma.vl_liquidado / 1e6).unstack(fill_value=0)
    assert entregue.estado.max() == 0, "convênio estadual passou a ter entrega: mostrar na tela"
    pnae = soma.xs("pnae", level="origem")
    alunos = alunos_por_tipo(t)
    return {
        "origem": [{"ano": int(a), **{k: round(float(x[k]), 1) for k in ("prefeitura", "salario", "pnae")}}
                   for a, x in entregue.iterrows()],
        "pnae": [{"ano": int(a), "orcado": round(x.vl_orcado_atualizado / 1e6, 1), "liquidado": round(x.vl_liquidado / 1e6, 1),
                  "congelado": round(x.vl_congelado / 1e6, 1), "empenhado": round(x.vl_empenhado / 1e6, 1),
                  "valor": pct(x.vl_liquidado, x.vl_orcado_atualizado)} for a, x in pnae.iterrows()],
        "creches": [{"nome": n, "meses": [{"mes": int(k), "valor": round(float(v / alunos[n]), 2)} for k, v in por_mes[n].items()]}
                    for n in ("Creches municipais", "Creches parceiras")],
        "precos": [{"nome": n, "media": round(float(p.loc[n, ultimo].mean()), 2),
                    "regioes": [{"nome": d, "preco": round(float(x[ultimo]), 2), "antes": round(float(x[anterior]), 2)}
                                for d, x in p.loc[n].iterrows()]}
                   for n in ("Refeição no fundamental", "Lanche no fundamental", "Refeição na pré-escola",
                             "Lanche na pré-escola", "Dia inteiro na creche")],
        "gastos": [{"ano": int(a), "merenda": round(float(merenda[a]), 1), "leite": round(float(leite[a]), 1)}
                   for a in merenda.index],
    }


def gravar(nome: str, conteudo: dict | list, **kw) -> None:
    arquivo = SAIDA / nome
    arquivo.write_text(json.dumps(conteudo, ensure_ascii=False, allow_nan=False, **kw) + "\n", encoding="utf-8")
    print(f"{arquivo.resolve().relative_to(RAIZ)}: {arquivo.stat().st_size / 1024:.1f} KB")


def main() -> None:
    t = {p.stem: pd.read_csv(p) for p in MODELO.glob("*.csv")}
    classe = t["dim_classificacao"].merge(t["dim_macroetapa"], on="id_macroetapa", validate="m:1")
    vagas, escolas = matriculas_e_vagas(t)
    infra, sem_espaco = infraestrutura(t)
    profs, professores = servidores(t)
    gravar("painel.json", {"visao": visao_executiva(t), "vagas": vagas, "infra": infra, "orcamento": orcamento({**t, "dim_classificacao": classe}),
                           "servidores": profs, "alimentacao": alimentacao(t)}, separators=(",", ":"))
    gravar("escolas.json", escolas, separators=(",", ":"))
    gravar("espacos.json", sem_espaco, separators=(",", ":"))
    gravar("professores.json", professores, separators=(",", ":"))
    # tamanho das tabelas e testes, para o PDF de regras de negócio
    gravar("../../docs/modelo.json", {"tabelas": {n: len(df) for n, df in sorted(t.items())},
                                      "testes": json.loads((MODELO / "_validacao.json").read_text("utf-8"))}, indent=1)


if __name__ == "__main__":
    main()
