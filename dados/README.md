# Dados

Coleta, modelo dimensional e agregação dos dados do painel. O app não precisa desta etapa para funcionar: ela só atualiza os arquivos de `src/dados/`.

```text
portal de dados abertos → coletar.py → modelo.py → agregar.py e mapa.py → src/dados/*.json
```

```bash
python -m venv .venv && .venv/bin/pip install -r dados/requirements.txt
.venv/bin/python -I dados/coletar.py    # baixa ~190 MB em dados/bruto/
.venv/bin/python -I dados/modelo.py     # gera e testa as tabelas em dados/saida/
.venv/bin/python -I dados/agregar.py    # indicadores e vagas por escola
.venv/bin/python -I dados/mapa.py       # contornos dos mapas
```

`modelo.py` só grava as tabelas se todos os testes passarem: chaves únicas, totais conservados e conciliação entre fontes diferentes. O resultado fica em `dados/saida/_validacao.json`.

## Modelo dimensional

```mermaid
erDiagram
    dim_tempo ||--o{ fato_turma : data_ref
    dim_tempo ||--o{ fato_demanda : data_ref
    dim_escola ||--o{ fato_turma : id_escola
    dim_escola ||--o{ fato_ambiente : id_escola
    dim_distrito ||--o{ dim_escola : id_distrito
    dim_distrito ||--o{ fato_demanda : id_distrito
    dim_etapa ||--o{ fato_turma : id_etapa
    dim_etapa ||--o{ fato_demanda : id_etapa
    dim_classificacao ||--o{ fato_orcamento : id_classificacao
```

| Tabela | Uma linha é | Medidas |
|---|---|---|
| `fato_turma` | uma turma em um retrato (12/2024, 12/2025, 06/2026) | vagas, matriculas |
| `fato_demanda` | distrito × etapa em um retrato (12/2024, 12/2025, 08/2026) | matriculas, fila por tipo de espera |
| `fato_orcamento` | classificação × ano (2018 a 2026) | orçado, congelado, empenhado, liquidado, pago (R$) |
| `fato_ambiente` | tipo de ambiente registrado em uma escola (09/2026) | sem medida; contar presença ou falta do `espaco` |

## Regras de uso
- **Total de alunos:** filtrar `dim_etapa.regular = True`. As demais etapas contam o mesmo aluno de novo.
- **Matrículas, vagas e fila são retratos:** não somar entre datas.
- **Orçamento × matrículas:** ligar por ano e `macroetapa`, nunca por escola.
- **2026 é parcial:** orçamento extraído em 19/11/2026.

## Indicadores

| Indicador | Cálculo |
|---|---|
| Ocupação | matriculas ÷ vagas |
| Vagas livres | vagas − matriculas |
| Execução | liquidado ÷ orçado atualizado |
