# Resumo de execução – Ciclo 1 (Testes Funcionais)

Projeto de testes de origem: EPD-PRJ-001 (Trabalho 2), seção 4.1 – casos CT-FUN-01 a CT-FUN-37.
Registro de cada execução: [diario-de-testes.csv](diario-de-testes.csv) · defeitos: [defeitos.md](defeitos.md) · evidências: [../evidencias/INDICE-EVIDENCIAS.md](../evidencias/INDICE-EVIDENCIAS.md).

## Ambiente efetivamente utilizado

| Item | Valor |
|---|---|
| Dispositivo | Samsung Galaxy A51 |
| Sistema e app | Android 13; Expo Go (SDK 54) |
| Rede | Wi-Fi (mesma rede do computador com o backend) |
| Servidor | backend/server.js no computador da equipe (Node v24.19.0, Linux) |
| Build / commit | 8289705 (branch ciclo1-Teste; frontend com atualização local de patch: expo 54.0.37, expo-file-system 19.0.24) |
| Período da execução manual | 2026-12-08, 15h00–19h30 (capturas entre 18h12 e 19h10) |
| Execução automática | CT-FUN-16 e 19 em Jest, 08/12/2026 20h04 e 20h06, horário local (UTC 00:03 e 00:05 de 09/12) |
| Execução complementar | Script `automacao/executar-ciclo1.mjs` pela API, 08/12/2026 18:48 ([automacao/diario-execucao-api.csv](automacao/diario-execucao-api.csv)) |
| Executora | Karen (Test Lead) – execução manual |

## Totais

| Status | Quantidade |
|---|---|
| Aprovado | 20 |
| Reprovado | 14 |
| Bloqueado | 3 |
| **Total** | **37** |

Executados: 34 de 37 · Pass rate (aprovados ÷ executados): **58,8%** · Prioridade Alta executados: 20 de 22

## Critérios de saída do Ciclo 1 (EPD-PT-001, Quadro 15)

| Critério | Meta | Obtido | Situação |
|---|---|---|---|
| CT executados | 37 | 34 | Não atingido |
| Pass rate | ≥ 95% | 58,8% | Não atingido |
| CT de prioridade Alta executados | 100% | 90,9% | Não atingido |
| Defeitos S1 e S2 em aberto | 0 | 6 (DEF-01, DEF-02, DEF-04, DEF-05, DEF-07, DEF-08) | Não atingido |

## Resultado por caso

| Caso | Requisitos | Prioridade | Tipo | Status | Defeito | Evidência |
|---|---|---|---|---|---|---|
| CT-FUN-01 | RF01; RN01 | Alta | Manual (celular) | Aprovado | — | [3 captura(s)](../evidencias/CT-FUN-01/evidencia-celular.md) |
| CT-FUN-02 | RF01; RN01 | Média | Manual (celular) | Aprovado | — | [2 captura(s)](../evidencias/CT-FUN-02/evidencia-celular.md) |
| CT-FUN-03 | RF01; RN01 | Alta | Manual (celular) | Aprovado | — | [4 captura(s)](../evidencias/CT-FUN-03/evidencia-celular.md) |
| CT-FUN-04 | RF01; RN01 | Alta | Manual (celular) | Aprovado | — | [2 captura(s)](../evidencias/CT-FUN-04/evidencia-celular.md) |
| CT-FUN-05 | RF01; RN01 | Média | Manual (celular) | Aprovado | — | [1 captura(s)](../evidencias/CT-FUN-05/evidencia-celular.md) |
| CT-FUN-06 | RF02; RF03; RN01 | Alta | Manual (celular) | Reprovado | DEF-01 | [1 captura(s)](../evidencias/CT-FUN-06/evidencia-celular.md) |
| CT-FUN-07 | RF02; RF03; RN01 | Alta | Manual (celular) | Reprovado | DEF-01 | [1 captura(s)](../evidencias/CT-FUN-07/evidencia-celular.md) |
| CT-FUN-08 | RF02 | Alta | Manual (celular) | Aprovado | — | [2 captura(s)](../evidencias/CT-FUN-08/evidencia-celular.md) |
| CT-FUN-09 | RF03; RN02 | Alta | Manual (celular) | Reprovado | DEF-01, DEF-04 | [1 captura(s)](../evidencias/CT-FUN-09/evidencia-celular.md) |
| CT-FUN-10 | RF03; RN02 | Alta | Manual (celular) | Aprovado | — | [1 captura(s)](../evidencias/CT-FUN-10/evidencia-celular.md) |
| CT-FUN-11 | RF03; RN02 | Alta | Manual (celular) | Aprovado | — | [1 captura(s)](../evidencias/CT-FUN-11/evidencia-celular.md) |
| CT-FUN-12 | RF03; RN01 | Alta | Manual (celular) | Aprovado | — | [3 captura(s)](../evidencias/CT-FUN-12/evidencia-celular.md) |
| CT-FUN-13 | RF02; RN01; RN02 | Média | Manual (celular) | Reprovado | DEF-01, DEF-08 | [1 captura(s)](../evidencias/CT-FUN-13/evidencia-celular.md) |
| CT-FUN-14 | RF02; RN01 | Média | Manual (celular) | Reprovado | DEF-01, DEF-08 | [—](../evidencias/CT-FUN-14/evidencia-celular.md) |
| CT-FUN-15 | RF04; RN03 | Alta | Manual (celular) | Reprovado | DEF-02 | [—](../evidencias/CT-FUN-15/evidencia-celular.md) |
| CT-FUN-16 | RF04; RN03 | Alta | Automatizado (Jest) | Reprovado | DEF-02 | [1 captura(s)](../evidencias/CT-FUN-16/evidencia-celular.md) |
| CT-FUN-17 | RF04; RN03 | Média | Manual (celular) | Reprovado | DEF-02, DEF-03 | [1 captura(s)](../evidencias/CT-FUN-17/evidencia-celular.md) |
| CT-FUN-18 | RF04; RN03 | Média | Manual (celular) | Reprovado | DEF-02 | [—](../evidencias/CT-FUN-18/evidencia-celular.md) |
| CT-FUN-19 | RF04; RN03 | Média | Automatizado (Jest) | Reprovado | DEF-02 | [1 captura(s)](../evidencias/CT-FUN-19/evidencia-celular.md) |
| CT-FUN-20 | RF04 | Média | Manual (celular) | Aprovado | — | [—](../evidencias/CT-FUN-20/evidencia-celular.md) |
| CT-FUN-21 | RF05 | Média | Manual (celular) | Aprovado | — | [—](../evidencias/CT-FUN-21/evidencia-celular.md) |
| CT-FUN-22 | RF06 | Alta | Manual (celular) | Aprovado | — | [1 captura(s)](../evidencias/CT-FUN-22/evidencia-celular.md) |
| CT-FUN-23 | RF06 | Alta | Manual (celular) | Aprovado | — | [1 captura(s)](../evidencias/CT-FUN-23/evidencia-celular.md) |
| CT-FUN-24 | RF04; RF06 | Alta | Manual (celular) | Reprovado | DEF-02 | [—](../evidencias/CT-FUN-24/evidencia-celular.md) |
| CT-FUN-25 | RF06 | Média | Manual (celular) | Aprovado | — | [2 captura(s)](../evidencias/CT-FUN-25/evidencia-celular.md) |
| CT-FUN-26 | RF06 | Média | Manual (celular) | Aprovado | — | [1 captura(s)](../evidencias/CT-FUN-26/evidencia-celular.md) |
| CT-FUN-27 | RF06 | Alta | Manual (celular) | Reprovado | DEF-05, DEF-03 | [1 captura(s)](../evidencias/CT-FUN-27/evidencia-celular.md) |
| CT-FUN-28 | RF06; RNF04 | Alta | Manual (celular) | Aprovado | — | [2 captura(s)](../evidencias/CT-FUN-28/evidencia-celular.md) |
| CT-FUN-29 | RF06 | Média | Manual (celular) | Aprovado | — | [2 captura(s)](../evidencias/CT-FUN-29/evidencia-celular.md) |
| CT-FUN-30 | RF06; RNF04 | Alta | Manual (celular) | Aprovado | — | [3 captura(s)](../evidencias/CT-FUN-30/evidencia-celular.md) |
| CT-FUN-31 | RF06; RNF04 | Média | Manual (celular) | Aprovado | — | [1 captura(s)](../evidencias/CT-FUN-31/evidencia-celular.md) |
| CT-FUN-32 | RF07 | Alta | Manual (celular) | Reprovado | DEF-06 | [1 captura(s)](../evidencias/CT-FUN-32/evidencia-celular.md) |
| CT-FUN-33 | RF07; RF06 | Alta | Manual (celular) | Aprovado | — | [1 captura(s)](../evidencias/CT-FUN-33/evidencia-celular.md) |
| CT-FUN-34 | RNF06; RF02; RF06 | Alta | Manual (celular) | Bloqueado | DEF-01 | [—](../evidencias/CT-FUN-34/evidencia-celular.md) |
| CT-FUN-35 | RNF06; RF02; RF06 | Alta | Manual (celular) | Bloqueado | DEF-01 | [—](../evidencias/CT-FUN-35/evidencia-celular.md) |
| CT-FUN-36 | RNF06; RF02; RF06 | Média | Manual (celular) | Bloqueado | DEF-01 | [—](../evidencias/CT-FUN-36/evidencia-celular.md) |
| CT-FUN-37 | RNF06 | Média | Inspeção | Reprovado | DEF-07 | [JSON](../evidencias/CT-FUN-37/evidencia-celular.md) |

## Status anotado na execução manual × status final

Nestes casos o status final é diferente do anotado durante a execução no celular, pelo critério de julgamento do roteiro (o obtido tem de corresponder ao resultado esperado do EPD-PRJ-001):

| Caso | Anotado | Final | Motivo |
|---|---|---|---|
| CT-FUN-09 | Aprovado | Reprovado | Anotado como "aprovado" na execução manual. O arquivo foi de fato rejeitado, mas o resultado esperado exige mensagem sobre as células vazias, e a captura mostra a mensagem sobre o cabeçalho. Status final: Reprovado (DEF-01). Sem o cabeçalho o D04 é aceito com N = 97 (DEF-04, diagnóstico pela API). |
| CT-FUN-34 | Aprovado | Bloqueado | Anotado como "aprovado" na execução manual. O caso exige um aparelho com Android 11 (DV-01); o único aparelho usado tem Android 13. Status final: Bloqueado. Além disso, o passo 3 (importar D02) falha pelo DEF-01, como no CT-FUN-06. |
| CT-FUN-35 | Aprovado | Bloqueado | Anotado como "aprovado" na execução manual, mas a execução foi feita só em Android 13. Um caso de iOS não pode ser aprovado sem um iPhone. Status final: Bloqueado. Pelo DEF-07, o app não instala em iOS 15.0. |
| CT-FUN-36 | Aprovado | Bloqueado | Anotado como "aprovado" na execução manual. O caso pede a versão mais recente de Android e de iOS; o aparelho usado tem Android 13 e não houve iOS. Status final: Bloqueado. |

## Defeitos registrados

| ID | Título | Severidade | Casos (status final) |
|---|---|---|---|
| DEF-01 | Importação rejeita CSV/XLSX com linha de cabeçalho | S2 – Alta | CT-FUN-06, CT-FUN-07, CT-FUN-09, CT-FUN-13, CT-FUN-14, CT-FUN-34, CT-FUN-35, CT-FUN-36 |
| DEF-02 | Amostragem aleatória simples (RF04) não implementada | S1 – Crítica | CT-FUN-15, CT-FUN-16, CT-FUN-17, CT-FUN-18, CT-FUN-19, CT-FUN-24 |
| DEF-03 | Tamanho da amostra com arredondamento comum em vez de ⌈0,25 × N⌉ | S3 – Média | CT-FUN-17, CT-FUN-27 |
| DEF-04 | Células vazias são ignoradas em silêncio na importação | S2 – Alta | CT-FUN-09 |
| DEF-05 | Medidas incorretas com um único valor (N = 1) | S1 – Crítica | CT-FUN-27 |
| DEF-06 | Mediana, moda e desvio padrão exibidos sem fórmula | S3 – Média | CT-FUN-32 |
| DEF-07 | Versões mínimas de SO diferentes do RNF06 | S2 – Alta | CT-FUN-37 |
| DEF-08 | Arquivo com várias colunas: sem escolha de coluna e colunas misturadas | S2 – Alta | CT-FUN-13, CT-FUN-14 |

Detalhes, reprodução e evidências: [defeitos.md](defeitos.md). Nos CT-FUN-34 a 36 (Bloqueados) o DEF-01 impediria o passo 3 mesmo com o aparelho certo.
