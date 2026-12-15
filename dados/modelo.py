"""Gera o modelo dimensional a partir dos arquivos baixados em dados/bruto/.

Saída: dados/saida/*.csv (UTF-8, separador vírgula) + _validacao.json
Uso:   python -I dados/modelo.py   (depois de coletar.py)

Tabelas e regras de uso: dados/README.md. O script aborta se algum teste de integridade ou de conciliação falhar.
"""
from __future__ import annotations

import json
import re
import unicodedata
from pathlib import Path

import pandas as pd

PASTA = Path(__file__).resolve().parent
BRUTO = PASTA / "bruto"
SAIDA = PASTA / "saida"

TURMAS = [
    "perfil_das_turmas_122024.csv",
    "perfil_das_turmas_062025.csv",
    "perfil_das_turmas_122025.csv",
    "perfil-das-turmas_062026.csv",
]
DEMANDA = {
    "2024-12-31": "publicacao-demanda-e-matriculas-dez-2024.csv",
    "2025-12-31": "publicacao-demanda-e-matriculas-dez-2025-.csv",
    "2026-10-31": "publicacao-demanda-e-matricula-out-2026.csv",
}
CADASTRO = "escolas122025.csv"
AMBIENTES = "ambientes_set26.csv"
ORCAMENTO = "basedadosexecucaoconsolidados_2026.csv"
ORCAMENTO_CONFERENCIA = {
    2024: "basedadosexecucao_1224-1.csv",
    2025: "basedadosexecucao_1225.csv",
    2026: "basedadosexecucao_2026.csv",
}
SERVIDORES = {
    "2023-12-31": "perfilservidor23.csv",
    "2024-12-31": "perfilservidor24.csv",
    "2025-12-31": "perfilservidor2025.csv",
}
REFEICOES = "refeicoes-servidas-jan-a-dez-2025.csv"
# início do rótulo na fonte -> tipo de unidade, gestão
UNIDADES_REFEICAO = {
    "CEI PARCEIRO": ("Creches parceiras", "Parceira"),
    "EDUCAÇÃO ESPECIAL": ("Educação especial", "Parceira"),
    "CECI": ("Educação indígena (CECI)", "Parceira"),
    "CEI MUNICIPAL": ("Creches municipais", "Direta"),
    "EMEI": ("Pré-escola (EMEI)", "Direta"),
    "EMEF": ("Fundamental e outras", "Direta"),
}
# tipo de unidade no cadastro -> grupo do relatório de refeições (chave de fato_turma em dim_tipo_unidade).
# Nos CEMEIs, a creche conta em "Creches municipais" e as demais etapas em "Pré-escola (EMEI)".
TIPOS_REFEICAO = {
    "Creches parceiras": ["CR.P.CONV", "CEI INDIR"],
    "Creches municipais": ["CEI DIRET", "CEU CEI", "CCI/CIPS", "CEMEI", "CEU CEMEI"],
    "Pré-escola (EMEI)": ["EMEI", "CEU EMEI", "EMEI P FOM", "CEMEI", "CEU CEMEI"],
    "Fundamental e outras": ["EMEF", "CEU EMEF", "EMEFM", "EMEF P FOM", "CIEJA", "EMEBS", "CMCT"],
}
MESES = ["JAN", "FEV", "MAR", "ABR", "MAI", "JUN", "JUL", "AGO", "SET", "OUT", "NOV", "DEZ"]
PRECOS = {2024: "valorunitariorefeicoes24.csv", 2025: "valores-unitarios-2025.csv"}
# início do rótulo na fonte -> nome no painel
TIPOS_PRECO = {
    "Refeição PORCIONAMENTO EMEF/": "Refeição no fundamental",
    "Lanche (5 horas) PORCIONAMENTO EMEF/": "Lanche no fundamental",
    "Refeição PORCIONAMENTO EMEI": "Refeição na pré-escola",
    "Lanche EMEI (6 horas) PORCIONAMENTO EMEI": "Lanche na pré-escola",
    "Integral 01 ano a 03 anos": "Dia inteiro na creche",
}
ORGAO_SME = "16"
ANO_INICIAL_ORCAMENTO = 2018

# id, etapa, macroetapa (elo com o orçamento), regular (conta aluno uma única vez), ordem
ETAPAS = [
    ("CRECHE", "Creche", "Educação Infantil", True, 1),
    ("PRE", "Pré-escola", "Educação Infantil", True, 2),
    ("FUND1", "Fundamental I", "Ensino Fundamental", True, 3),
    ("FUND2", "Fundamental II", "Ensino Fundamental", True, 4),
    ("MEDIO", "Ensino Médio", "Ensino Médio", True, 5),
    ("EJA", "EJA", "Educação de Jovens e Adultos", True, 6),
    ("ESPEC", "Educação Especial (EMEBS)", "Educação Especial", True, 7),
    ("CONVEE", "Educação Especial conveniada", "Educação Especial", False, 8),
    ("EDPROF", "Educação Profissional", "Ensino Profissional", False, 9),
    ("MOVA", "MOVA (alfabetização)", "Educação de Jovens e Adultos", False, 10),
    ("COMPL", "Atividades complementares", "Não se aplica", False, 11),
]
COMPLEMENTARES = {
    "ATCOMP", "CELP", "CMCT", "PAEE C", "PAEE COLAB", "PAP", "PAP CO", "PAP COLAB", "REC", "SRM",
}
DRE = {
    "BT": "Butantã", "CL": "Campo Limpo", "CS": "Capela do Socorro",
    "FB": "Freguesia/Brasilândia", "G": "Guaianases", "IP": "Ipiranga", "IQ": "Itaquera",
    "JT": "Jaçanã/Tremembé", "MP": "São Miguel", "PE": "Penha", "PJ": "Pirituba",
    "SA": "Santo Amaro", "SM": "São Mateus",
}
# espaço analisado -> descrições aceitas no cadastro de ambientes
ESPACOS = {
    "Sanitário acessível": ["SANITARIO PARA DEFICIENTES"],
    "Parque infantil": ["PARQUE INFANTIL", "PLAY GROUND"],
    "Refeitório": ["REFEITORIO"],
    "Brinquedoteca": ["BRINQUEDOTECA"],
    "Quadra": ["QUADRA COBERTA", "QUADRA DESCOBERTA", "GINASIO DE ESPORTES"],
    "Sala de leitura": ["SALA DE LEITURA", "BIBLIOTECA"],
    "Lab. de informática": ["LABORATORIO DE INFORMATICA"],
    "Lab. de ciências": ["LABORATORIO DE CIENCIAS"],
}
REDE = {"DIR": "Direta", "CON": "Parceira", "PAR": "Particular"}
VALORES = {
    "Vl_Orcado_Ano": "vl_orcado_inicial",
    "Vl_Orcado_Atualizado": "vl_orcado_atualizado",
    "Vl_CongeladoLiquido": "vl_congelado",
    "Vl_EmpenhadoLiquido": "vl_empenhado",
    "Vl_Liquidado": "vl_liquidado",
    "Vl_Pago": "vl_pago",
}

testes: list[dict] = []


def testar(nome: str, ok: bool, detalhe: object = "") -> None:
    testes.append({"teste": nome, "ok": bool(ok), "detalhe": str(detalhe)})
    print(f"[{'OK' if ok else 'FALHA'}] {nome} {detalhe}")


def ler(caminho: Path, **kw) -> pd.DataFrame:
    for enc in ("utf-8-sig", "cp1252", "latin-1"):
        try:
            return pd.read_csv(caminho, sep=";", encoding=enc, dtype=str, **kw)
        except UnicodeDecodeError:
            continue
    raise ValueError(f"encoding não reconhecido: {caminho}")


def chave(texto: object) -> str:
    """Maiúsculas, sem acento e sem espaços sobrando."""
    s = unicodedata.normalize("NFKD", str(texto)).encode("ascii", "ignore").decode()
    return re.sub(r"\s+", " ", s).strip().upper()


def numero_br(s: pd.Series) -> pd.Series:
    """'1.234,56' -> 1234.56. Falha se houver texto não numérico."""
    return pd.to_numeric(s.str.strip().str.replace(".", "", regex=False).str.replace(",", ".", regex=False))


def classificar_etapa(etapa: str, serie: str) -> str:
    etapa = etapa.strip()
    if etapa == "FUND":
        ano = re.search(r"(\d)\.ANO", serie)
        if not ano:
            raise ValueError(f"série do fundamental não reconhecida: {serie}")
        return "FUND1" if int(ano.group(1)) <= 5 else "FUND2"
    if etapa in COMPLEMENTARES:
        return "COMPL"
    if etapa in {e[0] for e in ETAPAS}:
        return etapa
    raise ValueError(f"etapa não mapeada: {etapa}")


def carregar_turmas() -> pd.DataFrame:
    partes = []
    for nome in TURMAS:
        t = ler(BRUTO / "escolas_matriculas" / nome)
        t.columns = [c.strip() for c in t.columns]
        partes.append(pd.DataFrame({
            "data_ref": pd.to_datetime(t["Data-base"], format="%d/%m/%Y").dt.strftime("%Y-%m-%d"),
            "id_turma": pd.to_numeric(t["CD_TURMA"]),
            "id_escola": pd.to_numeric(t["CD_UNIDADE_EDUCACAO"]),
            "id_etapa": [classificar_etapa(e, s) for e, s in zip(t["Etapa"], t["DESCSERV"])],
            "serie": t["DESCSERV"].str.strip(),
            "turno": t["DESCTURNO"].str.strip(),
            "vagas": pd.to_numeric(t["VAGAS_OFERECIDAS"]),
            "matriculas": pd.to_numeric(t["MATRICULADOS"]),
            "_distrito": t["DISTRITO"].map(chave),
            "_dre": t["DRE"].map(chave),
            "_rede": t["REDE"].str.strip(),
            "_tipo": t["TIPO_ESCOLA"].str.strip(),
            "_nome": t["NOME_ESCOLA"].str.strip(),
            "_inep": t["CD_INEP_ESCOLA"].str.strip(),
        }))
    return pd.concat(partes, ignore_index=True)


def carregar_demanda() -> pd.DataFrame:
    matriculas = {1: "CRECHE", 2: "PRE", 3: "FUND1", 4: "FUND2"}
    partes = []
    for data, nome in DEMANDA.items():
        d = ler(BRUTO / "escolas_matriculas" / nome, header=None, skiprows=2)
        d = d[d[1].notna()].copy()
        d["distrito"] = d[0].map(chave)
        nums = list(range(1, 23))
        d[nums] = d[nums].apply(numero_br).fillna(0).astype(int)
        total, d = d[d.distrito == "TOTAL"], d[d.distrito != "TOTAL"]
        testar(f"demanda {data}: soma dos distritos = linha TOTAL",
               len(total) == 1 and (d[nums].sum() == total[nums].iloc[0]).all())
        for col, etapa in matriculas.items():
            x = pd.DataFrame({"data_ref": data, "distrito": d.distrito, "id_etapa": etapa,
                              "matriculas": d[col]})
            # colunas 11-14 creche; 15-18 pré; 19 e 20 fundamental (sem detalhamento)
            base = {"CRECHE": 11, "PRE": 15}.get(etapa)
            x["fila_ate_30_dias"] = d[base] if base else pd.NA
            x["fila_mais_30_dias"] = d[base + 1] if base else pd.NA
            x["fila_unidade_especifica"] = d[base + 2] if base else pd.NA
            x["fila_total"] = d[base + 3] if base else d[{"FUND1": 19, "FUND2": 20}[etapa]]
            partes.append(x)
    return pd.concat(partes, ignore_index=True)


def montar_escola(turmas: pd.DataFrame) -> pd.DataFrame:
    """Uma linha por escola com turma em algum retrato; atributos do retrato mais recente."""
    e = turmas.sort_values("data_ref").drop_duplicates("id_escola", keep="last")
    e = e[["id_escola", "_nome", "_tipo", "_rede", "_dre", "_distrito", "_inep"]]
    e.columns = ["id_escola", "nome", "tipo", "rede", "dre", "distrito", "cod_inep"]
    por_nome = {chave(v): v for v in DRE.values()}
    siglas = {**DRE, "FO": DRE["FB"]}  # jun/25 usa FO para Freguesia/Brasilândia
    e["dre"] = e.dre.map(lambda d: siglas.get(d) or por_nome.get(d))
    e["rede"] = e.rede.map(REDE)
    c = ler(BRUTO / "escolas_matriculas" / CADASTRO)
    c = pd.DataFrame({
        "id_escola": pd.to_numeric(c["CODESC"]),
        "subprefeitura": c["SUBPREF"].str.strip(),
        "latitude": pd.to_numeric(c["LATITUDE"], errors="coerce") / 1e6,
        "longitude": pd.to_numeric(c["LONGITUDE"], errors="coerce") / 1e6,
    })
    fora = ~(c.latitude.between(-24.1, -23.3) & c.longitude.between(-46.9, -46.3))
    c.loc[fora, ["latitude", "longitude"]] = float("nan")
    e = e.merge(c, on="id_escola", how="left", validate="1:1", indicator=True)
    e["no_cadastro"] = e.pop("_merge") == "both"
    return e.sort_values("id_escola")


def carregar_orcamento() -> pd.DataFrame:
    o = ler(BRUTO / "orcamento" / ORCAMENTO)
    o = o[(o.Cd_Orgao.str.strip() == ORGAO_SME)
          & (pd.to_numeric(o.Cd_AnoExecucao) >= ANO_INICIAL_ORCAMENTO)].copy()
    o["ano"] = pd.to_numeric(o.Cd_AnoExecucao)
    for origem, destino in VALORES.items():
        o[destino] = numero_br(o[origem])
    for ano, nome in ORCAMENTO_CONFERENCIA.items():
        c = ler(BRUTO / "orcamento" / nome)
        c = c[c.Cd_Orgao.str.strip() == ORGAO_SME]
        dif = max(abs(numero_br(c[k]).sum() - o.loc[o.ano == ano, v].sum()) for k, v in VALORES.items())
        testar(f"orçamento {ano}: consolidado = arquivo anual", dif < 0.01, f"dif. máx. R$ {dif:.2f}")
    return o


def carregar_ambientes(escolas: pd.Series) -> pd.DataFrame:
    """Uma linha por escola e tipo de ambiente; `espaco` só nos tipos analisados no painel."""
    a = ler(BRUTO / "escolas_matriculas" / AMBIENTES)
    a = pd.DataFrame({"id_escola": pd.to_numeric(a["CODLOC"]), "ambiente": a["DESCAMB"].str.strip()})
    a = a[a.id_escola.isin(escolas)].drop_duplicates().sort_values(["id_escola", "ambiente"])
    a["espaco"] = a.ambiente.map({d: e for e, ds in ESPACOS.items() for d in ds})
    return a


def carregar_servidores(escolas: pd.Series) -> pd.DataFrame:
    """Cargos de servidores por data, DRE, escola, cargo, vínculo e faixa de idade. Sem dados individuais.

    Cada linha da fonte é um cargo: quem tem dois cargos aparece duas vezes. Lotações fora
    das 13 DREs (órgãos centrais e outros) ficam com a DRE vazia.
    A escola só é identificável em 2025: nos arquivos anteriores o código da unidade veio
    corrompido (3,38517E+14). Cargos fora de escola (DREs, coordenadorias) ficam sem escola.
    """
    partes = []
    for data, nome in SERVIDORES.items():
        s = ler(BRUTO / "escolas_matriculas" / nome)
        idade = pd.to_numeric(s["IDADE"])
        testar(f"servidores {data}: idades plausíveis", idade.between(16, 90).all(), f"{idade.min()} a {idade.max()}")
        unidade = pd.to_numeric(s["CD_UNIDADE_ATUAL"], errors="coerce") if data >= "2025" else pd.Series(pd.NA, s.index)
        partes.append(pd.DataFrame({
            "data_ref": data, "dre": s["SIGLA_ATUAL"].str.strip().map(DRE),
            "id_escola": unidade.where(unidade.isin(escolas.astype(int))).astype("Int64"), "cargo": s["DC_CARGO_BASE"].str.strip(),
            "vinculo": s["DC_SIT_FUNC"].str.strip(),
            "faixa_idade": pd.cut(idade, [0, 30, 40, 50, 60, 200], right=False,
                                  labels=["até 29", "30 a 39", "40 a 49", "50 a 59", "60 ou mais"]).astype(str),
        }))
    s = pd.concat(partes)
    chaves = list(s.columns)
    f = s.groupby(chaves, dropna=False).size().rename("cargos").reset_index()
    testar("fato_servidor conserva o total", f.cargos.sum() == len(s), len(s))
    prof = f[(f.data_ref >= "2025") & (f.vinculo == "EFETIVO") & f.cargo.fillna("").str.startswith("PROF.")]
    parte = prof.cargos[prof.id_escola.notna()].sum() / prof.cargos.sum()
    testar("servidores 2025: 95% ou mais dos professores efetivos com escola", parte >= 0.95, f"{parte:.1%}")
    return f


def carregar_refeicoes() -> pd.DataFrame:
    """Refeições de 2025 por mês e tipo de unidade. Anos anteriores usam outra forma de contagem."""
    r = ler(BRUTO / "alimentacao" / REFEICOES, header=None, skiprows=2)
    r.columns = ["unidade", "medida", *MESES, "total", "media"]
    r["unidade"] = r.unidade.ffill().fillna("")
    r["medida"] = r.medida.fillna("")
    inteiro = lambda v: int(re.match(r"[\d.]+", v).group().replace(".", "")) if isinstance(v, str) else 0
    dias = r[r.medida.str.startswith("Nº DIAS")].iloc[0]

    def dias_do_mes(celula: str, gestao: str) -> int:
        """Dias úteis do mês. A célula pode trazer uma observação, como em dez/25:
        "15 Obs: Parceiras - apontou referente 10 dias"; aí a rede parceira usa os dias da observação."""
        obs = re.search(r"Parceiras\D*(\d+) dias", str(celula))
        return int(obs[1]) if obs and gestao == "Parceira" else inteiro(celula)
    linhas, confere = [], True
    for prefixo, (tipo, gestao) in UNIDADES_REFEICAO.items():
        x = r[r.unidade.str.startswith(prefixo) & r.medida.str.contains("REFEIÇÕES SERVIDAS")]
        x = (x[x.medida.str.contains("TOTAL")] if len(x) > 1 else x).iloc[0]
        valores = [inteiro(x[m]) for m in MESES]
        confere &= sum(valores) == inteiro(x.total)
        linhas += [{"mes": i, "tipo_unidade": tipo, "gestao": gestao, "dias_uteis": dias_do_mes(dias[m], gestao), "refeicoes": v}
                   for i, (m, v) in enumerate(zip(MESES, valores), 1) if v]
    f = pd.DataFrame(linhas)
    geral = r[r.medida.str.startswith("TOTAL REFEIÇÕES SERVIDAS/MÊS")].iloc[0]
    testar("refeições 2025: meses = total anual de cada tipo", confere)
    dez = f[f.mes == 12].groupby("gestao").dias_uteis.unique()
    testar("refeições dez/25: 15 dias na rede direta e 10 na parceira", list(dez["Direta"]) == [15] and list(dez["Parceira"]) == [10])
    testar("refeições 2025: tipos = total geral publicado", f.refeicoes.sum() == inteiro(geral.total), f.refeicoes.sum())
    f.insert(0, "ano", 2025)
    return f


def carregar_precos() -> pd.DataFrame:
    """Valor pago por refeição às empresas, por lote (região). Só escolas diretas; as parceiras compram por conta própria."""
    siglas = {**DRE, "FO": DRE["FB"], "AS": DRE["SA"]}  # siglas próprias desta base
    linhas = []
    for ano, nome in PRECOS.items():
        p = ler(BRUTO / "alimentacao" / nome, header=None, skiprows=1)
        lotes = {c: re.match(r"Lote (\d+A?)\b.*?([A-Z.]+)\s*(?:I+)?\s*$", str(p.iloc[0][c])) for c in p.columns[1:]}
        for inicio, tipo in TIPOS_PRECO.items():
            x = p[p[0].fillna("").str.startswith(inicio)]
            if len(x) != 1:
                raise ValueError(f"preço {ano}: '{inicio}' tem {len(x)} linhas")
            for c, m in lotes.items():
                if m:
                    valor = x.iloc[0][c].replace("R$", "").strip().replace(",", ".")
                    linhas.append({"ano": ano, "lote": m[1], "dre": siglas[m[2].replace(".", "")],
                                   "tipo_refeicao": tipo, "preco": float(valor)})
    f = pd.DataFrame(linhas)
    testar("preços: 14 lotes nas 13 DREs, nos dois anos",
           (f.groupby(["ano", "tipo_refeicao"]).lote.nunique() == 14).all() and (f.groupby("ano").dre.nunique() == 13).all(), len(f))
    testar("preços: valores plausíveis", f.preco.between(1, 30).all(), f"R$ {f.preco.min()} a {f.preco.max()}")
    return f


def main() -> None:
    SAIDA.mkdir(parents=True, exist_ok=True)
    turmas, demanda = carregar_turmas(), carregar_demanda()

    dim_etapa = pd.DataFrame(ETAPAS, columns=["id_etapa", "etapa", "macroetapa", "regular", "ordem"])
    # nível em que o orçamento é publicado: dimensão comum a etapa e classificação
    dim_macro = pd.DataFrame({"macroetapa": dim_etapa.macroetapa.unique()})
    dim_macro.insert(0, "id_macroetapa", dim_macro.index + 1)
    id_macro = dim_macro.set_index("macroetapa").id_macroetapa
    dim_etapa.insert(2, "id_macroetapa", dim_etapa.pop("macroetapa").map(id_macro))
    dim_escola = montar_escola(turmas)
    distritos = sorted(set(demanda.distrito))
    dim_distrito = pd.DataFrame({"id_distrito": range(1, len(distritos) + 1), "distrito": distritos})
    centro = dim_escola.groupby("distrito")[["latitude", "longitude"]].mean().round(6)
    dim_distrito = dim_distrito.merge(centro, left_on="distrito", right_index=True, how="left")
    id_distrito = dim_distrito.set_index("distrito").id_distrito
    dim_escola["id_distrito"] = dim_escola.pop("distrito").map(id_distrito)

    fato_turma = turmas[[c for c in turmas if not c.startswith("_")]]
    demanda["id_distrito"] = demanda.pop("distrito").map(id_distrito)
    fato_demanda = demanda[["data_ref", "id_distrito", "id_etapa", "matriculas", "fila_ate_30_dias",
                            "fila_mais_30_dias", "fila_unidade_especifica", "fila_total"]]

    orc = carregar_orcamento()
    atributos = {"Ds_Grupo": "grupo_despesa", "Ds_Programa": "programa", "Ds_SubFuncao": "subfuncao",
                 "ProjAtiv_Descricao": "projeto_atividade", "Ds_Unidade": "unidade_orcamentaria",
                 "TXT_VINC_PMSP": "vinculo_recurso"}
    orc = orc.rename(columns=atributos)
    nomes = list(atributos.values())
    orc[nomes] = orc[nomes].apply(lambda s: s.str.strip())
    sem_vinculo = orc.vinculo_recurso.isna()
    testar("orçamento: origem do dinheiro informada de 2023 em diante", not sem_vinculo[orc.ano >= 2023].any())
    orc["vinculo_recurso"] = orc.vinculo_recurso.fillna("Não informado")  # coluna vazia até 2022
    dim_class = orc[nomes].drop_duplicates().sort_values(nomes).reset_index(drop=True)
    dim_class.insert(0, "id_classificacao", dim_class.index + 1)
    dim_class["id_macroetapa"] = dim_class.subfuncao.map(id_macro).fillna(id_macro["Não se aplica"]).astype(int)
    medidas = list(VALORES.values())
    fato_orc = (orc.merge(dim_class, on=nomes, validate="m:1")
                .groupby(["ano", "id_classificacao"], as_index=False)[medidas].sum().round(2))

    fato_serv, fato_ref = carregar_servidores(dim_escola.id_escola), carregar_refeicoes()
    datas = sorted(set(fato_turma.data_ref) | set(fato_demanda.data_ref) | set(fato_serv.data_ref))
    dim_tempo = pd.DataFrame({"data_ref": datas})
    dim_tempo["ano"] = dim_tempo.data_ref.str[:4].astype(int)
    dim_tempo["mes"] = dim_tempo.data_ref.str[5:7].astype(int)
    dim_tempo["fechamento_ano"] = dim_tempo.mes == 12

    fato_amb = carregar_ambientes(dim_escola.id_escola)
    fato_preco = carregar_precos()

    # região (DRE): dimensão comum a escola, servidores e preços
    dim_regiao = pd.DataFrame({"regiao": sorted(DRE.values())})
    dim_regiao.insert(0, "id_regiao", dim_regiao.index + 1)
    id_regiao = dim_regiao.set_index("regiao").id_regiao
    sem_regiao = (set(dim_escola.dre) | set(fato_preco.dre) | set(fato_serv.dre.dropna())) - set(id_regiao.index)
    testar("dim_regiao: toda região das bases existe na dimensão", not sem_regiao, ", ".join(sorted(map(str, sem_regiao))))
    dim_escola.insert(dim_escola.columns.get_loc("dre"), "id_regiao", dim_escola.pop("dre").map(id_regiao))
    fato_preco.insert(fato_preco.columns.get_loc("dre"), "id_regiao", fato_preco.pop("dre").map(id_regiao))
    fato_serv.insert(fato_serv.columns.get_loc("dre"), "id_regiao", fato_serv.pop("dre").map(id_regiao).astype("Int64"))

    # tipo de unidade do relatório de refeições: dimensão comum a refeições e turmas
    dim_tipo = fato_ref[["tipo_unidade", "gestao"]].drop_duplicates().reset_index(drop=True)
    dim_tipo.insert(0, "id_tipo_unidade", dim_tipo.index + 1)
    id_tipo = dim_tipo.set_index("tipo_unidade").id_tipo_unidade
    fato_ref.insert(fato_ref.columns.get_loc("tipo_unidade"), "id_tipo_unidade", fato_ref.pop("tipo_unidade").map(id_tipo))
    fato_ref = fato_ref.drop(columns="gestao")
    tipo_escola = fato_turma.id_escola.map(dim_escola.set_index("id_escola").tipo)
    grupo = pd.Series(pd.NA, index=fato_turma.index, dtype="object")
    cemei, creche = tipo_escola.isin(["CEMEI", "CEU CEMEI"]), fato_turma.id_etapa == "CRECHE"
    for nome, tipos in TIPOS_REFEICAO.items():
        parte = {"Creches municipais": cemei & ~creche, "Pré-escola (EMEI)": cemei & creche}.get(nome, pd.Series(False, index=fato_turma.index))
        grupo[tipo_escola.isin(tipos) & ~parte] = nome
    fato_turma = fato_turma.assign(id_tipo_unidade=grupo.map(id_tipo).astype("Int64"))
    testar("dim_tipo_unidade: todo grupo das turmas existe no relatório", set(grupo.dropna()) <= set(id_tipo.index))

    # integridade
    testar("fato_turma: turma única por data", not fato_turma.duplicated(["data_ref", "id_turma"]).any(), len(fato_turma))
    testar("fato_demanda: chave única", not fato_demanda.duplicated(["data_ref", "id_distrito", "id_etapa"]).any(), len(fato_demanda))
    testar("96 distritos, todos com coordenada", len(dim_distrito) == 96 and dim_distrito.notna().all().all())
    testar("dim_escola sem rede/DRE/distrito nulos", dim_escola[["rede", "id_regiao", "id_distrito"]].notna().all().all(), len(dim_escola))
    testar("fato_turma: medidas sem nulos ou negativos", fato_turma[["vagas", "matriculas"]].ge(0).all().all())
    testar("fato_orcamento conserva o total", (fato_orc[medidas].sum() - orc[medidas].sum()).abs().max() < 1, len(fato_orc))
    testar("dim_macroetapa: nome único", dim_macro.macroetapa.is_unique, len(dim_macro))
    testar("macroetapa: toda etapa e classificação tem chave válida",
           dim_etapa.id_macroetapa.isin(dim_macro.id_macroetapa).all() and dim_class.id_macroetapa.isin(dim_macro.id_macroetapa).all())
    sem_par = set(dim_macro.macroetapa) - set(dim_class.subfuncao) - {"Não se aplica"}
    testar("macroetapa: todos os nomes existem no orçamento", not sem_par, ", ".join(sorted(sem_par)))
    testar("fato_ambiente: chave única", not fato_amb.duplicated(["id_escola", "ambiente"]).any(), len(fato_amb))
    testar("fato_ambiente: todos os espaços analisados existem na base", set(fato_amb.espaco.dropna()) == set(ESPACOS))
    # conciliação entre fontes independentes
    a = fato_turma.groupby(["data_ref", "id_etapa"]).matriculas.sum()
    b = fato_demanda.groupby(["data_ref", "id_etapa"]).matriculas.sum()
    for dt_turma, dt_dem in (("2024-12-31", "2024-12-31"), ("2025-12-18", "2025-12-31")):
        for et in ("CRECHE", "PRE", "FUND1", "FUND2"):
            x, y = int(a[dt_turma, et]), int(b[dt_dem, et])
            testar(f"matrículas {et} {dt_dem[:7]}: turmas e demanda (tol. 0,5%)", abs(x - y) / y <= 0.005, f"{x} e {y}")

    tabelas = {"dim_tempo": dim_tempo, "dim_etapa": dim_etapa, "dim_macroetapa": dim_macro, "dim_distrito": dim_distrito,
               "dim_escola": dim_escola, "dim_classificacao": dim_class, "fato_turma": fato_turma,
               "fato_demanda": fato_demanda, "fato_orcamento": fato_orc, "fato_ambiente": fato_amb,
               "fato_servidor": fato_serv, "fato_refeicao": fato_ref, "fato_preco_refeicao": fato_preco,
               "dim_regiao": dim_regiao, "dim_tipo_unidade": dim_tipo}
    falhas = [t for t in testes if not t["ok"]]
    (SAIDA / "_validacao.json").write_text(json.dumps(testes, ensure_ascii=False, indent=2), encoding="utf-8")
    if falhas:
        raise SystemExit(f"{len(falhas)} teste(s) falharam; tabelas não foram gravadas.")
    for nome, df in tabelas.items():
        df.to_csv(SAIDA / f"{nome}.csv", index=False, encoding="utf-8")
        print(f"{nome:18} {len(df):>8} linhas")


if __name__ == "__main__":
    main()
