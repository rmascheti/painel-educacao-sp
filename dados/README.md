# Dados

Coleta, modelo dimensional e agregação dos dados do painel. O app não precisa desta etapa para funcionar: ela só atualiza os arquivos de `src/dados/`.

```text
portal de dados abertos para coletar.py para modelo.py para agregar.py e mapa.py para src/dados/*.json
```

```bash
python -m venv .venv && .venv/bin/pip install -r dados/requirements.txt
.venv/bin/python -I dados/coletar.py    # baixa ~330 MB em dados/bruto/
.venv/bin/python -I dados/modelo.py     # gera e testa as tabelas em dados/saida/
.venv/bin/python -I dados/agregar.py    # indicadores e vagas por escola
.venv/bin/python -I dados/mapa.py       # contornos dos mapas
```

`modelo.py` só grava as tabelas se todos os testes passarem: chaves únicas, totais conservados e conciliação entre fontes diferentes. O resultado fica em `dados/saida/_validacao.json`.

## Modelo dimensional

Os diagramas conceitual e dimensional completos estão no anexo do [PDF de regras de negócio](../public/regras-de-negocio-e-etl.pdf).

```mermaid
erDiagram
    dim_tempo ||--o{ fato_turma : data_ref
    dim_tempo ||--o{ fato_demanda : data_ref
    dim_escola ||--o{ fato_turma : id_escola
    dim_escola ||--o{ fato_ambiente : id_escola
    dim_tempo ||--o{ fato_servidor : data_ref
    dim_escola ||--o{ fato_servidor : id_escola
    dim_distrito ||--o{ dim_escola : id_distrito
    dim_distrito ||--o{ fato_demanda : id_distrito
    dim_etapa ||--o{ fato_turma : id_etapa
    dim_etapa ||--o{ fato_demanda : id_etapa
    dim_classificacao ||--o{ fato_orcamento : id_classificacao
    dim_macroetapa ||--o{ dim_etapa : id_macroetapa
    dim_macroetapa ||--o{ dim_classificacao : id_macroetapa
```

| Tabela | Uma linha é | Medidas |
|---|---|---|
| `fato_turma` | uma turma em um retrato (12/2024, 06/2025, 12/2025, 06/2026) | vagas, matriculas |
| `fato_demanda` | distrito por etapa em um retrato (12/2024, 12/2025, 10/2026) | matriculas, fila por tipo de espera |
| `fato_orcamento` | classificação por ano (2018 a 2026) | orçado, congelado, empenhado, liquidado, pago (R$) |
| `fato_ambiente` | tipo de ambiente registrado em uma escola (09/2026) | sem medida; contar presença ou falta do `espaco` |
| `fato_servidor` | data por DRE por escola por cargo por vínculo por faixa de idade (12/2023 a 12/2025; escola só em 2025) | cargos; sem dados individuais |
| `fato_refeicao` | mês por tipo de unidade (2025) | refeicoes, dias_uteis |
| `fato_preco_refeicao` | lote (DRE) por tipo de refeição por ano (2024 e 2025) | preco (R$); não somar |

## Regras de uso
- **Total de alunos:** filtrar `dim_etapa.regular = True`. As demais etapas contam o mesmo aluno de novo.
- **Matrículas, vagas e fila são retratos:** não somar entre datas.
- **Orçamento e matrículas:** ligar por ano e `id_macroetapa`, nunca por escola. Somar cada fato por ano e macroetapa antes de ligar, para não repetir valores.
- **2026 é parcial:** orçamento extraído em 19/11/2026.
- **Servidores:** cada linha da fonte é um cargo; quem tem dois cargos conta duas vezes.
- **Refeições:** usar só 2025; os anos anteriores têm outra forma de contagem.

## Indicadores

| Indicador | Cálculo |
|---|---|
| Ocupação | matriculas ÷ vagas |
| Vagas livres | vagas − matriculas |
| Execução | liquidado ÷ orçado atualizado |
