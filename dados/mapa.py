"""Gera os contornos de distritos e regiões (DRE) usados nos mapas do painel.

Saída: src/dados/mapa.json (caminhos SVG simplificados, já na escala do desenho)
Uso:   python -I dados/mapa.py   (depois de modelo.py)
"""
from __future__ import annotations

import io
import json
import unicodedata
import zipfile
from pathlib import Path

import pandas as pd
import shapefile
import shapely
from shapely.geometry import shape

RAIZ = Path(__file__).resolve().parent.parent
MODELO = RAIZ / "dados" / "saida"
CONTORNOS = RAIZ / "dados" / "bruto" / "territorio" / "layerdistrito.zip"
SAIDA = RAIZ / "src" / "dados" / "mapa.json"

ALTURA = 600
MARGEM = 4
TOLERANCIA = 180       # simplificação, em metros
AREA_MINIMA = 3e5      # ilhas menores que isso (m²) não são desenhadas
ABREVIACOES = {"JD": "JARDIM", "CID": "CIDADE"}


def chave(texto: str) -> str:
    return "".join(c for c in unicodedata.normalize("NFD", texto.upper()) if c.isalpha())


def ler_contornos(ids: dict[str, int]) -> pd.Series:
    """Geometria por id_distrito. Liga pelo nome: o código do arquivo não é o usado pela SME."""
    z = zipfile.ZipFile(CONTORNOS)
    parte = lambda ext: io.BytesIO(z.read(f"LAYER_DISTRITO/DEINFO_DISTRITO.{ext}"))
    geo = {}
    for r in shapefile.Reader(shp=parte("shp"), dbf=parte("dbf"), shx=parte("shx"), encoding="latin-1").iterShapeRecords():
        primeira, *resto = r.record["NOME_DIST"].split()
        nome = chave(" ".join([ABREVIACOES.get(primeira, primeira), *resto]))
        geo[ids[nome]] = shape(r.shape.__geo_interface__).buffer(0)
    assert set(geo) == set(ids.values()), "distrito sem contorno"
    return pd.Series(list(shapely.coverage_simplify(list(geo.values()), TOLERANCIA)), index=list(geo))


def main() -> None:
    distrito = pd.read_csv(MODELO / "dim_distrito.csv")
    escola = pd.read_csv(MODELO / "dim_escola.csv")
    turma = pd.read_csv(MODELO / "fato_turma.csv", usecols=["data_ref", "id_escola"])
    atuais = escola[escola.id_escola.isin(turma[turma.data_ref == turma.data_ref.max()].id_escola)]
    dre = atuais.groupby("id_distrito").dre.agg(["first", "nunique"])
    assert (dre["nunique"] == 1).all(), "distrito em mais de uma DRE"

    geo = ler_contornos({chave(d.distrito): int(d.id_distrito) for d in distrito.itertuples()})
    x0, y0, x1, y1 = shapely.total_bounds(geo.tolist())
    escala = (ALTURA - 2 * MARGEM) / (y1 - y0)
    ponto = lambda x, y: (MARGEM + (x - x0) * escala, MARGEM + (y1 - y) * escala)

    def partes(g):
        return [p for p in getattr(g, "geoms", [g]) if p.area > AREA_MINIMA]

    def caminho(g) -> str:
        return "".join("M" + "L".join("%.1f %.1f" % ponto(*c) for c in p.exterior.coords[:-1]) + "Z" for p in partes(g))

    def centro(g) -> list[float]:
        maior = max(partes(g), key=lambda p: p.area)
        return [round(v, 1) for v in ponto(*shapely.maximum_inscribed_circle(maior).coords[0])]

    regioes = {}
    for nome, ds in dre.groupby("first"):
        g = shapely.union_all(geo[ds.index].tolist())
        regioes[nome] = {"d": caminho(g), "centro": centro(g)}
    saida = {"largura": round((x1 - x0) * escala + 2 * MARGEM), "altura": ALTURA, "regioes": regioes,
             "distritos": {str(i): caminho(geo[i]) for i in sorted(geo.index)}}
    SAIDA.write_text(json.dumps(saida, ensure_ascii=False, separators=(",", ":")) + "\n", encoding="utf-8")
    print(f"{SAIDA.relative_to(RAIZ)}: {SAIDA.stat().st_size / 1024:.1f} KB · {len(geo)} distritos, {len(regioes)} regiões")


if __name__ == "__main__":
    main()
