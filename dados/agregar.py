"""Agrega o modelo dimensional no JSON consumido pelo painel React.

Saída: src/dados/painel.json (indicadores) e src/dados/escolas.json (vagas por escola)
Uso:   python -I dados/agregar.py   (depois de modelo.py)

Os critérios dos indicadores estão no README.md do projeto.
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
    antes, depois, atual = sorted(turma.data_ref.unique())  # dez/24, dez/25, jun/26
    hoje = turma[turma.data_ref == atual]
    soma = turma.groupby("data_ref").matriculas.sum()

    etapas, escolas = [], {}
    for id_etapa, nome in ETAPAS.items():
        x, h = turma[turma.id_etapa == id_etapa], hoje[hoje.id_etapa == id_etapa]
        a, d = (x[x.data_ref == q].groupby("id_escola").matriculas.sum() for q in (antes, depois))
        etapas.append({
            "id": id_etapa, "nome": nome, **resumo(h), "variacao": int(d.sum() - a.sum()),
            "variacaoPct": round((d.sum() / a.sum() - 1) * 100, 1),
            "emEscolasNovas": int(d[~d.index.isin(a.index)].sum()),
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
        "total": {**resumo(hoje), "variacaoPct": round((soma[depois] / soma[antes] - 1) * 100, 1)},
        "etapas": etapas,
        "distritos": {str(r.id_distrito): {"nome": nome_proprio(r.distrito), "dre": dre[r.id_distrito]}
                      for r in t["dim_distrito"].itertuples()},
        "fila": {"total": int(fila.fila_total.sum()), "unidadeEspecifica": int(fila.fila_unidade_especifica.sum()),
                 "distritos": {str(r.id_distrito): int(r.fila_total) for r in fila.itertuples()}},
    }, escolas


def gravar(nome: str, conteudo: dict, **kw) -> None:
    arquivo = SAIDA / nome
    arquivo.write_text(json.dumps(conteudo, ensure_ascii=False, allow_nan=False, **kw) + "\n", encoding="utf-8")
    print(f"{arquivo.relative_to(RAIZ)}: {arquivo.stat().st_size / 1024:.1f} KB")


def main() -> None:
    t = {p.stem: pd.read_csv(p) for p in MODELO.glob("*.csv")}
    vagas, escolas = matriculas_e_vagas(t)
    gravar("painel.json", {"visao": visao_executiva(t), "vagas": vagas}, separators=(",", ":"))
    gravar("escolas.json", escolas, separators=(",", ":"))


if __name__ == "__main__":
    main()
