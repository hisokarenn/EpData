# Relatório de Resumo de Testes – Ciclo 1 (Testes Funcionais)

**Sistema:** EpData – Calculadora Estatística (aplicativo React Native/Expo e API Node.js/Express)
**Documentos de origem:** EPD-PT-001 v2.0 (Plano de Teste, Trabalho 1) e EPD-PRJ-001 v2.0 (Análise e Projeto dos Testes, Trabalho 2)
**Ciclo:** 1 – Testes Funcionais, casos CT-FUN-01 a CT-FUN-37
**Build testada:** commit `8289705`, branch `ciclo1-Teste`
**Data da execução:** 08/12/2026 – execução manual no celular (Samsung Galaxy A51, Android 13, Expo Go), CT-FUN-16 e 19 automatizados em Jest
**Executora:** Karen (Test Lead)

---

## 1 Introdução

Este relatório resume a implementação e a execução do Ciclo 1 da suíte de testes do EpData. O ciclo verifica, por caixa-preta, o comportamento funcional da Calculadora Estatística contra os requisitos do recorte: entrada manual, importação de arquivos, amostragem aleatória simples, cálculos, precisão e fórmulas, além das versões mínimas de sistema operacional.

Os 37 casos foram implementados a partir do projeto EPD-PRJ-001, com os mesmos identificadores, requisitos, pré-condições, entradas, passos e resultados esperados. A execução de referência foi manual, no aplicativo instalado em um celular Android, seguindo o roteiro `roteiro-execucao-celular.md`. Os CT-FUN-16 e 19, que exigem centenas de extrações, foram automatizados em Jest, como previsto no projeto (procedimento PT-03). O CT-FUN-37 é uma inspeção de configuração. Uma execução complementar pela API serviu para isolar a causa dos defeitos. Todos os artefatos citados estão em `testes/ciclo-1-funcionais/`, e as capturas de tela estão no Google Drive, organizadas em uma pasta por caso.

## 2 Escopo

| Item de teste | Requisitos | Casos |
|---|---|---|
| IT-01 Entrada manual de dados | RF01, RN01 | CT-FUN-01 a 05 |
| IT-02 Importação e validação de arquivos | RF02, RF03, RN01, RN02 | CT-FUN-06 a 14 |
| IT-03 Amostragem aleatória simples | RF04, RN03 | CT-FUN-15 a 20 e 24 |
| IT-04 Menu central | RF05 | CT-FUN-21 |
| IT-05 Cálculos, precisão e arredondamento | RF06, RNF04 | CT-FUN-22, 23, 25 a 31 |
| IT-06 Fórmulas | RF07 | CT-FUN-32 e 33 |
| IT-10 Compatibilidade de plataforma | RNF06 | CT-FUN-34 a 37 |

Os Ciclos 2 (usabilidade), 3 (integração) e 4 (regressão) ficam fora deste relatório.

## 3 Ambiente de execução

| Item | Declarado no plano | Efetivamente utilizado |
|---|---|---|
| Build | Build de teste do app + servidor de staging | Commit `8289705` do app e do backend (branch `ciclo1-Teste`). O frontend tinha uma atualização local de patch do Expo (expo 54.0.37, expo-file-system 19.0.24), feita para abrir o app no Expo Go. |
| Servidor | Staging | `backend/server.js` executado no computador da equipe (Node.js v24.19.0, Linux), acessado pelo celular via Wi-Fi |
| Dispositivos | DV-01 (Android 11), DV-02 (Android recente), DV-04 (iOS 15), DV-05 (iOS recente) | **Samsung Galaxy A51, Android 13**, app aberto no **Expo Go (SDK 54)**. É o único aparelho disponível e não corresponde a nenhum dos DV do plano (ver a seção 7). |
| Rede | Wi-Fi | Wi-Fi, com celular e servidor na mesma rede |
| Período | — | Execução manual em 08/12/2026, das 15h00 às 19h30 (capturas entre 18h12 e 19h10). Jest às 20h04 (CT-FUN-16) e 20h06 (CT-FUN-19). Execução complementar pela API às 18h48. |
| Ferramentas | Jest/Supertest (PT-03), planilha de referência | Execução manual com captura de tela no aparelho. Jest 29.7 + jest-junit 16 (CT-FUN-16 e 19). Script `executar-ciclo1.mjs` para a execução complementar pela API e para a inspeção do CT-FUN-37. Oráculo calculado em Python com frações exatas. |
| Massa de dados | Quadro 9 do EPD-PRJ-001 | D01 a D19 gerados por `automacao/gerar_massa_de_dados.py`, com o SHA-256 de cada arquivo em `massa-de-dados/catalogo.json`. Todos têm no máximo 5.000.000 bytes. Os arquivos D02 a D10 foram copiados para o celular. |

## 4 Implementação da suíte e rastreabilidade

### 4.1 Organização

```
testes/ciclo-1-funcionais/
├── massa-de-dados/              D01–D19 + catalogo.json (tamanho, SHA-256, resultados esperados)
├── roteiro-execucao-celular.md  passos de cada caso no app, com resultado esperado e campos para o obtido
├── automacao/
│   ├── gerar_massa_de_dados.py        gera a massa e confere o oráculo com o Quadro 9
│   ├── CT-FUN-16/, CT-FUN-19/         casos automáticos em Jest (procedimento PT-03)
│   ├── executar-ciclo1.mjs            execução complementar pela API e inspeção do CT-FUN-37
│   ├── consolidar-execucao-celular.py consolida a execução no celular: diário, resumo e índice de evidências
│   └── lib/                           cliente da API, fixtures, leitura da massa, registro de evidências
├── evidencias/
│   ├── INDICE-EVIDENCIAS.md     caso → capturas no Drive (pasta ctxx) → o que cada uma mostra
│   └── CT-FUN-xx/               evidencia-celular.md + JSON das execuções (Jest e API)
├── resultados/                  diário, resumo, defeitos, saídas de console e JUnit
└── relatorio-final.md
```

**Execução manual.** Para cada caso, a testadora seguiu no aplicativo os passos do EPD-PRJ-001, transcritos com os rótulos reais das telas em `roteiro-execucao-celular.md`. Ela registrou o obtido e o status e capturou a tela do resultado. As capturas estão no Google Drive, na pasta *Imagens teste Epdata*, com uma subpasta `ctxx` por caso. O arquivo `evidencias/INDICE-EVIDENCIAS.md` liga cada caso às suas capturas e descreve o que cada tela mostra. Algumas capturas foram salvas na pasta de outro caso; o índice indica o caso correto, identificado pelo conteúdo da tela e pela ordem dos horários.

**Casos automatizados.** Os CT-FUN-16 e 19 rodam em Jest contra o servidor em execução. Cada caso cria pela API os datasets de que precisa (D01, D02, D18/N10) e os exclui ao final. Cada execução grava um JSON de evidência, e há uma captura do terminal para cada caso.

**Execução complementar pela API.** O script `executar-ciclo1.mjs` repete os casos usando o próprio código do app (`parseManualInputToNumbers`, `formatDecimal` e as mesmas requisições). Ele foi usado para isolar a causa dos defeitos, por exemplo reenviando o arquivo sem a linha de cabeçalho. Seus resultados ficam como evidência complementar em `resultados/automacao/` e não substituem a execução no celular.

**Reprodução por terceiros.** Siga o `README.md` e o `roteiro-execucao-celular.md`.

### 4.2 Matriz de rastreabilidade (requisito → caso projetado → implementação → resultado)

| Requisito | Casos projetados (EPD-PRJ-001) | Implementação | Resultado |
|---|---|---|---|
| RF01 | CT-FUN-01 a 05 | Manual (celular) | 5 Aprovados |
| RF02 | CT-FUN-06, 07, 08, 13, 14, 34–36 | Manual (celular) | 1 Aprovado, 4 Reprovados, 3 Bloqueados |
| RF03 | CT-FUN-06, 07, 09–12 | Manual (celular) | 3 Aprovados, 3 Reprovados |
| RF04 | CT-FUN-15–20, 24 | Jest (16, 19) + manual (celular) | 1 Aprovado, 6 Reprovados |
| RF05 | CT-FUN-21 | Manual (celular) | 1 Aprovado |
| RF06 | CT-FUN-22–31, 33, 34–36 | Manual (celular) | 9 Aprovados, 2 Reprovados, 3 Bloqueados |
| RF07 | CT-FUN-32, 33 | Manual (celular) | 1 Aprovado, 1 Reprovado |
| RN01 | CT-FUN-01–07, 12–14 | Manual (celular) | 6 Aprovados, 4 Reprovados |
| RN02 | CT-FUN-09–11, 13 | Manual (celular) | 2 Aprovados, 2 Reprovados |
| RN03 | CT-FUN-15–19 | Jest (16, 19) + manual (celular) | 5 Reprovados |
| RNF04 | CT-FUN-28, 30, 31 | Manual (celular) | 3 Aprovados |
| RNF06 | CT-FUN-34–37 | Manual (34–36, bloqueados) + inspeção (37) | 1 Reprovado, 3 Bloqueados |

Um caso que cobre mais de um requisito é contado em cada um deles. O registro caso a caso, com identificador, requisito, prioridade, resultado esperado, resultado obtido, status, evidência e defeito, está em `resultados/diario-de-testes.csv`. As capturas de cada caso estão listadas em `evidencias/INDICE-EVIDENCIAS.md`.

## 5 Resultados

### 5.1 Síntese quantitativa

| Status | Quantidade | % do total |
|---|---|---|
| Aprovado | 20 | 54,1% |
| Reprovado | 14 | 37,8% |
| Bloqueado | 3 | 8,1% |
| **Total** | **37** | 100% |

- **Executados:** 34 de 37 (91,9%).
- **Taxa de sucesso (pass rate = aprovados ÷ executados):** 20 ÷ 34 = **58,8%**.
- **Prioridade Alta:** 22 casos; 20 executados (12 aprovados, 8 reprovados) e 2 bloqueados (CT-FUN-34 e 35).
- **Prioridade Média:** 15 casos; 8 aprovados, 6 reprovados e 1 bloqueado (CT-FUN-36).

### 5.2 Distribuição por item de teste

| Item | Aprovado | Reprovado | Bloqueado |
|---|---|---|---|
| IT-01 Entrada manual | 5 | 0 | 0 |
| IT-02 Importação de arquivos | 4 | 5 | 0 |
| IT-03 Amostragem | 1 | 6 | 0 |
| IT-04 Menu central | 1 | 0 | 0 |
| IT-05 Cálculos e precisão | 8 | 1 | 0 |
| IT-06 Fórmulas | 1 | 1 | 0 |
| IT-10 Plataformas | 0 | 1 | 3 |

### 5.3 Resultado por caso

| Caso | Requisitos | Prior. | Status | Obtido no celular (resumo) | Evidência | Defeito |
|---|---|---|---|---|---|---|
| CT-FUN-01 | RF01, RN01 | Alta | Aprovado | Dataset ativo com 8 elementos (2, 4, 4, 4, 5, 5, 7, 9) | 3 capturas (ct01) | — |
| CT-FUN-02 | RF01, RN01 | Média | Aprovado | −3.5, 0, 2.25, 10, 7.75 preservados; N = 5 | ct02 + ct29 | — |
| CT-FUN-03 | RF01, RN01 | Alta | Aprovado | Abc, 12a, 3..5, --7: "Erro de Formatação"; nenhum dataset | 4 capturas (ct03) | — |
| CT-FUN-04 | RF01, RN01 | Alta | Aprovado | "Por favor, digite ou cole os dados antes de salvar." | 2 capturas (ct04) | — |
| CT-FUN-05 | RF01, RN01 | Média | Aprovado | 42 aceito, "1 elementos" | ct05 | — |
| CT-FUN-06 | RF02, RF03, RN01 | Alta | Reprovado | D02.csv: "Valor inválido encontrado: 'valores'"; sem o cabeçalho é aceito | ct06 | DEF-01 |
| CT-FUN-07 | RF02, RF03, RN01 | Alta | Reprovado | D03.xlsx: "'valores' na linha 1"; sem o cabeçalho é aceito | ct07 | DEF-01 |
| CT-FUN-08 | RF02 | Alta | Aprovado | "Arquivo Inválido – selecione apenas arquivos .csv ou .xlsx" | 2 capturas (ct08) | — |
| CT-FUN-09 | RF03, RN02 | Alta | Reprovado | Rejeitado pelo cabeçalho ('valores'), sem mensagem sobre células vazias | ct08 | DEF-01, DEF-04 |
| CT-FUN-10 | RF03, RN02 | Alta | Aprovado | D05 sem a linha de cabeçalho: rejeitado pelos valores nulos; nenhum dataset carregado | ct08 (tentativa com cabeçalho) | — |
| CT-FUN-11 | RF03, RN02 | Alta | Aprovado | D06 sem a linha de cabeçalho: rejeitado pelos valores não numéricos; nenhum dataset carregado | ct09 (tentativa com cabeçalho) | — |
| CT-FUN-12 | RF03, RN01 | Alta | Aprovado | D07a ('nome'), D07b ("dados insuficientes"), D07c rejeitados; app estável | 3 capturas (ct10, ct12) | — |
| CT-FUN-13 | RF02, RN01, RN02 | Média | Reprovado | D09: "Valor inválido encontrado: 'id'"; sem escolha de coluna | ct12 | DEF-01, DEF-08 |
| CT-FUN-14 | RF02, RN01 | Média | Reprovado | D10a/D10b rejeitados pelo cabeçalho; sem mensagem sobre o formato | registro da testadora | DEF-01, DEF-08 |
| CT-FUN-15 | RF04, RN03 | Alta | Reprovado | Só a mensagem "amostra de 25 elementos (25% do total)"; os valores sorteados não aparecem | registro da testadora | DEF-02 |
| CT-FUN-16 | RF04, RN03 | Alta | Reprovado | Jest: D02 n = 100 (esperado 25); D01 n = 8 em 500 extrações (esperado 2) | ct16 (terminal) + JSON | DEF-02 |
| CT-FUN-17 | RF04, RN03 | Média | Reprovado | N = 1 → "amostra de 0 elementos" | ct17 | DEF-02, DEF-03 |
| CT-FUN-18 | RF04, RN03 | Média | Reprovado | Amostra não exibida; não há como comparar extrações | registro da testadora | DEF-02 |
| CT-FUN-19 | RF04, RN03 | Média | Reprovado | Jest: os 10 elementos contados 1000 vezes (intervalo 242–358); n = 10 (esperado 3) | ct19 (terminal) + JSON | DEF-02 |
| CT-FUN-20 | RF04 | Média | Aprovado | Aviso "Nenhum dataset ativo" com caminho para a Home; sem erro | registro da testadora | — |
| CT-FUN-21 | RF05 | Média | Aprovado | Calculadora abre pelo menu; voltar retorna sem erro | registro da testadora | — |
| CT-FUN-22 | RF06 | Alta | Aprovado | 5.0000; 4.5000; 4.0000; 4.0000; 2.0000 | ct22 | — |
| CT-FUN-23 | RF06 | Alta | Aprovado | 5.0000; 5.0000; "Amodal"; 8.0000; 2.8284 | ct23 | — |
| CT-FUN-24 | RF04, RF06 | Alta | Reprovado | Amostra não exibida; não há 25 valores para a planilha | registro da testadora | DEF-02 |
| CT-FUN-25 | RF06 | Média | Aprovado | D13: modas 2 e 3, média e mediana 2.5000; D14: "Amodal", 3.0000 | 2 capturas (ct25) | — |
| CT-FUN-26 | RF06 | Média | Aprovado | Média, mediana e moda 5.0000; dispersões 0.0000 | ct26 | — |
| CT-FUN-27 | RF06 | Alta | Reprovado | Moda "Amodal" (esperado 42); σ² 0.0000; amostra de 0 elementos | ct27 | DEF-05, DEF-03 |
| CT-FUN-28 | RF06, RNF04 | Alta | Aprovado | Média 1000000010.000…; σ² 22.5000; σ 4.7434; s² 30.0000; s 5.4772 | 2 capturas (ct28) | — |
| CT-FUN-29 | RF06 | Média | Aprovado | 3.3000; 2.2500; "Amodal"; 24.5850; 4.9583; s 5.5436 | ct29 + ct31 | — |
| CT-FUN-30 | RF06, RNF04 | Alta | Aprovado | s 3.1623; σ 2.8284; s² 4.5714 | 3 capturas (ct30) | — |
| CT-FUN-31 | RF06, RNF04 | Média | Aprovado | s² = 30.7312 | ct31 | — |
| CT-FUN-32 | RF07 | Alta | Reprovado | Só 2 de 5 medidas com fórmula (média e variância) | ct22 | DEF-06 |
| CT-FUN-33 | RF07, RF06 | Alta | Aprovado | σ² /N → 8.0000; s² /(n − 1) → 10.0000 | ct30 | — |
| CT-FUN-34 | RNF06, RF02, RF06 | Alta | Bloqueado | Sem aparelho Android 11 (fluxo principal sem falhas no Android 13) | — | (DEF-01) |
| CT-FUN-35 | RNF06, RF02, RF06 | Alta | Bloqueado | Sem aparelho iOS | — | (DEF-01, DEF-07) |
| CT-FUN-36 | RNF06, RF02, RF06 | Média | Bloqueado | Sem aparelhos nas versões mais recentes de Android e iOS | — | (DEF-01) |
| CT-FUN-37 | RNF06 | Média | Reprovado | Inspeção: minSdk 24 (esperado 30); iOS 15.1 (esperado 15.0) | JSON | DEF-07 |

Nos casos bloqueados, o defeito entre parênteses é o que impediria o passo 3 mesmo com o aparelho certo. Quatro casos tiveram o status anotado no celular revisto na consolidação (seção 7). A execução complementar pela API chegou ao mesmo status em 35 casos. As exceções são os CT-FUN-10 e 11, que a API executou com o arquivo original, com cabeçalho; no diagnóstico sem cabeçalho, a API também rejeitou os dois arquivos pelos valores inválidos.

### 5.4 Síntese qualitativa

- **Pontos fortes.** A entrada manual (IT-01) funciona como projetado: aceita inteiros, decimais e negativos, recusa entradas inválidas e vazias com mensagem e não cria dataset. Os cálculos populacionais e amostrais sobre o dataset inteiro (IT-05) estão corretos com 4 casas, inclusive com valores grandes (D16, sem erro de cancelamento) e no caso de empate da NBR 5891 (30,7312). As fórmulas de variância são coerentes com os divisores N e n − 1 (CT-FUN-33).
- **Pontos fracos.** Os problemas se concentram em três funções:
  - a importação de arquivos (IT-02), que recusa qualquer arquivo com cabeçalho;
  - a amostragem (IT-03): no celular, a única indicação é a mensagem "Calculando sobre uma amostra de 25 elementos (25% do total)", sem nenhuma tela que mostre os valores sorteados, e pela API os cálculos usam o dataset inteiro;
  - os casos-limite de N = 1 (moda "Amodal" e "amostra de 0 elementos") e a apresentação das fórmulas.
- **Usabilidade observada.** As mensagens de erro da entrada manual são claras. As da importação citam o cabeçalho ("Valor inválido encontrado: 'valores'") e não ajudam o usuário a corrigir o arquivo.

## 6 Defeitos encontrados

A severidade segue o Quadro 11 do EPD-PT-001. Os oito defeitos estão na situação **Novo**. A descrição completa, com passos de reprodução, entrada, saída obtida e local provável no código, está em `resultados/defeitos.md`.

| ID | Defeito | Severidade | Requisitos | Casos | Impacto |
|---|---|---|---|---|---|
| DEF-02 | Amostragem aleatória simples não implementada: "amostra" calcula sobre o dataset inteiro | **S1 – Crítica** | RF04, RN03 | 15, 16, 17, 18, 19, 24 | A tela promete "amostra de 25 elementos (25% do total)", não mostra os valores sorteados e exibe medidas do dataset inteiro: resultado estatístico incorreto sem aviso. A função RF04 inteira fica sem atender. |
| DEF-05 | Com N = 1, moda "Amodal" e s² = s = 0,0000 | **S1 – Crítica** | RF06 | 27 | Medidas incorretas exibidas sem aviso. A variância amostral com n = 1 é indefinida e aparece como 0. |
| DEF-01 | Importação rejeita CSV/XLSX com linha de cabeçalho | **S2 – Alta** | RF02, RF03, RN01 | 06, 07, 09, 13, 14 (e 34–36; nos 10 e 11 o arquivo precisou ser editado) | Arquivos válidos com cabeçalho, o formato usual, não são importados, e a única saída é editar o arquivo fora do app. Nos arquivos inválidos a mensagem cita o cabeçalho e esconde a causa real. |
| DEF-04 | Células vazias ignoradas em silêncio | **S2 – Alta** | RF03, RN02 | 09 | Validação aceita dado inválido: D04 sem cabeçalho vira N = 97 sem aviso. Hoje fica escondido pelo DEF-01 e aparece assim que ele for corrigido. |
| DEF-08 | Arquivo com várias colunas: sem escolha de coluna e colunas misturadas | **S2 – Alta** | RF02, RN01, RN02 | 13, 14 | Coluna de identificação causa rejeição. Sem cabeçalho, x e y viram uma única lista, o que daria medidas sem sentido estatístico depois de corrigido o DEF-01. |
| DEF-07 | Versões mínimas de SO diferentes do RNF06 (minSdk 24; iOS 15.1) | **S2 – Alta** | RNF06 | 37 (e 35) | iPhones com iOS 15.0 não instalam o app, e Android 7 a 10, fora do suporte declarado, instalam. |
| DEF-03 | Tamanho da amostra exibido com `Math.round` em vez de ⌈0,25 × N⌉ | S3 – Média | RF04, RN03 | 17, 27 | N = 1 → "amostra de 0 elementos" (visto no celular); N = 5 → 1 (esperado 2). |
| DEF-06 | Mediana, moda e desvio padrão sem fórmula | S3 – Média | RF07 | 32 | RF07 atendido só em parte: 2 de 5 resultados têm fórmula. |

**Distribuição:** 2 S1, 4 S2, 2 S3, 0 S4. Os requisitos mais afetados são RF04 e RN03, sem nenhum caso aprovado de amostragem além do CT-FUN-20, e RF02, RF03 e RN02, a importação.

**Como o DEF-04 foi encontrado.** Nos CT-FUN-09 a 11, para separar a causa da rejeição, o mesmo arquivo foi reenviado sem a linha de cabeçalho, no celular (10 e 11) e na execução complementar pela API (09 a 11). Sem o cabeçalho, o D05 e o D06 são rejeitados corretamente, mas o D04 é aceito com N = 97. Isso é análise do defeito, não um caso novo: o resultado não entra nos totais, e o defeito fica vinculado ao CT-FUN-09, que trata justamente da rejeição de células vazias.

## 7 Divergências entre o projeto e a execução

| Divergência | Casos | Justificativa e efeito |
|---|---|---|
| Um único aparelho, diferente dos DV do plano | todos os manuais | A execução usou um Samsung Galaxy A51 com Android 13 e o app no Expo Go, não uma build instalada. Os resultados funcionais valem para essa configuração. |
| Casos de plataforma bloqueados | 34, 35, 36 | Exigem Android 11, iOS 15 e as versões mais recentes de Android e iOS. Não houve esses aparelhos, então o status é **Bloqueado**. Mesmo com eles, o passo 3 (importar D02) falharia por causa do DEF-01, e o CT-FUN-35 também pelo DEF-07. |
| Status anotado no celular revisto na consolidação | 09, 34, 35, 36 | Os quatro foram anotados como "aprovado". **09:** o arquivo foi rejeitado, mas com a mensagem sobre o cabeçalho ('valores'), e o resultado esperado pede uma mensagem sobre as células vazias. A captura das 18h28 mostra essa mensagem, e sem o cabeçalho o D04 é aceito com N = 97 (DEF-04). Por isso ficou **Reprovado**. **34 a 36:** executados só em Android 13, ficaram **Bloqueados** (linha anterior). A tabela completa está em `resultados/resumo-execucao.md`. |
| Arquivo da massa editado | 10, 11 | O D05 e o D06 têm a linha de cabeçalho "valores", que o app rejeita (DEF-01). A testadora removeu essa linha para verificar a regra RN02, e os arquivos foram rejeitados pelos valores nulos e não numéricos, como esperado: status **Aprovado**. As capturas no Drive são da 1ª tentativa, com cabeçalho; a execução sem cabeçalho não tem captura. |
| Casos sem captura de tela | 14, 15, 18, 20, 21, 24 (e 10, 11 sem o cabeçalho) | O resultado vem do registro da testadora. Nos 14, 15, 18 e 24 ele coincide com a execução complementar pela API e com telas capturadas em outros casos: a mensagem de amostra no CT-FUN-17 e a rejeição pelo cabeçalho nos CT-FUN-06 e 07. |
| Capturas salvas na pasta de outro caso | 09–13 | As capturas de D04, D05, D06, D07a e D09 estão nas pastas ct08, ct09, ct10 e ct12 do Drive. O índice de evidências associa cada uma ao caso correto pelo conteúdo da tela e pela ordem dos horários. |
| Entrada do CT-FUN-02 diferente do D12 | 02 | A captura do ct02 mostra 6 itens (−3.5, 0, 2, 2.25, 10, 7.75), porque foi digitado um "2" a mais. Sinais e decimais foram preservados. O D12 exato, com N = 5, aparece no CT-FUN-29 e na execução pela API. O status Aprovado foi mantido. |
| Leitura da captura do CT-FUN-28 | 28 | O texto extraído da captura mostra média e mediana como "1000000010.000…", possivelmente porque o número quebra de linha na tela. A API devolve 1000000010.0000. Recomenda-se confirmar na imagem que a 4ª casa aparece; se não aparecer, registrar um defeito S4 de exibição. |
| CT-FUN-37, passo 3 (instalar em Android 10) | 37 | Não executado por falta de aparelho. Os passos 1 e 2 já reprovam o caso. Os mínimos de SO foram lidos dos padrões do Expo SDK 54 e do React Native 0.81, porque o projeto Expo gerenciado não tem `build.gradle` nem `Podfile`. |
| Jest sem Supertest | 16, 19 | Os scripts usam `fetch` contra o servidor em execução, que é o mesmo cenário do "servidor de staging" previsto. O relatório JUnit fica em `resultados/automacao/junit-ciclo1.xml`. |
| CT-FUN-24 sem planilha de referência | 24 | Como o sistema não exibe a amostra, não havia 25 valores para copiar para a planilha. O caso reprovou no passo 1. |
| Resultados que dependem de hipóteses | 13, 14, 23, 25, 27 | Avaliados conforme as hipóteses AT-03 a AT-06 do projeto. "Amodal" foi aceito como equivalente a "sem moda" (AT-03). |

## 8 Conclusão

### 8.1 Qualidade do produto

O Ciclo 1 **não atinge os critérios de saída** do Quadro 15 do EPD-PT-001:

| Critério | Meta | Obtido |
|---|---|---|
| CT executados | 37 | 34 |
| Pass rate | ≥ 95% | 58,8% |
| CT de prioridade Alta executados | 100% | 90,9% (20 de 22) |
| Defeitos S1 e S2 em aberto | 0 | 6 |

O núcleo de cálculo do EpData é confiável. Com o dataset carregado, média, mediana, moda, variância e desvio padrão saem corretos com 4 casas, inclusive em valores extremos.

O produto, porém, ainda não está pronto para a função a que se propõe:
- a **amostragem aleatória simples (RF04) não foi implementada** e é apresentada ao usuário como se existisse (DEF-02, S1);
- a **importação de arquivos falha com arquivos válidos** (DEF-01, S2).

Segundo o critério de suspensão do plano (seção 8.5), um S1 que impede mais de 30% dos casos restantes suspende o ciclo. O DEF-02 sozinho afeta 6 casos. Somado ao DEF-01, que reprova ou bloqueia 8 casos (e obriga a editar o arquivo em outros 2), a recomendação é **não avançar para o Ciclo 2** antes de corrigir DEF-01, DEF-02 e DEF-05, e depois reexecutar os casos afetados.

### 8.2 Adequação da suíte

A suíte se mostrou adequada:
- cobriu os 12 requisitos atribuídos ao Ciclo 1, todos com ao menos um caso executado;
- os casos de valor-limite e de oráculo independente encontraram defeitos que um teste só de fluxo principal deixaria passar: N = 1 (CT-FUN-27), regra ⌈0,25 × N⌉ (CT-FUN-17), uniformidade estatística (CT-FUN-19) e frequência de valores repetidos (CT-FUN-16);
- os casos de partição de equivalência com arquivos inválidos (CT-FUN-09 a 11) mostraram que a validação de nulos e de não numéricos funciona, mas só depois de retirar o cabeçalho, e que as células vazias passam sem aviso (DEF-04).

Duas limitações:
1. Os casos de plataforma (CT-FUN-34 a 36) e a instalação em Android 10 (CT-FUN-37, passo 3) dependem de aparelhos que não estavam disponíveis. A execução foi feita em um único Android 13.
2. Enquanto o DEF-01 estiver aberto, os CT-FUN-09 a 11 só podem ser executados com o arquivo editado (sem o cabeçalho), o que foge da massa de dados projetada.

**Sugestões para o projeto:**
- incluir no Ciclo 4 a reexecução dos CT-FUN-09 a 14 depois da correção do DEF-01, já que o DEF-04 e o DEF-08 devem aparecer como falhas próprias;
- deixar explícito no projeto o formato da resposta de amostragem que a API deve expor, para que os CT-FUN-16 e 19 possam ler os elementos sorteados (variável `EPDATA_AMOSTRA_ROTA` dos scripts).

## Referências

- EpData – Plano de Teste de Software, EPD-PT-001 v2.0 (Trabalho 1), 2026.
- EpData – Análise e Projeto dos Testes, EPD-PRJ-001 v2.0 (Trabalho 2), 2026.
- GRAHAM, Dorothy et al. *Foundations of Software Testing: ISTQB Certification*. Cengage Learning, 2007.
- ABNT. NBR 5891: Regras de arredondamento na numeração decimal.
- IEEE Std 829/ISO/IEC/IEEE 29119-3 – modelo de Relatório de Resumo de Testes.

## Anexos (artefatos de execução)

| Artefato | Caminho |
|---|---|
| Diário de testes (1 linha por caso, todos os campos exigidos) | `resultados/diario-de-testes.csv` |
| Roteiro da execução manual | `roteiro-execucao-celular.md` |
| Capturas de tela (uma pasta `ctxx` por caso) | Google Drive, pasta *Imagens teste Epdata* (https://drive.google.com/drive/folders/1-VL19ofaxx4PlI6aLEimurO1U5re2Rov) |
| Índice de evidências (caso → captura → conteúdo) | `evidencias/INDICE-EVIDENCIAS.md` e `evidencias/CT-FUN-xx/evidencia-celular.md` |
| Consolidação da execução manual | `automacao/consolidar-execucao-celular.py` |
| Execução complementar pela API | `resultados/automacao/diario-execucao-api.csv`, `execucao-ciclo1-api.md` e `.json` |
| Resumo de execução | `resultados/resumo-execucao.md` |
| Registro de defeitos | `resultados/defeitos.md` |
| Saída de console (Jest e executor) | `resultados/automacao/console-ciclo1.txt`, `console-executor.txt` |
| Relatório JUnit | `resultados/automacao/junit-ciclo1.xml` |
| Registros JSON (Jest e API) | `evidencias/CT-FUN-xx/execucao-*.json` |
| Massa de dados e oráculo | `massa-de-dados/` e `catalogo.json` |
