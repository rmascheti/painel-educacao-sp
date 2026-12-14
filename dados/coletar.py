"""Baixa do Portal de Dados Abertos da Prefeitura os arquivos usados no painel (~330 MB).

Saída: dados/bruto/<tema>/ (arquivos originais, sem alteração)
Uso:   python -I dados/coletar.py

Os endereços vêm da API CKAN do portal. Arquivos já baixados são pulados.
"""
from __future__ import annotations

from pathlib import Path
from urllib.parse import unquote, urlparse

import requests
from requests.adapters import HTTPAdapter
from urllib3.util.retry import Retry

API = "https://dados.prefeitura.sp.gov.br/api/3/action/package_show"
BRUTO = Path(__file__).resolve().parent / "bruto"
TEMPO_LIMITE = (20, 120)  # conexão, leitura (s)

# (tema, conjunto de dados no portal, arquivos)
ARQUIVOS = [
    ("escolas_matriculas", "perfil-das-turmas-e-unidades-educacionais-em-funcionamento",
     ["perfil_das_turmas_122024.csv", "perfil_das_turmas_062025.csv", "perfil_das_turmas_122025.csv",
      "perfil-das-turmas_062026.csv"]),
    ("escolas_matriculas", "demanda-e-matriculas",
     ["publicacao-demanda-e-matriculas-dez-2024.csv", "publicacao-demanda-e-matriculas-dez-2025-.csv",
      "publicacao-demanda-e-matricula-out-2026.csv"]),
    ("escolas_matriculas", "cadastro-de-escolas-municipais-conveniadas-e-privadas", ["escolas122025.csv"]),
    ("escolas_matriculas", "ambientes-das-unidades-educacionais", ["ambientes_set26.csv"]),
    ("escolas_matriculas", "microdados-servidores-perfil",
     ["perfilservidor23.csv", "perfilservidor24.csv", "perfilservidor2025.csv"]),
    ("alimentacao", "alimentacao-escolar-relatorio-de-refeicoes-servidas",
     ["refeicoes-servidas-jan-a-dez-2025.csv"]),
    ("alimentacao", "alimentacao-escolar-valor-unitario-das-refeicoes",
     ["valorunitariorefeicoes24.csv", "valores-unitarios-2025.csv"]),
    ("orcamento", "execucao-orcamentaria",
     ["basedadosexecucaoconsolidados_2026.csv", "basedadosexecucao_2026.csv"]),
    ("orcamento", "base-dados-execucao", ["basedadosexecucao_1224-1.csv", "basedadosexecucao_1225.csv"]),
    ("territorio", "distritos", ["layerdistrito.zip"]),
]

# O portal publicou out/2026 com o nome do arquivo de agosto. Título e arquivo no portal -> nome local.
RENOMEAR = {("Demanda e Matrículas - Out/2026", "publicacao-demanda-e-matricula-ago-2026.csv"): "publicacao-demanda-e-matricula-out-2026.csv"}


def criar_sessao() -> requests.Session:
    sessao = requests.Session()
    sessao.headers["User-Agent"] = "coleta-dados-abertos/1.0"
    tentativas = Retry(total=4, backoff_factor=2, status_forcelist=(429, 500, 502, 503, 504))
    sessao.mount("https://", HTTPAdapter(max_retries=tentativas))
    return sessao


def enderecos(sessao: requests.Session, conjunto: str) -> dict[str, str]:
    """Nome do arquivo -> URL, para todos os recursos do conjunto."""
    r = sessao.get(API, params={"id": conjunto}, timeout=TEMPO_LIMITE)
    r.raise_for_status()
    urls = {}
    for x in r.json()["result"]["resources"]:
        arquivo = unquote(urlparse(x.get("url") or "").path.rsplit("/", 1)[-1])
        urls[RENOMEAR.get((x["name"], arquivo), arquivo)] = x["url"]
    return urls


def baixar(sessao: requests.Session, url: str, destino: Path) -> None:
    parcial = destino.with_name(destino.name + ".part")
    with sessao.get(url, stream=True, timeout=TEMPO_LIMITE) as r:
        r.raise_for_status()
        with parcial.open("wb") as f:
            for bloco in r.iter_content(1 << 20):
                f.write(bloco)
        esperado = int(r.headers.get("Content-Length") or 0)
    if esperado and "Content-Encoding" not in r.headers and parcial.stat().st_size != esperado:
        raise OSError(f"download incompleto: {destino.name}")
    parcial.replace(destino)


def main() -> None:
    sessao = criar_sessao()
    for tema, conjunto, nomes in ARQUIVOS:
        faltam = [n for n in nomes if not (BRUTO / tema / n).exists()]
        urls = enderecos(sessao, conjunto) if faltam else {}
        for nome in faltam:
            if nome not in urls:
                raise SystemExit(f"{nome} não está mais no conjunto '{conjunto}' do portal.")
            (BRUTO / tema).mkdir(parents=True, exist_ok=True)
            baixar(sessao, urls[nome], BRUTO / tema / nome)
            print(f"baixado  {tema}/{nome}")
        for nome in sorted(set(nomes) - set(faltam)):
            print(f"já existe {tema}/{nome}")


if __name__ == "__main__":
    main()
