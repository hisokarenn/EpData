# Ciclo 4 – Testes de Regressão (CT-REG-01 a CT-REG-08)

Projeto de testes de origem: EPD-PRJ-001 (Trabalho 2), seção 4.4. Procedimentos: PT-03 (execução automatizada) e PT-08 (regressão e reteste).

Suíte de regressão (seção 4.4.1), análise de impacto e avaliação do ciclo: [suite-regressao.md](suite-regressao.md).

## Estrutura

```
Teste-Ciclo4/
├── automacao/
│   ├── casos/CT-REG-0x.test.mjs        um arquivo Jest por caso de teste
│   ├── lib/epdata.mjs                  fixtures: massa (com SHA-256), API, código do app (parse/formatação)
│   ├── lib/fluxo.mjs                   fluxo ponta a ponta usado pelos CT-REG-01, 02 e 03
│   ├── lib/evidencia.mjs               registro da evidência JSON (esperado x observado, status)
│   ├── newman/                         coleção de rejeições do CT-REG-04 e ambiente "staging"
│   ├── gerar_massa_sem_cabecalho.py    variantes sem cabeçalho (npm run massa)
│   ├── consolidar-ciclo4.mjs           diário, resumo, defeitos e JSON consolidado (npm run consolidar)
│   └── gerar-relatorio-ieee829.mjs     relatório IEEE 829 em .docx (npm run relatorio)
├── massa-de-dados/                     variantes sem cabeçalho + catalogo.json
├── evidencias/CT-REG-0x/execucao-<data-hora>.json, evidencias/suite/CT-FUN-16/
│   └── capturas-terminal/              prints da execução oficial (TR1–TR8 = CT-REG-01 a 08, newman*, suite CT-FUN-16)
├── resultados/
│   ├── diario-de-testes.csv            1 linha por caso (execução oficial)
│   ├── resumo-execucao.md              totais, critério do PT-08, resultado por caso
│   ├── defeitos.md                     defeitos reexaminados no Ciclo 4
│   ├── execucao-ciclo4.json            dados consolidados
│   ├── automacao/                      JUnit por caso, diário da 1ª rodada e histórico de execuções
│   ├── newman/                         JUnit e JSON do Newman (CT-REG-04)
│   └── console-*.txt                   saída completa das execuções
├── suite-regressao.md                  suíte 4.4.1 e análise de impacto
├── relatorio-final.md                  relatório de resumo do ciclo
└── EPD-RRT-004_Relatorio_Resumo_Testes_Ciclo4_IEEE829.docx
```

A massa de dados é a do Ciclo 1 (`../ciclo-1-funcionais/massa-de-dados`), mais as variantes sem a linha de cabeçalho em `massa-de-dados/`. Essas variantes são usadas no D02, D03, D04, D05, D06 e D19, porque o original é recusado pelo DEF-01; a geração é feita com `python3 automacao/gerar_massa_sem_cabecalho.py`. Antes de cada uso, o SHA-256 do arquivo é conferido com o catálogo correspondente.

## Como executar

```bash
# 1) backend da build candidata, numa pasta descartável (o banco SQLite é criado no diretório atual)
mkdir -p /tmp/epdata4/tmp/uploads && cd /tmp/epdata4 && PORT=3999 node <repo>/backend/server.js

# 2) em outro terminal
cd testes/Teste-Ciclo4/automacao
npm install
npm test   # usa http://localhost:3999/api; para outra URL: EPDATA_API_URL=<url> npm test
```

Para rodar só a coleção Newman: `npm run newman`.
Depois da execução, `npm run relatorio` regera o diário, o resumo, os defeitos e o .docx a partir das evidências.
Para reexecutar o caso automático da suíte (CT-FUN-16, script do Ciclo 1, com a evidência gravada aqui): `npm run suite:ct-fun-16`.

Linha de base do CT-REG-08: se existir, informe a média do CT-INT-06 em `EPDATA_BASELINE_CT_INT_06` (segundos).

## O que cada caso automatiza

| Caso | Automação | Parte não automatizável |
|---|---|---|
| CT-REG-01 | Upload de D02, cálculos populacionais, amostra (n no cálculo e na tela), cálculos amostrais e fórmulas (inspeção das telas) | Visualização no dispositivo |
| CT-REG-02 | Igual ao CT-REG-01 com D03, mais a comparação do dataset com 1 a 100 | Idem |
| CT-REG-03 | Igual ao CT-REG-01 com D01 digitado (parse do próprio app) | Idem |
| CT-REG-04 | Passo 1 inteiro: coleção Newman (D04 a D08d e "abc" pela API) e rejeição de "abc" no app | Passo 2: um arquivo de cada tipo pelo app, em Android e em iOS |
| CT-REG-05 | Inteiro: D01 e D11 a D16, populacional e amostral (70 comparações) | — |
| CT-REG-06 | Lê a situação dos defeitos e verifica se o código do app mudou desde a build do Ciclo 1 | O reteste só ocorre quando houver defeito "Resolvido" |
| CT-REG-07 | Verifica a configuração da build (minSdk e target iOS) | Instalar e rodar em DV-01, DV-02, DV-04 e DV-05 |
| CT-REG-08 | 3 execuções com D19, medindo do envio até os resultados iniciais | Wi-Fi e dispositivo; linha de base do Ciclo 3 |

Sempre que um passo falha, a evidência traz um diagnóstico que isola a causa (por exemplo, o mesmo arquivo sem a linha de cabeçalho). Esse diagnóstico **não altera** o status do caso.
