"""Agrega o modelo dimensional no JSON consumido pelo painel React.

Saída: src/dados/painel.json
Uso:   python -I dados/agregar.py   (depois de modelo.py)

Os critérios dos indicadores estão no README.md do projeto.
"""
from __future__ import annotations

import json
from pathlib import Path

import pandas as pd

RAIZ = Path(__file__).resolve().parent.parent
MODELO = RAIZ / "dados" / "saida"
SAIDA = RAIZ / "src" / "dados" / "painel.json"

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


def main() -> None:
    t = {p.stem: pd.read_csv(p) for p in MODELO.glob("*.csv")}
    saida = {"visao": visao_executiva(t)}
    SAIDA.parent.mkdir(parents=True, exist_ok=True)
    SAIDA.write_text(json.dumps(saida, ensure_ascii=False, indent=1, allow_nan=False) + "\n", encoding="utf-8")
    print(f"{SAIDA.relative_to(RAIZ)}: {SAIDA.stat().st_size / 1024:.1f} KB")


if __name__ == "__main__":
    main()
