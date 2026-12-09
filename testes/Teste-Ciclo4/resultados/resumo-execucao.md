# Resumo de execução – Ciclo 4 (Testes de Regressão)

Projeto de testes de origem: EPD-PRJ-001 (Trabalho 2), seção 4.4 – casos CT-REG-01 a CT-REG-08 e suíte de regressão (seção 4.4.1).
Registro de cada execução: [diario-de-testes.csv](diario-de-testes.csv) · defeitos: [defeitos.md](defeitos.md) · suíte e análise de impacto: [../suite-regressao.md](../suite-regressao.md).

## Ambiente efetivamente utilizado

| Item | Valor |
|---|---|
| Build / commit | 697e0df (branch ciclo4-Teste; código do app idêntico ao da build 8289705 do Ciclo 1) |
| Servidor | backend/server.js local, porta 3999, Node v24.19.0, Linux x64; banco SQLite descartável criado em /tmp/epdata4 |
| Dispositivo | Nenhum: execução automatizada por API e inspeção do código do app |
| Rede | Loopback (backend local em http://localhost:3999/api) |
| Ferramentas | Jest 29.7 + jest-junit 16 (ESM), Newman 6 (CT-REG-04) |
| Massa de dados | Ciclo 1 (`ciclo-1-funcionais/massa-de-dados`) + variantes sem cabeçalho (`massa-de-dados/`), SHA-256 conferido a cada uso |
| Execução oficial | 09/12/2026, 11h54 a 11h56 (horário local, UTC−4), um caso por vez, com captura de tela do terminal de cada caso (`evidencias/capturas-terminal/`); bases sem cabeçalho. Newman pela linha de comando às 11h59. |
| Outras execuções | 1ª rodada às 10h58 com as bases originais ([automacao/diario-rodada1-com-cabecalho.csv](automacao/diario-rodada1-com-cabecalho.csv)); repetições às 11h12 e 11h47 com o mesmo resultado; execuções das 11h48–11h52 invalidadas (servidor não alcançado). Lista completa: [automacao/historico-execucoes.csv](automacao/historico-execucoes.csv) |
| Responsável pela execução | Karen (Test Lead) – execução automatizada (Jest + Newman) |

## Totais (CT-REG-01 a 08)

| Status | Quantidade |
|---|---|
| Aprovado | 1 |
| Reprovado | 4 |
| Bloqueado | 3 |
| **Total** | **8** |

Executados: 5 de 8 · Pass rate (aprovados ÷ executados): **20,0%** · Prioridade Alta: 7 casos (1 aprovado, 4 reprovados, 2 bloqueados)

Suíte de regressão (seção 4.4.1): o caso automático CT-FUN-16 foi reexecutado (**Reprovado**, DEF-02). Os casos manuais do Ciclo 1 não foram selecionados pela análise de impacto (código do app sem alteração) e os CT-INT-01 a 09 do Ciclo 3 estão **Bloqueados** (sem artefatos no repositório). Detalhes em [../suite-regressao.md](../suite-regressao.md).

## Critério de avaliação do ciclo (EPD-PRJ-001, PT-08)

| Critério | Meta | Obtido | Situação |
|---|---|---|---|
| Casos de prioridade Alta aprovados | 100% | 14,3% (1 de 7); CT-FUN-16 reprovado; CT-INT bloqueados | Não atingido |
| Regressão S1 ou S2 (falha nova em algo que passava) | nenhuma | nenhuma: todas as falhas reproduzem defeitos já registrados (DEF-01, 02, 04, 06) | Atingido |
| **Resultado do Ciclo 4** | | | **Reprovado** |

## Resultado por caso

| Caso | Requisitos | Prioridade | Tipo | Status | Defeito | Evidência |
|---|---|---|---|---|---|---|
| CT-REG-01 | RF02, RF03, RF04, RF06, RF07, RN01, RN02, RN03 | Alta | Automatizado (Jest) | Reprovado | DEF-02, DEF-06 | [JSON](../evidencias/CT-REG-01/execucao-2026-12-09T15-54-41-518Z.json) |
| CT-REG-02 | RF02, RF03, RF04, RF06, RF07, RN01, RN02, RN03 | Alta | Automatizado (Jest) | Reprovado | DEF-02, DEF-06 | [JSON](../evidencias/CT-REG-02/execucao-2026-12-09T15-55-02-824Z.json) |
| CT-REG-03 | RF01, RF04, RF06, RF07, RN01, RN03 | Alta | Automatizado (Jest) | Reprovado | DEF-02, DEF-06 | [JSON](../evidencias/CT-REG-03/execucao-2026-12-09T15-55-17-546Z.json) |
| CT-REG-04 | RF01, RF02, RF03, RN01, RN02 | Alta | Automatizado (Jest + Newman) | Reprovado | DEF-04 | [JSON](../evidencias/CT-REG-04/execucao-2026-12-09T15-55-27-264Z.json) |
| CT-REG-05 | RF06, RNF04 | Alta | Automatizado (Jest) | Aprovado | — | [JSON](../evidencias/CT-REG-05/execucao-2026-12-09T15-55-39-533Z.json) |
| CT-REG-06 | Requisitos dos defeitos reexaminados | Alta | Automatizado (Jest): verificação da pré-condição | Bloqueado | — | [JSON](../evidencias/CT-REG-06/execucao-2026-12-09T15-55-51-874Z.json) |
| CT-REG-07 | RNF06, RF06 | Alta | Automatizado (inspeção da build); dispositivos indisponíveis | Bloqueado | DEF-07 | [JSON](../evidencias/CT-REG-07/execucao-2026-12-09T15-56-03-050Z.json) |
| CT-REG-08 | RNF02 | Média | Automatizado (Jest) | Bloqueado | — | [JSON](../evidencias/CT-REG-08/execucao-2026-12-09T15-56-12-977Z.json) |
| CT-FUN-16 | RF04, RN03 | Alta | Automatizado (Jest, script do Ciclo 1) – suíte de regressão 4.4.1 | Reprovado | DEF-02 | [JSON](../evidencias/suite/CT-FUN-16/execucao-2026-12-09T15-56-37-620Z.json) |

## 1ª rodada (bases originais, com cabeçalho) × execução oficial

| Caso | 1ª rodada | Execução oficial | O que mudou |
|---|---|---|---|
| CT-REG-01 | Reprovado | Reprovado | Sem mudança |
| CT-REG-02 | Reprovado | Reprovado | Sem mudança |
| CT-REG-03 | Reprovado | Reprovado | Sem mudança |
| CT-REG-04 | Reprovado | Reprovado | defeitos DEF-01, DEF-04 → DEF-04 |
| CT-REG-05 | Aprovado | Aprovado | Sem mudança |
| CT-REG-06 | Bloqueado | Bloqueado | Sem mudança |
| CT-REG-07 | Bloqueado | Bloqueado | Sem mudança |
| CT-REG-08 | Reprovado | Bloqueado | defeitos DEF-01 → — |

## Capturas de tela da execução oficial

| Caso | Captura | O que mostra | JSON da mesma execução |
|---|---|---|---|
| CT-REG-01 | [TR1.png](../evidencias/capturas-terminal/TR1.png) | npm test -- CT-REG-01: Reprovado (amostra com n = 100; fórmulas ausentes) | execucao-2026-12-09T15-54-41-518Z.json |
| CT-REG-02 | [TR2.png](../evidencias/capturas-terminal/TR2.png) | npm test -- CT-REG-02: Reprovado (amostra com n = 100; fórmulas ausentes) | execucao-2026-12-09T15-55-02-824Z.json |
| CT-REG-03 | [TR3.png](../evidencias/capturas-terminal/TR3.png) | npm test -- CT-REG-03: Reprovado (amostra com n = 8; fórmulas ausentes) | execucao-2026-12-09T15-55-17-546Z.json |
| CT-REG-04 | [TR4.png](../evidencias/capturas-terminal/TR4.png) | npm test -- CT-REG-04: Reprovado (D04 aceito; contagem final de datasets; passo 2 manual bloqueado) | execucao-2026-12-09T15-55-27-264Z.json |
| CT-REG-04 | [newman.png](../evidencias/capturas-terminal/newman.png) | npm run newman (1/3): requisições 00 a 04 – D04 aceito com HTTP 200 (asserções 1 a 3 falham); D05, D06 e D07a rejeitados | junit-newman-reg04.xml (Newman pela linha de comando, 11h59) |
| CT-REG-04 | [newman(2).png](../evidencias/capturas-terminal/newman(2).png) | npm run newman (2/3): requisições 05 a 11 – D07b, D07c, D08a a D08d e "abc" rejeitados com a mensagem do motivo | junit-newman-reg04.xml (Newman pela linha de comando, 11h59) |
| CT-REG-04 | [newman(3).png](../evidencias/capturas-terminal/newman(3).png) | npm run newman (3/3): contagem final (asserção 4 falha) e totais – 13 requisições, 42 asserções, 4 falhas | junit-newman-reg04.xml (Newman pela linha de comando, 11h59) |
| CT-REG-05 | [TR5.png](../evidencias/capturas-terminal/TR5.png) | npm test -- CT-REG-05: Aprovado | execucao-2026-12-09T15-55-39-533Z.json |
| CT-REG-06 | [TR6.png](../evidencias/capturas-terminal/TR6.png) | npm test -- CT-REG-06: Bloqueado (nenhum defeito "Resolvido") | execucao-2026-12-09T15-55-51-874Z.json |
| CT-REG-07 | [TR7.png](../evidencias/capturas-terminal/TR7.png) | npm test -- CT-REG-07: Bloqueado (DV-01, DV-02, DV-04 e DV-05 indisponíveis) | execucao-2026-12-09T15-56-03-050Z.json |
| CT-REG-08 | [TR8.png](../evidencias/capturas-terminal/TR8.png) | npm test -- CT-REG-08: Bloqueado (linha de base do CT-INT-06 inexistente); 3 medições aprovadas | execucao-2026-12-09T15-56-12-977Z.json |
| CT-FUN-16 | [suite CT-FUN-16.png](../evidencias/capturas-terminal/suite%20CT-FUN-16.png) | npm run suite:ct-fun-16: Reprovado (D02 n = 100; D01 n = 8 nas 500 amostras) | execucao-2026-12-09T15-56-37-620Z.json |

Cada captura mostra, na linha `[CT-REG-0x] <status> · evidencias/...`, o nome do JSON gravado na mesma execução. A captura do CT-FUN-16 mostra só o final da saída; o JSON correspondente é o da mesma hora (11h56). As capturas do Newman são da execução pela linha de comando (11h59), com o mesmo resultado da execução do Newman dentro do CT-REG-04 (11h55): 42 asserções, 4 falhas.

## Histórico de execuções

| Classificação | Execuções |
|---|---|
| 1ª rodada: bases originais, com cabeçalho | 8 (10h58) |
| Repetição anterior (mesmo resultado da oficial) | 20 (11h04, 11h12, 11h47, 11h53, 11h54) |
| Invalidada: servidor não alcançado (EPDATA_API_URL na porta 3000; erro de configuração do ambiente de teste) | 10 (11h48, 11h49, 11h50, 11h51, 11h52) |
| Oficial (com captura de tela) | 9 (11h54, 11h55, 11h56) |

As execuções invalidadas não entram nos totais: o servidor estava no ar na porta 3999, mas os testes foram disparados sem a variável EPDATA_API_URL e procuraram a porta 3000. A falha é do ambiente de teste, não do sistema; o padrão dos scripts foi corrigido para a porta 3999.

## Defeitos no Ciclo 4

| ID | Título | Severidade | Situação no Ciclo 4 | Casos (Ciclo 4) |
|---|---|---|---|---|
| DEF-01 | Importação rejeita CSV/XLSX com linha de cabeçalho | S2 – Alta | Reproduzido | CT-REG-01, CT-REG-02, CT-REG-04, CT-REG-08 (diagnóstico com o arquivo original) |
| DEF-02 | Amostragem aleatória simples (RF04) não implementada | S1 – Crítica | Reproduzido | CT-REG-01, CT-REG-02, CT-REG-03, CT-FUN-16 (suíte) |
| DEF-03 | Tamanho da amostra exibido com arredondamento comum em vez de ⌈0,25 × N⌉ | S3 – Média | Não exercitado | — |
| DEF-04 | Células vazias são ignoradas em silêncio na importação | S2 – Alta | Reproduzido | CT-REG-04 |
| DEF-05 | Medidas incorretas com um único valor (N = 1) | S1 – Crítica | Não exercitado | — |
| DEF-06 | Mediana, moda e desvio padrão exibidos sem fórmula | S3 – Média | Reproduzido | CT-REG-01, CT-REG-02, CT-REG-03 |
| DEF-07 | Versões mínimas de SO diferentes do RNF06 | S2 – Alta | Confirmado por inspeção | CT-REG-07 |
| DEF-08 | Arquivo com várias colunas: sem escolha de coluna e colunas misturadas | S2 – Alta | Não exercitado | — |

Nenhum defeito novo. Todos continuam na situação **Novo**. Detalhes: [defeitos.md](defeitos.md).
