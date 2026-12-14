# Painel da rede municipal de ensino de São Paulo

Painel para apoiar a gestão de uma rede com mais de 950 mil matrículas. Reúne vagas, infraestrutura das escolas e orçamento em uma leitura rápida por região, com dados abertos da Prefeitura de São Paulo.

![Página inicial do painel](docs/inicio.png)

## O que o painel responde

1. Em quais etapas e regiões a oferta de vagas não acompanha a demanda?
2. Quais regiões têm mais escolas sem espaços essenciais?
3. O orçamento planejado está sendo executado?

## Telas

| Tela | Conteúdo |
|---|---|
| Início | Principais números da rede e para quem é o painel |
| Matrículas e vagas | Ocupação por região, distrito e escola; fila de creche |
| Infraestrutura | Espaços que faltam, por região, e lista de escolas |
| Orçamento | Quanto foi entregue, contratado e congelado, por tipo de gasto |
| Servidores | Professores sem cargo efetivo e com 60 anos ou mais, por região, distrito, escola e área |
| Alimentação | Refeições por dia letivo e gasto por ano |
| Leis e metas | O que a legislação e os planos de governo preveem e o número correspondente no painel |
| Modelo e metodologia | Diagrama do modelo, fontes, critérios e limitações |

## Tecnologias

- **Interface:** React, TypeScript e Vite, sem biblioteca de gráficos: as barras são HTML e CSS, e os mapas, SVG.
- **Dados:** Python e pandas, com modelo dimensional e testes de integridade. O resultado agregado é um JSON lido pelo painel, sem backend.
- **Acessibilidade:** navegação por teclado, tooltips acessíveis e alertas que não dependem só da cor.

## Como rodar

Requer Node.js 22.12 ou mais recente.

```bash
npm install
npm run dev       # desenvolvimento
npm run build     # verifica os tipos e gera dist/
npm run preview   # serve dist/ localmente
```

## Estrutura

```text
dados/            # coleta, modelo dimensional e agregação (Python)
src/
  App.tsx         # layout e navegação
  paginas.ts      # lista de telas e ordem do menu
  telas/          # uma tela por arquivo ou pasta
  componentes/    # menu, mapa, listas, abas e tooltip
  dados/          # JSON gerados por dados/, formatação e faixas de ocupação
  estilo.css      # cores, tipografia e responsividade
```

## Dados e critérios

Fonte: [Portal de Dados Abertos da Prefeitura de São Paulo](https://dados.prefeitura.sp.gov.br).

| Tema | Base | Referência |
|---|---|---|
| Vagas e matrículas | Perfil das turmas | jun/2026 |
| Fila de creche | Demanda e matrículas por distrito | ago/2026 |
| Espaços das escolas | Ambientes das unidades educacionais | set/2026 |
| Orçamento | Execução orçamentária | até 19/11/2026 |
| Servidores | Perfil dos servidores | dez/2023 a dez/2025 |
| Alimentação | Refeições servidas | 2025 |

Uma região recebe um alerta para:

- cada etapa com 98% ou mais das vagas ocupadas;
- fila de creche acima da média da cidade, em proporção a quem procura vaga;
- parcela de escolas de ensino fundamental sem 2 ou mais de 5 espaços acima da média da cidade.

**Limitações:** os limites são critérios deste projeto, não normas oficiais. A falta de um espaço indica ausência no cadastro, e não necessariamente na escola. Unidades com cadastro incompleto ficaram fora da análise.

O painel já vem com os dados agregados. Para refazer a coleta e o tratamento, veja [`dados/`](dados/README.md).

---

Projeto independente de portfólio, sem vínculo com a Prefeitura de São Paulo.
