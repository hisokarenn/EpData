# Registro de defeitos – Ciclo 1

Execução manual no celular em 08/12/2026 (Samsung Galaxy A51, Android 13, Expo Go SDK 54), CT-FUN-16 e 19 em Jest e diagnóstico complementar pela API (08/12/2026 18:48) · commit `8289705` · severidade conforme Quadro 11 do Plano de Teste (EPD-PT-001). Situação de todos: **Novo**.

Os links "captura" apontam para as imagens na pasta *Imagens teste Epdata* do Google Drive; o índice completo está em [../evidencias/INDICE-EVIDENCIAS.md](../evidencias/INDICE-EVIDENCIAS.md).

## DEF-01 – Importação rejeita CSV/XLSX com linha de cabeçalho

| Campo | Valor |
|---|---|
| Severidade | S2 – Alta |
| Requisitos | RF02, RF03, RN01 |
| Casos | CT-FUN-06, CT-FUN-07, CT-FUN-09, CT-FUN-13, CT-FUN-14, CT-FUN-34, CT-FUN-35, CT-FUN-36. Nos CT-FUN-10 e 11 o arquivo só pôde ser testado sem a linha de cabeçalho (casos aprovados assim). |
| Build / commit | `8289705` · Samsung Galaxy A51, Android 13 (Expo Go) e servidor local Node v24.19.0 |
| Descrição | O leitor de arquivos trata a 1ª linha (nome da coluna) como dado e rejeita o arquivo inteiro com "Valor inválido encontrado: 'valores'". Arquivos válidos (D02, D03) não podem ser importados, e nos arquivos inválidos a mensagem cita o cabeçalho, não o problema real. |
| Como reproduzir | No app: Importar → "Selecionar arquivo CSV ou XLSX" → D02.csv (cabeçalho "valores" + 1..100) → "Erro no Upload – Base de dados não tratada detectada. Valor inválido encontrado: 'valores'". Sem a linha de cabeçalho o mesmo arquivo é aceito com N = 100 (confirmado no celular e pela API). |
| Local provável | backend/src/services/dataset.service.js (validateAndProcessCSV: csvParser com headers:false e laço sobre todas as linhas do XLSX) |
| Evidência | Capturas: [CT-FUN-06 (D02.csv)](https://drive.google.com/file/d/1DzkAkdZGYqTFRzaY4L69VxJunkusifQN/view), [CT-FUN-07 (D03.xlsx)](https://drive.google.com/file/d/1xv2wq8KOPvYTCNr_rlisrV2tnlJetl__/view), [CT-FUN-09 (D04)](https://drive.google.com/file/d/1mOl0O93PxlueAw3qjnmx_9dICldeiHOY/view), [CT-FUN-10 (D05, 1ª tentativa)](https://drive.google.com/file/d/1lQ5fK_lN5R9lLo7GMaBJksH9RFyfaecB/view), [CT-FUN-11 (D06, 1ª tentativa)](https://drive.google.com/file/d/12MMkJrbM-iomvunC1grDTzTRjIeog10R/view), [CT-FUN-13 (D09)](https://drive.google.com/file/d/1rpIiVURc-7jBd55hkQT6YmT7fi7cq62T/view). JSON da API: evidencias/CT-FUN-06/, 07/, 09/, 10/, 11/, 13/, 14/ |

## DEF-02 – Amostragem aleatória simples (RF04) não implementada

| Campo | Valor |
|---|---|
| Severidade | S1 – Crítica |
| Requisitos | RF04, RN03, RF06 |
| Casos | CT-FUN-15, CT-FUN-16, CT-FUN-17, CT-FUN-18, CT-FUN-19, CT-FUN-24 |
| Build / commit | `8289705` · Samsung Galaxy A51, Android 13 (Expo Go) e servidor local Node v24.19.0 |
| Descrição | Não existe extração de amostra. Com "Deseja retirar amostra?" ligado, a Calculadora só mostra "Coleta ativa: Calculando sobre uma amostra de 25 elementos (25% do total)": os valores sorteados não aparecem em nenhuma tela (observado no celular nos CT-FUN-15, 18 e 24). Pela API, o interruptor só troca o divisor da variância para n − 1 e calcula sobre o dataset inteiro (n = 100). É um resultado estatístico incorreto sem aviso (critério S1). |
| Como reproduzir | Carregar D02 (N = 100), ligar "amostra" e calcular → n = 100 em todas as extrações, sempre com os mesmos valores. |
| Local provável | backend/src/controllers/dataset.controller.js (calculateStatistics) e backend/src/routes/dataset.routes.js (sem rota de amostragem) |
| Evidência | Capturas do Jest: [CT-FUN-16](https://drive.google.com/file/d/1W6f0zHSUQeiM0XN7y9KLo6_JKf_7HhU8/view) (execucao-2026-12-09T00-03-59-036Z.json) e [CT-FUN-19](https://drive.google.com/file/d/1Jr3aH7CxZ8N1NbEAlNdRH_hkM6Q3BMI7/view) (execucao-2026-12-09T00-05-23-998Z.json); [CT-FUN-17](https://drive.google.com/file/d/16g2KCrjLJSk4bYUaO5MBQu2cThZmR0Yp/view) (mensagem de coleta ativa). Registro da testadora nos CT-FUN-15, 18 e 24. JSON da API: evidencias/CT-FUN-15/, 17/, 18/, 24/ |

## DEF-03 – Tamanho da amostra exibido com arredondamento comum em vez de ⌈0,25 × N⌉

| Campo | Valor |
|---|---|
| Severidade | S3 – Média |
| Requisitos | RF04, RN03 |
| Casos | CT-FUN-17, CT-FUN-27 |
| Build / commit | `8289705` · Samsung Galaxy A51, Android 13 (Expo Go) e servidor local Node v24.19.0 |
| Descrição | A Calculadora mostra Math.round(0,25 × N): N = 1 → 0 e N = 5 → 1, quando o esperado é 1 e 2 (mínimo 1). |
| Como reproduzir | Inserir um único valor manualmente, ligar "Deseja retirar amostra?" → "Coleta ativa: Calculando sobre uma amostra de 0 elementos (25% do total)." (observado no celular). |
| Local provável | frontend/src/screens/Calculadora/Calculadora.screen.jsx (tamanhoAmostraCalculado) |
| Evidência | [Captura CT-FUN-17](https://drive.google.com/file/d/16g2KCrjLJSk4bYUaO5MBQu2cThZmR0Yp/view); evidencias/CT-FUN-17/ |

## DEF-04 – Células vazias são ignoradas em silêncio na importação

| Campo | Valor |
|---|---|
| Severidade | S2 – Alta |
| Requisitos | RF03, RN02 |
| Casos | CT-FUN-09 |
| Build / commit | `8289705` · Samsung Galaxy A51, Android 13 (Expo Go) e servidor local Node v24.19.0 |
| Descrição | Encontrado ao isolar a causa do CT-FUN-09: sem o cabeçalho, o D04 (3 células vazias) é aceito com N = 97 e nenhum aviso. A validação aceita dado inválido (critério S2). Hoje fica mascarado pelo DEF-01. |
| Como reproduzir | Importar D04.csv sem a 1ª linha → HTTP 200, N = 97. |
| Local provável | backend/src/services/dataset.service.js (if (!valorString) continue) |
| Evidência | [Captura CT-FUN-09](https://drive.google.com/file/d/1mOl0O93PxlueAw3qjnmx_9dICldeiHOY/view) (rejeição mascarada pelo cabeçalho); diagnóstico sem cabeçalho em evidencias/CT-FUN-09/execucao-api-*.json |

## DEF-05 – Medidas incorretas com um único valor (N = 1)

| Campo | Valor |
|---|---|
| Severidade | S1 – Crítica |
| Requisitos | RF06 |
| Casos | CT-FUN-27 |
| Build / commit | `8289705` · Samsung Galaxy A51, Android 13 (Expo Go) e servidor local Node v24.19.0 |
| Descrição | Com D17 = 42 a moda aparece como "Amodal" (esperado 42), e a variância e o desvio padrão amostrais aparecem como 0,0000 em vez de "indisponível" (hipótese AT-06). Resultado estatístico incorreto sem aviso. |
| Como reproduzir | Inserir 42, calcular populacional e amostral. |
| Local provável | backend/src/patterns/strategy/dados-*/…nao-agrupado.js (moda só quando maxFreq > 1; variância = 0 quando n = 1) |
| Evidência | [Captura CT-FUN-27](https://drive.google.com/file/d/11LY6jsVVmeGIvSsGFAsWH816IlSWzscv/view) (moda "Amodal", σ² 0.0000); evidencias/CT-FUN-27/ |

## DEF-06 – Mediana, moda e desvio padrão exibidos sem fórmula

| Campo | Valor |
|---|---|
| Severidade | S3 – Média |
| Requisitos | RF07 |
| Casos | CT-FUN-32 |
| Build / commit | `8289705` · Samsung Galaxy A51, Android 13 (Expo Go) e servidor local Node v24.19.0 |
| Descrição | As telas de resultado mostram fórmulas só para média e variância; mediana, moda e desvio padrão aparecem sem fórmula. |
| Como reproduzir | Carregar D01 → Calculadora → Não agrupados → Dados populacionais. |
| Local provável | frontend/src/screens/Calculos/ResultadoPopulacional.screen.jsx e ResultadoAmostral.screen.jsx |
| Evidência | [Captura do resultado populacional de D01](https://drive.google.com/file/d/1KBPBJfEBqctdx9YnxoCs2TMHCeL0Kice/view) (fórmula só em média e variância); evidencias/CT-FUN-32/ |

## DEF-07 – Versões mínimas de SO diferentes do RNF06

| Campo | Valor |
|---|---|
| Severidade | S2 – Alta |
| Requisitos | RNF06 |
| Casos | CT-FUN-37 |
| Build / commit | `8289705` · Samsung Galaxy A51, Android 13 (Expo Go) e servidor local Node v24.19.0 |
| Descrição | O projeto Expo não declara mínimos; valem os padrões do Expo SDK 54 / React Native 0.81: minSdk 24 (Android 7) e iOS 15.1. Android 7–10 são aceitos e iPhones com iOS 15.0 não instalam o app. |
| Como reproduzir | Ver frontend/app.json (sem expo-build-properties) e node_modules/react-native (minSdk 24; min_ios_version_supported 15.1). |
| Local provável | frontend/app.json |
| Evidência | evidencias/CT-FUN-37/ |

## DEF-08 – Arquivo com várias colunas: sem escolha de coluna e colunas misturadas

| Campo | Valor |
|---|---|
| Severidade | S2 – Alta |
| Requisitos | RF02, RN01, RN02 |
| Casos | CT-FUN-13, CT-FUN-14 |
| Build / commit | `8289705` · Samsung Galaxy A51, Android 13 (Expo Go) e servidor local Node v24.19.0 |
| Descrição | O D09 é rejeitado por causa da coluna de texto "id", e não há como escolher "idade" ou "nota" (hipótese AT-04). Isolando a causa no CT-FUN-14: sem cabeçalho, o D10a é aceito como uma lista única [3.5, 10, 4.25, 20, 6, 30], misturando x e y. O D10b (decimal com vírgula e ";") é rejeitado. |
| Como reproduzir | Importar D09.csv → 422 "Valor inválido encontrado: 'id'". |
| Local provável | backend/src/services/dataset.service.js (todas as colunas achatadas em headers = [col_0]) |
| Evidência | [Captura CT-FUN-13 (D09, 'id')](https://drive.google.com/file/d/1rpIiVURc-7jBd55hkQT6YmT7fi7cq62T/view); evidencias/CT-FUN-13/, evidencias/CT-FUN-14/ |
