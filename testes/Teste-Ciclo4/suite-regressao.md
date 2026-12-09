# Suíte de regressão do Ciclo 4 (EPD-PRJ-001, seção 4.4.1)

A suíte é composta pelos 31 casos de prioridade Alta dos Ciclos 1 e 3, mais o CT-REG-01 a CT-REG-08. O critério de seleção segue a seção 4.4.1:

- **casos automáticos:** reexecutados por inteiro a cada build candidata;
- **casos manuais:** selecionados por análise de impacto, usando a matriz de rastreabilidade (seção 7) para as mudanças da build.

## 1. Build candidata e análise de impacto

| Item | Valor |
|---|---|
| Build candidata | commit `697e0df`, branch `ciclo4-Teste` |
| Build testada no Ciclo 1 | commit `8289705` |
| Mudanças no código do app entre as duas builds | **nenhuma** em `backend/src`, `frontend/src` e `frontend/app.json` (`git diff --stat 8289705..697e0df`). Mudaram só arquivos de dependências (`package-lock.json`, `frontend/package.json`) e o banco local `epdata.sqlite`. |
| Defeitos com situação "Resolvido" | nenhum: DEF-01 a DEF-08 estão como "Novo" |

**Conclusão da análise de impacto:** nenhum requisito da matriz de rastreabilidade foi afetado por mudança de código. Por isso, **nenhum caso manual foi selecionado para reexecução** neste ciclo.

Para os casos manuais do Ciclo 1, vale o resultado obtido no Ciclo 1. A lógica do app é a mesma nas duas builds.

Além disso, os CT-REG-01 a 05 reexecutam automaticamente, pela API e pela inspeção das telas, as verificações centrais desses casos (coluna "Coberto também por" do quadro 2).

## 2. Casos da suíte (Ciclos 1 e 3)

| Caso | Tipo | Tratamento no Ciclo 4 | Resultado no Ciclo 4 | Resultado anterior (Ciclo 1) | Defeito | Coberto também por |
|---|---|---|---|---|---|---|
| CT-FUN-01 | Manual | Não selecionado (sem impacto) | — | Aprovado | — | CT-REG-03 |
| CT-FUN-03 | Manual | Não selecionado (sem impacto) | — | Aprovado | — | CT-REG-04 ("abc") |
| CT-FUN-04 | Manual | Não selecionado (sem impacto) | — | Aprovado | — | — |
| CT-FUN-06 | Manual | Não selecionado (sem impacto) | — | Reprovado | DEF-01 | CT-REG-01: importação do D02 sem cabeçalho aprovada; o D02 original continua recusado (DEF-01) |
| CT-FUN-07 | Manual | Não selecionado (sem impacto) | — | Reprovado | DEF-01 | CT-REG-02: importação do D03 sem cabeçalho aprovada; o D03 original continua recusado (DEF-01) |
| CT-FUN-08 | Manual | Não selecionado (sem impacto) | — | Aprovado | — | CT-REG-04, D08a a D08d (aprovados no Newman) |
| CT-FUN-09 | Manual | Não selecionado (sem impacto) | — | Reprovado | DEF-01, DEF-04 | CT-REG-04, D04 sem cabeçalho aceito com N = 97 (Reprovado, DEF-04) |
| CT-FUN-10 | Manual | Não selecionado (sem impacto) | — | Aprovado | — | CT-REG-04, D05 sem cabeçalho (aprovado no Newman) |
| CT-FUN-11 | Manual | Não selecionado (sem impacto) | — | Aprovado | — | CT-REG-04, D06 sem cabeçalho (aprovado no Newman) |
| CT-FUN-12 | Manual | Não selecionado (sem impacto) | — | Aprovado | — | CT-REG-04, D07a a D07c (aprovados no Newman) |
| CT-FUN-15 | Manual | Não selecionado (sem impacto) | — | Reprovado | DEF-02 | CT-REG-01 passo 3 (Reprovado) |
| **CT-FUN-16** | **Automático (Jest)** | **Reexecutado** | **Reprovado** | Reprovado | DEF-02 | — |
| CT-FUN-22 | Manual | Não selecionado (sem impacto) | — | Aprovado | — | CT-REG-05, D01 (Aprovado) |
| CT-FUN-23 | Manual | Não selecionado (sem impacto) | — | Aprovado | — | CT-REG-05, D11 (Aprovado) |
| CT-FUN-24 | Manual | Não selecionado (sem impacto) | — | Reprovado | DEF-02 | CT-REG-01 passo 3 (Reprovado) |
| CT-FUN-27 | Manual | Não selecionado (sem impacto) | — | Reprovado | DEF-05, DEF-03 | — |
| CT-FUN-28 | Manual | Não selecionado (sem impacto) | — | Aprovado | — | CT-REG-05, D16 (Aprovado) |
| CT-FUN-30 | Manual | Não selecionado (sem impacto) | — | Aprovado | — | CT-REG-05, D01 e D11 (Aprovado) |
| CT-FUN-32 | Manual | Não selecionado (sem impacto) | — | Reprovado | DEF-06 | CT-REG-01 a 03 passo 4 (Reprovado) |
| CT-FUN-33 | Manual | Não selecionado (sem impacto) | — | Aprovado | — | CT-REG-05, D11 (Aprovado) |
| CT-FUN-34 | Manual (DV-01) | Não selecionado (sem impacto) | — | Bloqueado | DEF-01 | CT-REG-07 (Bloqueado) |
| CT-FUN-35 | Manual (DV-04) | Não selecionado (sem impacto) | — | Bloqueado | DEF-01 | CT-REG-07 (Bloqueado) |
| CT-INT-01, 02, 09 | Automático (PT-03) | Deveriam ser reexecutados | **Bloqueado** | — (Ciclo 3 sem artefatos) | — | — |
| CT-INT-03 a 08 | Manual/Automático | Sem resultado anterior para manter | **Bloqueado** | — (Ciclo 3 sem artefatos) | — | CT-INT-06 → CT-REG-08 |

**Justificativa dos Bloqueados do Ciclo 3:** não há no repositório nenhuma implementação, evidência ou resultado dos CT-INT (nenhuma pasta do Ciclo 3 em `testes/`). Os automáticos CT-INT-01, 02 e 09 não têm script para reexecutar. Os demais nunca foram executados, então não há resultado anterior a manter. Pela mesma razão, falta ao CT-REG-08 a linha de base do CT-INT-06.

## 3. Reexecução automática – CT-FUN-16

- **Script:** o mesmo do Ciclo 1 (`ciclo-1-funcionais/automacao/CT-FUN-16`), executado com `npm run suite:ct-fun-16`. A evidência e o JUnit foram redirecionados para o Ciclo 4, e os arquivos do Ciclo 1 não foram alterados.
- **Execução:** 09/12/2026 às 11h56 (15:56 UTC), servidor local da build `697e0df`. Captura de tela: `evidencias/capturas-terminal/suite CT-FUN-16.png`. Execuções anteriores (11h04 e 11h12) deram o mesmo resultado.
- **Passo 1 (D02, 20 amostras):** Reprovado.
  - Esperado: 25 valores distintos (n = ⌈0,25 × 100⌉).
  - Obtido: n = 100 (o dataset inteiro).
- **Passos 2 e 3 (D01, 500 amostras):** Reprovado.
  - Esperado: n = 2.
  - Obtido: n = 8 nas 500 amostras.
  - Nenhuma violação de frequência.
- **Defeito:** DEF-02 (S1), o mesmo do Ciclo 1. Não é regressão nova.
- **Evidências:**
  - `evidencias/suite/CT-FUN-16/execucao-2026-12-09T15-56-37-620Z.json`
  - `resultados/automacao/junit-suite-CT-FUN-16.xml`
  - `resultados/console-suite-CT-FUN-16.txt`

## 4. Avaliação pelo critério do PT-08

> Aprovado se 100% dos casos de prioridade Alta passarem e não houver regressão S1 ou S2.

| Critério | Situação |
|---|---|
| 100% dos casos Alta aprovados | **Não atingido.** Na suíte, o CT-FUN-16 e os CT-REG-01 a 04 estão reprovados, e os CT-INT e o CT-REG-06 e 07 estão bloqueados. Isso vale para a rodada com as bases sem cabeçalho (seção 5). |
| Nenhuma regressão S1 ou S2 | **Atingido.** Todas as falhas reproduzem defeitos já registrados no Ciclo 1 (DEF-02, 04 e 06; o DEF-01 aparece nos diagnósticos com os arquivos originais). Nenhum resultado que antes passava passou a falhar. |
| **Resultado do Ciclo 4** | **Reprovado.** Os defeitos S1 e S2 do Ciclo 1 continuam abertos e nenhum foi corrigido nesta build. |

## 5. Bases sem cabeçalho (segunda rodada)

As bases com a linha de cabeçalho "valores" são recusadas pelo backend (DEF-01). Com elas, os casos param na importação e o resto do fluxo não é verificado. Por isso, a execução oficial do Ciclo 4 usa variantes sem essa linha, como já foi feito no CT-FUN-10 e 11 do Ciclo 1.

- **Onde estão:** `massa-de-dados/`, geradas por `automacao/gerar_massa_sem_cabecalho.py`. O SHA-256 e a origem de cada arquivo ficam em `massa-de-dados/catalogo.json`.
- **Bases:**
  - D02: cópia do `D02 copy.csv` criado pela Test Lead, conferido contra o D02 original;
  - D03 (xlsx);
  - D04, D05, D06;
  - D19.
- **Fora da lista:** D07a e D07c (o cabeçalho é o próprio dado inválido testado) e D08 (arquivos que não são .csv).
- **Divergência registrada:** o dado de entrada difere do projeto (sem cabeçalho). Cada caso também envia o arquivo original como diagnóstico, sem alterar o status. Esse diagnóstico mostra que o DEF-01 continua aberto.
- **Primeira rodada:** a execução das 14:58 UTC, com as bases originais, continua guardada em `evidencias/` como histórico.

| Caso | 1ª rodada (com cabeçalho) | 2ª rodada (sem cabeçalho) | O que mudou |
|---|---|---|---|
| CT-REG-01 | Reprovado | Reprovado | Importação e cálculos populacionais aprovados. Continua a falha da amostra (DEF-02) e das fórmulas (DEF-06). |
| CT-REG-02 | Reprovado | Reprovado | Igual ao CT-REG-01 |
| CT-REG-03 | Reprovado | Reprovado | Sem mudança (entrada manual não tem cabeçalho) |
| CT-REG-04 | Reprovado (3 falhas: DEF-01) | Reprovado (D04 aceito com N = 97: DEF-04) | D05 e D06 passam a ser rejeitados pelo motivo certo |
| CT-REG-05 | Aprovado | Aprovado | — |
| CT-REG-06 | Bloqueado | Bloqueado | — |
| CT-REG-07 | Bloqueado | Bloqueado | — |
| CT-REG-08 | Reprovado (D19 recusado) | **Bloqueado** | 3 execuções corretas: 2,13 s, 1,83 s e 1,86 s (média 1,94 s, todas abaixo de 120 s). Falta a linha de base do Ciclo 3 para o critério de 120%. |
