# Registro de defeitos – Ciclo 4 (Regressão)

Execução automatizada em 09/12/2026 (Jest + Newman contra o backend local) · build `697e0df` (branch ciclo4-Teste) · severidade conforme Quadro 11 do Plano de Teste (EPD-PT-001).
Nenhum defeito novo foi encontrado. Os oito defeitos do Ciclo 1 continuam na situação **Novo**: nenhum foi corrigido nesta build, e o código do app (backend/src, frontend/src, app.json) é idêntico ao da build 8289705 do Ciclo 1. A descrição, a reprodução e o local provável são os do registro do Ciclo 1; os campos "Situação no Ciclo 4", "Casos (Ciclo 4)" e "Observado no Ciclo 4" trazem o que esta regressão mostrou.

## DEF-01 – Importação rejeita CSV/XLSX com linha de cabeçalho

| Campo | Valor |
|---|---|
| Severidade | S2 – Alta |
| Requisitos | RF02, RF03, RN01 |
| Situação | Novo (aberto) |
| Situação no Ciclo 4 | Reproduzido |
| Casos (Ciclo 4) | CT-REG-01, CT-REG-02, CT-REG-04, CT-REG-08 (diagnóstico com o arquivo original) |
| Casos (Ciclo 1) | CT-FUN-06, CT-FUN-07, CT-FUN-09, CT-FUN-13, CT-FUN-14, CT-FUN-34, CT-FUN-35, CT-FUN-36. Nos CT-FUN-10 e 11 o arquivo só pôde ser testado sem a linha de cabeçalho (casos aprovados assim). |
| Build / commit | `697e0df` (Ciclo 4, servidor local Node v24.19.0); registrado originalmente na `8289705` |
| Descrição | O leitor de arquivos trata a 1ª linha (nome da coluna) como dado e rejeita o arquivo inteiro com "Valor inválido encontrado: 'valores'". Arquivos válidos (D02, D03) não podem ser importados, e nos arquivos inválidos a mensagem cita o cabeçalho, não o problema real. |
| Como reproduzir | No app: Importar → "Selecionar arquivo CSV ou XLSX" → D02.csv (cabeçalho "valores" + 1..100) → "Erro no Upload – Base de dados não tratada detectada. Valor inválido encontrado: 'valores'". Sem a linha de cabeçalho o mesmo arquivo é aceito com N = 100 (confirmado no celular e pela API). |
| Local provável | backend/src/services/dataset.service.js (validateAndProcessCSV: csvParser com headers:false e laço sobre todas as linhas do XLSX) |
| Observado no Ciclo 4 | Os arquivos originais com a linha "valores" (D02, D03, D04, D05, D06, D19) continuam recusados com HTTP 422 "Valor inválido encontrado: 'valores'". Para não bloquear os fluxos, a rodada válida usou as variantes sem cabeçalho; o defeito aparece no diagnóstico de cada caso. |
| Evidência | evidencias/CT-REG-01/execucao-2026-12-09T15-54-41-518Z.json; evidencias/CT-REG-02/execucao-2026-12-09T15-55-02-824Z.json; evidencias/CT-REG-04/execucao-2026-12-09T15-55-27-264Z.json; evidencias/CT-REG-08/execucao-2026-12-09T15-56-12-977Z.json |

## DEF-02 – Amostragem aleatória simples (RF04) não implementada

| Campo | Valor |
|---|---|
| Severidade | S1 – Crítica |
| Requisitos | RF04, RN03, RF06 |
| Situação | Novo (aberto) |
| Situação no Ciclo 4 | Reproduzido |
| Casos (Ciclo 4) | CT-REG-01, CT-REG-02, CT-REG-03, CT-FUN-16 (suíte) |
| Casos (Ciclo 1) | CT-FUN-15, CT-FUN-16, CT-FUN-17, CT-FUN-18, CT-FUN-19, CT-FUN-24 |
| Build / commit | `697e0df` (Ciclo 4, servidor local Node v24.19.0); registrado originalmente na `8289705` |
| Descrição | Não existe extração de amostra. Com "Deseja retirar amostra?" ligado, a Calculadora só mostra "Coleta ativa: Calculando sobre uma amostra de 25 elementos (25% do total)": os valores sorteados não aparecem em nenhuma tela (observado no celular nos CT-FUN-15, 18 e 24). Pela API, o interruptor só troca o divisor da variância para n − 1 e calcula sobre o dataset inteiro (n = 100). É um resultado estatístico incorreto sem aviso (critério S1). |
| Como reproduzir | Carregar D02 (N = 100), ligar "amostra" e calcular → n = 100 em todas as extrações, sempre com os mesmos valores. |
| Local provável | backend/src/controllers/dataset.controller.js (calculateStatistics) e backend/src/routes/dataset.routes.js (sem rota de amostragem) |
| Observado no Ciclo 4 | Com "amostra" ligada, o cálculo usa o dataset inteiro: n = 100 no D02/D03 (esperado 25) e n = 8 no D01 (esperado 2). No CT-FUN-16, n = 100 e n = 8 em todas as extrações. |
| Evidência | evidencias/CT-REG-01/execucao-2026-12-09T15-54-41-518Z.json; evidencias/CT-REG-02/execucao-2026-12-09T15-55-02-824Z.json; evidencias/CT-REG-03/execucao-2026-12-09T15-55-17-546Z.json; evidencias/suite/CT-FUN-16/execucao-2026-12-09T15-56-37-620Z.json |

## DEF-03 – Tamanho da amostra exibido com arredondamento comum em vez de ⌈0,25 × N⌉

| Campo | Valor |
|---|---|
| Severidade | S3 – Média |
| Requisitos | RF04, RN03 |
| Situação | Novo (aberto) |
| Situação no Ciclo 4 | Não exercitado |
| Casos (Ciclo 4) | — |
| Casos (Ciclo 1) | CT-FUN-17, CT-FUN-27 |
| Build / commit | `697e0df` (Ciclo 4, servidor local Node v24.19.0); registrado originalmente na `8289705` |
| Descrição | A Calculadora mostra Math.round(0,25 × N): N = 1 → 0 e N = 5 → 1, quando o esperado é 1 e 2 (mínimo 1). |
| Como reproduzir | Inserir um único valor manualmente, ligar "Deseja retirar amostra?" → "Coleta ativa: Calculando sobre uma amostra de 0 elementos (25% do total)." (observado no celular). |
| Local provável | frontend/src/screens/Calculadora/Calculadora.screen.jsx (tamanhoAmostraCalculado) |
| Observado no Ciclo 4 | Os casos do Ciclo 4 usam N = 100 e N = 8, em que Math.round e ⌈0,25 × N⌉ dão o mesmo n (25 e 2). Nenhum caso do Ciclo 4 tem N = 1 ou N = 5. |
| Evidência | Ciclo 1: [Captura CT-FUN-17](https://drive.google.com/file/d/16g2KCrjLJSk4bYUaO5MBQu2cThZmR0Yp/view); evidencias/CT-FUN-17/ |

## DEF-04 – Células vazias são ignoradas em silêncio na importação

| Campo | Valor |
|---|---|
| Severidade | S2 – Alta |
| Requisitos | RF03, RN02 |
| Situação | Novo (aberto) |
| Situação no Ciclo 4 | Reproduzido |
| Casos (Ciclo 4) | CT-REG-04 |
| Casos (Ciclo 1) | CT-FUN-09 |
| Build / commit | `697e0df` (Ciclo 4, servidor local Node v24.19.0); registrado originalmente na `8289705` |
| Descrição | Encontrado ao isolar a causa do CT-FUN-09: sem o cabeçalho, o D04 (3 células vazias) é aceito com N = 97 e nenhum aviso. A validação aceita dado inválido (critério S2). Hoje fica mascarado pelo DEF-01. |
| Como reproduzir | Importar D04.csv sem a 1ª linha → HTTP 200, N = 97. |
| Local provável | backend/src/services/dataset.service.js (if (!valorString) continue) |
| Observado no Ciclo 4 | D04 sem cabeçalho aceito com HTTP 200 e N = 97; as 3 células vazias foram ignoradas sem aviso e um dataset foi criado. |
| Evidência | evidencias/CT-REG-04/execucao-2026-12-09T15-55-27-264Z.json |

## DEF-05 – Medidas incorretas com um único valor (N = 1)

| Campo | Valor |
|---|---|
| Severidade | S1 – Crítica |
| Requisitos | RF06 |
| Situação | Novo (aberto) |
| Situação no Ciclo 4 | Não exercitado |
| Casos (Ciclo 4) | — |
| Casos (Ciclo 1) | CT-FUN-27 |
| Build / commit | `697e0df` (Ciclo 4, servidor local Node v24.19.0); registrado originalmente na `8289705` |
| Descrição | Com D17 = 42 a moda aparece como "Amodal" (esperado 42), e a variância e o desvio padrão amostrais aparecem como 0,0000 em vez de "indisponível" (hipótese AT-06). Resultado estatístico incorreto sem aviso. |
| Como reproduzir | Inserir 42, calcular populacional e amostral. |
| Local provável | backend/src/patterns/strategy/dados-*/…nao-agrupado.js (moda só quando maxFreq > 1; variância = 0 quando n = 1) |
| Observado no Ciclo 4 | O conjunto de ouro do CT-REG-05 (D01, D11 a D16) não inclui N = 1 (D17). |
| Evidência | Ciclo 1: [Captura CT-FUN-27](https://drive.google.com/file/d/11LY6jsVVmeGIvSsGFAsWH816IlSWzscv/view) (moda "Amodal", σ² 0.0000); evidencias/CT-FUN-27/ |

## DEF-06 – Mediana, moda e desvio padrão exibidos sem fórmula

| Campo | Valor |
|---|---|
| Severidade | S3 – Média |
| Requisitos | RF07 |
| Situação | Novo (aberto) |
| Situação no Ciclo 4 | Reproduzido |
| Casos (Ciclo 4) | CT-REG-01, CT-REG-02, CT-REG-03 |
| Casos (Ciclo 1) | CT-FUN-32 |
| Build / commit | `697e0df` (Ciclo 4, servidor local Node v24.19.0); registrado originalmente na `8289705` |
| Descrição | As telas de resultado mostram fórmulas só para média e variância; mediana, moda e desvio padrão aparecem sem fórmula. |
| Como reproduzir | Carregar D01 → Calculadora → Não agrupados → Dados populacionais. |
| Local provável | frontend/src/screens/Calculos/ResultadoPopulacional.screen.jsx e ResultadoAmostral.screen.jsx |
| Observado no Ciclo 4 | Inspeção das telas de resultado: fórmulas presentes só para média e variância; ausentes para mediana, moda e desvio padrão. |
| Evidência | evidencias/CT-REG-01/execucao-2026-12-09T15-54-41-518Z.json; evidencias/CT-REG-02/execucao-2026-12-09T15-55-02-824Z.json; evidencias/CT-REG-03/execucao-2026-12-09T15-55-17-546Z.json |

## DEF-07 – Versões mínimas de SO diferentes do RNF06

| Campo | Valor |
|---|---|
| Severidade | S2 – Alta |
| Requisitos | RNF06 |
| Situação | Novo (aberto) |
| Situação no Ciclo 4 | Confirmado por inspeção |
| Casos (Ciclo 4) | CT-REG-07 |
| Casos (Ciclo 1) | CT-FUN-37 |
| Build / commit | `697e0df` (Ciclo 4, servidor local Node v24.19.0); registrado originalmente na `8289705` |
| Descrição | O projeto Expo não declara mínimos; valem os padrões do Expo SDK 54 / React Native 0.81: minSdk 24 (Android 7) e iOS 15.1. Android 7–10 são aceitos e iPhones com iOS 15.0 não instalam o app. |
| Como reproduzir | Ver frontend/app.json (sem expo-build-properties) e node_modules/react-native (minSdk 24; min_ios_version_supported 15.1). |
| Local provável | frontend/app.json |
| Observado no Ciclo 4 | A build continua com minSdk 24 e deployment target iOS 15.1; o DV-04 (iOS 15) não instalaria a build se estiver em 15.0. |
| Evidência | evidencias/CT-REG-07/execucao-2026-12-09T15-56-03-050Z.json |

## DEF-08 – Arquivo com várias colunas: sem escolha de coluna e colunas misturadas

| Campo | Valor |
|---|---|
| Severidade | S2 – Alta |
| Requisitos | RF02, RN01, RN02 |
| Situação | Novo (aberto) |
| Situação no Ciclo 4 | Não exercitado |
| Casos (Ciclo 4) | — |
| Casos (Ciclo 1) | CT-FUN-13, CT-FUN-14 |
| Build / commit | `697e0df` (Ciclo 4, servidor local Node v24.19.0); registrado originalmente na `8289705` |
| Descrição | O D09 é rejeitado por causa da coluna de texto "id", e não há como escolher "idade" ou "nota" (hipótese AT-04). Isolando a causa no CT-FUN-14: sem cabeçalho, o D10a é aceito como uma lista única [3.5, 10, 4.25, 20, 6, 30], misturando x e y. O D10b (decimal com vírgula e ";") é rejeitado. |
| Como reproduzir | Importar D09.csv → 422 "Valor inválido encontrado: 'id'". |
| Local provável | backend/src/services/dataset.service.js (todas as colunas achatadas em headers = [col_0]) |
| Observado no Ciclo 4 | Os casos do Ciclo 4 não usam arquivos com várias colunas (D09, D10). |
| Evidência | Ciclo 1: [Captura CT-FUN-13 (D09, 'id')](https://drive.google.com/file/d/1rpIiVURc-7jBd55hkQT6YmT7fi7cq62T/view); evidencias/CT-FUN-13/, evidencias/CT-FUN-14/ |
