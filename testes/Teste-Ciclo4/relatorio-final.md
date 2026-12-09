# Relatório de Resumo de Testes – Ciclo 4 (Testes de Regressão)

**Sistema:** EpData – Calculadora Estatística (aplicativo React Native/Expo e API Node.js/Express)
**Documentos de origem:** EPD-PT-001 v2.0 (Plano de Teste, Trabalho 1) e EPD-PRJ-001 v2.0 (Análise e Projeto dos Testes, Trabalho 2)
**Ciclo:** 4 – Testes de Regressão, casos CT-REG-01 a CT-REG-08 e suíte de regressão (seção 4.4.1)
**Build testada:** commit `697e0df`, branch `ciclo4-Teste` (código do app idêntico ao da build `8289705` do Ciclo 1)
**Data da execução:** 09/12/2026, execução automatizada (Jest + Newman) contra o backend local
**Responsável:** Karen (Test Lead)

---

## 1 Introdução

Este relatório resume a implementação e a execução do Ciclo 4 da suíte de testes do EpData. O ciclo verifica, por regressão, se as mudanças feitas desde o Ciclo 1 não afetaram o que já funcionava, e reexamina os defeitos corrigidos.

Os oito casos CT-REG foram implementados a partir do projeto EPD-PRJ-001, seção 4.4, com os mesmos identificadores, requisitos, pré-condições, entradas, passos e resultados esperados. Como o projeto prevê, a execução foi automatizada (procedimento PT-03):

- **Jest** executa um arquivo por caso;
- **Newman** executa a matriz de rejeições do CT-REG-04.

Os scripts reproduzem a ação do usuário com o próprio código do app (`parseManualInputToNumbers` e `formatDecimal`) e com as mesmas requisições que o app envia ao backend. As fórmulas e o tamanho de amostra exibido são verificados por inspeção das telas.

A suíte de regressão da seção 4.4.1 foi tratada como o projeto define: os casos automáticos são reexecutados, e os manuais são escolhidos por análise de impacto (`suite-regressao.md`).

Todos os artefatos citados estão em `testes/Teste-Ciclo4/`.

## 2 Escopo

| Caso | Título | Requisitos | Prioridade | Itens de teste |
|---|---|---|---|---|
| CT-REG-01 | Fluxo completo com arquivo CSV | RF02, RF03, RF04, RF06, RF07, RN01, RN02, RN03 | Alta | IT-02, IT-03, IT-05, IT-06 |
| CT-REG-02 | Fluxo completo com arquivo XLSX | RF02, RF03, RF04, RF06, RF07, RN01, RN02, RN03 | Alta | IT-02, IT-03, IT-05, IT-06 |
| CT-REG-03 | Fluxo completo com entrada manual | RF01, RF04, RF06, RF07, RN01, RN03 | Alta | IT-01, IT-03, IT-05, IT-06 |
| CT-REG-04 | Matriz de rejeição de dados inválidos | RF01, RF02, RF03, RN01, RN02 | Alta | IT-01, IT-02 |
| CT-REG-05 | Conjunto de ouro de cálculos | RF06, RNF04 | Alta | IT-05 |
| CT-REG-06 | Reteste de defeitos corrigidos e vizinhança | Requisitos dos defeitos reexaminados | Alta | — |
| CT-REG-07 | Teste rápido de compatibilidade (smoke) | RNF06, RF06 | Alta | IT-10 |
| CT-REG-08 | Regressão de desempenho | RNF02 | Média | IT-07 |

A suíte de regressão da seção 4.4.1 inclui ainda os 31 casos de prioridade Alta dos Ciclos 1 e 3:

- **Ciclo 1:** CT-FUN-01, 03, 04, 06 a 12, 15, 16, 22 a 24, 27, 28, 30 e 32 a 35;
- **Ciclo 3:** CT-INT-01 a 09.

Os Ciclos 2 (usabilidade) e 3 (integração) não são executados neste relatório.

## 3 Ambiente de execução

| Item | Declarado no plano | Efetivamente utilizado |
|---|---|---|
| Build | Build candidata (Android 11+ e iOS 15+) | Commit `697e0df` (branch `ciclo4-Teste`). Desde a build do Ciclo 1 (`8289705`), nada mudou em `backend/src`, `frontend/src` e `frontend/app.json`. Mudaram só arquivos de dependências e o banco local. |
| Servidor | Staging | `backend/server.js` local, porta 3999 (Node.js v24.19.0, Linux x64), com banco SQLite descartável em `/tmp/epdata4` |
| Dispositivos | DV-01, DV-02, DV-04, DV-05 (CT-REG-07); Android 11+ e iOS 15+ | **Nenhum.** A execução foi feita por API e por inspeção do código do app (ver a seção 7). |
| Rede | Wi-Fi (CT-REG-08) | Loopback (cliente e servidor na mesma máquina) |
| Período | 28/11 a 30/11 (cronograma do projeto) | 09/12/2026. 1ª rodada às 10h58 com as bases originais. **Execução oficial das 11h54 às 11h56**, com as bases sem cabeçalho e captura de tela de cada caso; Newman pela linha de comando às 11h59. Repetições às 11h04, 11h12, 11h47 e 11h53 deram o mesmo resultado. Execuções das 11h48 às 11h52 foram invalidadas (porta errada). Horário local, UTC−4. |
| Ferramentas | Jest, Supertest, Newman e Maestro (PT-03) | Jest 29.7 + jest-junit 16 (ESM) e Newman 6. Supertest e Maestro não foram usados (ver a seção 7). |
| Massa de dados | Quadro 9 do EPD-PRJ-001 | A massa do Ciclo 1 (D01 a D19, SHA-256 em `catalogo.json`) mais as variantes **sem a linha de cabeçalho** do D02, D03, D04, D05, D06 e D19, em `massa-de-dados/`. O SHA-256 é conferido a cada uso. |

## 4 Implementação da suíte e rastreabilidade

### 4.1 Organização

```
testes/Teste-Ciclo4/
├── automacao/
│   ├── casos/CT-REG-0x.test.mjs      um arquivo Jest por caso (passos e resultado esperado do EPD-PRJ-001)
│   ├── lib/epdata.mjs                fixtures: massa com SHA-256, cliente da API, código do app (parse e formatação)
│   ├── lib/fluxo.mjs                 fluxo ponta a ponta dos CT-REG-01 a 03
│   ├── lib/evidencia.mjs             evidência JSON por execução (esperado × observado × status)
│   ├── newman/                       coleção da matriz de rejeições (CT-REG-04) e ambiente "staging"
│   ├── gerar_massa_sem_cabecalho.py  variantes sem cabeçalho, com catálogo e SHA-256
│   ├── consolidar-ciclo4.mjs         diário, resumo, defeitos e JSON consolidado
│   └── gerar-relatorio-ieee829.mjs   relatório IEEE 829 em .docx
├── massa-de-dados/                   variantes sem cabeçalho + catalogo.json
├── evidencias/CT-REG-0x/, suite/CT-FUN-16/
├── resultados/                       diário, resumo, defeitos, JUnit, Newman, console
├── suite-regressao.md                suíte 4.4.1 e análise de impacto
└── relatorio-final.md
```

**Fixtures e desmontagem.** Cada caso:
- confere a disponibilidade do servidor (pré-condição);
- cria pela API os datasets de que precisa;
- exclui esses datasets ao final.

A massa é lida sempre com conferência do SHA-256 registrado no catálogo.

**Evidências.** Cada execução grava um JSON com ambiente, passos, esperado, observado, status, defeitos e observações. O Jest gera o relatório JUnit, e o Newman gera JUnit e JSON.

**Reprodução por terceiros.** Siga o `README.md`:
1. iniciar o backend;
2. rodar `npm test`;
3. rodar `npm run suite:ct-fun-16`;
4. rodar `node consolidar-ciclo4.mjs`.

### 4.2 Matriz de rastreabilidade (requisito → caso projetado → implementação → resultado)

| Requisito | Casos projetados (EPD-PRJ-001) | Implementação | Resultado |
|---|---|---|---|
| RF01 | CT-REG-03, 04 | Jest; Jest + Newman | 2 Reprovados |
| RF02 | CT-REG-01, 02, 04 | Jest; Jest + Newman | 3 Reprovados |
| RF03 | CT-REG-01, 02, 04 | Jest; Jest + Newman | 3 Reprovados |
| RF04 | CT-REG-01 a 03 (+ CT-FUN-16 da suíte) | Jest | 4 Reprovados |
| RF06 | CT-REG-01 a 03, 05, 07 | Jest; inspeção (07) | 1 Aprovado, 3 Reprovados, 1 Bloqueado |
| RF07 | CT-REG-01 a 03 | Jest + inspeção das telas | 3 Reprovados |
| RN01 | CT-REG-01 a 04 | Jest; Jest + Newman | 4 Reprovados |
| RN02 | CT-REG-01, 02, 04 | Jest; Jest + Newman | 3 Reprovados |
| RN03 | CT-REG-01 a 03 (+ CT-FUN-16 da suíte) | Jest | 4 Reprovados |
| RNF02 | CT-REG-08 | Jest | 1 Bloqueado |
| RNF04 | CT-REG-05 | Jest | 1 Aprovado |
| RNF06 | CT-REG-07 | Inspeção da build | 1 Bloqueado |
| Defeitos resolvidos | CT-REG-06 | Jest (pré-condição) | 1 Bloqueado |

Um caso que cobre mais de um requisito é contado em cada um deles. O registro caso a caso está em `resultados/diario-de-testes.csv`. Ele traz identificador, requisito, prioridade, resultado esperado, resultado obtido, status, evidência e defeito.

## 5 Resultados

### 5.1 Síntese quantitativa (CT-REG-01 a 08)

| Status | Quantidade | % do total |
|---|---|---|
| Aprovado | 1 | 12,5% |
| Reprovado | 4 | 50,0% |
| Bloqueado | 3 | 37,5% |
| **Total** | **8** | 100% |

- **Executados:** 5 de 8 (62,5%).
- **Taxa de sucesso (aprovados ÷ executados):** 1 ÷ 5 = **20,0%**.
- **Prioridade Alta:** 7 casos. Resultado: 1 aprovado (CT-REG-05), 4 reprovados (CT-REG-01 a 04) e 2 bloqueados (CT-REG-06 e 07).
- **Prioridade Média:** 1 caso, o CT-REG-08, bloqueado.
- **Suíte de regressão:**
  - o caso automático CT-FUN-16 foi reexecutado e **reprovado**;
  - os CT-INT-01 a 09 estão **bloqueados**.

### 5.2 Distribuição por item de teste

| Item | Casos | Aprovado | Reprovado | Bloqueado |
|---|---|---|---|---|
| IT-01 Entrada manual | CT-REG-03, 04 | 0 | 2 | 0 |
| IT-02 Importação de arquivos | CT-REG-01, 02, 04 | 0 | 3 | 0 |
| IT-03 Amostragem | CT-REG-01 a 03, CT-FUN-16 | 0 | 4 | 0 |
| IT-05 Cálculos e precisão | CT-REG-01 a 03, 05 | 1 | 3 | 0 |
| IT-06 Fórmulas | CT-REG-01 a 03 | 0 | 3 | 0 |
| IT-07 Desempenho | CT-REG-08 | 0 | 0 | 1 |
| IT-10 Plataformas | CT-REG-07 | 0 | 0 | 1 |

Nos CT-REG-01 a 03, os passos do item IT-05 (cálculos populacionais) foram **aprovados**. O caso reprova pela amostragem (IT-03) e pelas fórmulas (IT-06).

### 5.3 Resultado por caso

| Caso | Prior. | Status | Obtido (resumo) | Evidência | Defeito |
|---|---|---|---|---|---|
| CT-REG-01 | Alta | Reprovado | D02 sem cabeçalho aceito (N = 100). População correta: média 50.5000, mediana 50.5000, σ² 833.2500, σ 28.8661. Amostra: a tela diz "25 elementos", mas o cálculo usa n = 100. Só média e variância têm fórmula. | JSON + JUnit | DEF-02, DEF-06 |
| CT-REG-02 | Alta | Reprovado | D03 sem cabeçalho aceito (N = 100, valores 1 a 100, idênticos aos do CT-REG-01). Mesmos resultados e mesmas falhas do CT-REG-01. | JSON + JUnit | DEF-02, DEF-06 |
| CT-REG-03 | Alta | Reprovado | D01 aceito (N = 8). Resultados 5.0000; 4.5000; moda 4.0000; 4.0000; 2.0000, todos corretos. Amostra: a tela diz "2 elementos", mas o cálculo usa n = 8. Só média e variância têm fórmula. | JSON + JUnit | DEF-02, DEF-06 |
| CT-REG-04 | Alta | Reprovado | Newman: 42 asserções, 4 falhas. O D04 sem cabeçalho foi **aceito** com N = 97, o que também mudou a contagem final de datasets. D05 ('NaN'), D06 ('12a'), D07a ('nome'), D07b ("dados insuficientes"), D07c, D08a a D08d (".csv e .xlsx") e "abc" foram rejeitados com a mensagem do motivo. O passo 2 (manual) não foi executado. | JSON + JUnit + Newman | DEF-04 |
| CT-REG-05 | Alta | **Aprovado** | 70 comparações em 7 conjuntos (D01, D11 a D16), populacionais e amostrais, todas iguais ao esperado com 4 casas. Inclui D12 s² 30.7312 (NBR 5891) e D16 1000000010.0000. | JSON + JUnit | — |
| CT-REG-06 | Alta | Bloqueado | Nenhum dos 8 defeitos está "Resolvido", e o código do app não mudou desde o Ciclo 1. Não há correção para retestar. | JSON + JUnit | — |
| CT-REG-07 | Alta | Bloqueado | Os dispositivos DV-01, 02, 04 e 05 não estavam disponíveis. A build tem minSdk 24 e iOS 15.1. | JSON + JUnit | (DEF-07) |
| CT-REG-08 | Média | Bloqueado | As 3 execuções com D19 sem cabeçalho (1,7 milhão de valores) deram resultados corretos em 2,13 s, 1,83 s e 1,86 s (média 1,94 s). Falta a linha de base do Ciclo 3. | JSON + JUnit | — |
| CT-FUN-16 (suíte) | Alta | Reprovado | D02: n = 100 (esperado 25). D01: n = 8 nas 500 extrações (esperado 2). | JSON + JUnit | DEF-02 |

No CT-REG-07, o defeito entre parênteses é o que impediria a instalação no DV-04 se ele estiver em iOS 15.0. O caso não foi executado nos aparelhos.

### 5.4 Suíte de regressão (seção 4.4.1)

O critério do projeto separa os casos assim:
- **automáticos:** são reexecutados a cada build;
- **manuais:** são selecionados por análise de impacto na matriz de rastreabilidade.

**Análise de impacto.** O `git diff` entre `8289705` e `697e0df` mostra que nada mudou no código do app. Nenhum requisito foi afetado e nenhum defeito está "Resolvido". Por isso, **nenhum caso manual foi selecionado**, e os 21 casos manuais do Ciclo 1 mantêm o resultado do Ciclo 1. Os CT-REG-01 a 05 reexecutam, por automação, as verificações centrais desses casos:
- a importação, nos CT-FUN-06 e 07;
- as rejeições, nos CT-FUN-03 e 08 a 12;
- os cálculos, nos CT-FUN-22, 23, 28, 30 e 33;
- a amostra, nos CT-FUN-15 e 24;
- as fórmulas, no CT-FUN-32.

| Grupo da suíte | Tratamento | Resultado |
|---|---|---|
| CT-FUN-16 (automático) | Reexecutado com o script Jest do Ciclo 1 | Reprovado (DEF-02), igual ao Ciclo 1 |
| 21 casos manuais do Ciclo 1 | Não selecionados (sem impacto); resultado do Ciclo 1 mantido | 12 Aprovados, 7 Reprovados, 2 Bloqueados (Ciclo 1) |
| CT-INT-01, 02, 09 (automáticos) | Sem script no repositório | Bloqueado |
| CT-INT-03 a 08 | Nunca executados (Ciclo 3 sem artefatos) | Bloqueado |

O detalhamento caso a caso está em `suite-regressao.md`.

### 5.5 Síntese qualitativa

**Pontos fortes.** O núcleo de cálculo continua correto. O conjunto de ouro do CT-REG-05 confirmou os 70 valores esperados dos CT-FUN-22 a 31, entre eles:
- valores grandes sem erro de cancelamento (D16);
- o empate da NBR 5891 (30,7312);
- a bimodalidade (D13);
- a dispersão zero (D15).

A validação de nulos, de não numéricos, de formato de arquivo e de entrada manual inválida segue funcionando (CT-REG-04). O processamento de 5 MB (D19, 1,7 milhão de valores) levou entre 1,83 s e 2,13 s no servidor (média 1,94 s), bem abaixo do limite de 120 s do RNF02.

**Pontos fracos.** São os mesmos do Ciclo 1, sem regressão nova:
- a amostragem não existe (DEF-02);
- faltam três fórmulas (DEF-06);
- células vazias passam sem aviso (DEF-04);
- arquivos com cabeçalho continuam recusados (DEF-01).

**Observação para triagem.** O CT-REG-08 verifica só média e variância, mas a evidência mostra outra coisa com o D19, em que cada valor de 1 a 100 se repete 17.000 vezes: a moda exibida lista os 100 valores, enquanto o catálogo da massa espera "sem moda". Isso não altera o status do caso. Fica registrado para a triagem, com o mesmo critério de moda do CT-FUN-25.

## 6 Defeitos

A severidade segue o Quadro 11 do EPD-PT-001. **Nenhum defeito novo** foi encontrado. Os oito defeitos do Ciclo 1 continuam na situação **Novo**, e nenhum foi corrigido nesta build. A descrição completa, com o que foi observado no Ciclo 4, está em `resultados/defeitos.md`.

| ID | Defeito | Severidade | Situação no Ciclo 4 | Casos do Ciclo 4 |
|---|---|---|---|---|
| DEF-02 | Amostragem aleatória simples não implementada | **S1 – Crítica** | Reproduzido | CT-REG-01, 02, 03; CT-FUN-16 |
| DEF-05 | Medidas incorretas com N = 1 | **S1 – Crítica** | Não exercitado (o conjunto de ouro não inclui o D17) | — |
| DEF-01 | Importação rejeita CSV/XLSX com cabeçalho | **S2 – Alta** | Reproduzido (diagnóstico com os arquivos originais) | CT-REG-01, 02, 04, 08 |
| DEF-04 | Células vazias ignoradas em silêncio | **S2 – Alta** | Reproduzido (D04 aceito com N = 97) | CT-REG-04 |
| DEF-07 | Versões mínimas de SO diferentes do RNF06 | **S2 – Alta** | Confirmado por inspeção | CT-REG-07 |
| DEF-08 | Várias colunas: sem escolha e colunas misturadas | **S2 – Alta** | Não exercitado | — |
| DEF-03 | Tamanho da amostra com `Math.round` | S3 – Média | Não exercitado (N = 100 e 8 dão o mesmo n) | — |
| DEF-06 | Mediana, moda e desvio padrão sem fórmula | S3 – Média | Reproduzido | CT-REG-01, 02, 03 |

**Distribuição dos defeitos abertos:** 2 S1, 4 S2, 2 S3 e 0 S4, a mesma do Ciclo 1. Destes, **5 foram reproduzidos ou confirmados** no Ciclo 4 (DEF-01, 02, 04, 06 e 07), e 3 não foram exercitados pelos casos CT-REG.

## 7 Divergências entre o projeto e a execução

| Divergência | Casos | Justificativa e efeito |
|---|---|---|
| Bases sem a linha de cabeçalho | 01, 02, 04, 08 | Os arquivos originais (D02, D03, D04, D05, D06, D19) são recusados pelo DEF-01, e com eles os casos param na importação. A **1ª rodada** (10h58) usou os originais. A **execução oficial** (11h54 a 11h56) usou variantes sem a linha "valores", como no CT-FUN-10 e 11 do Ciclo 1. O D02 sem cabeçalho é o arquivo criado pela Test Lead (`D02 copy.csv`), conferido contra o original. Cada caso reenvia o original como diagnóstico, sem alterar o status. A 1ª rodada fica em `resultados/automacao/diario-rodada1-com-cabecalho.csv`. |
| Sem dispositivo; execução por API e inspeção | 01 a 05, 08 | O projeto prevê a build candidata em Android 11+ e iOS 15+. A execução reproduz o app pelo mesmo código de parse e formatação e pelas mesmas requisições, mas a interface não foi vista em aparelho. |
| CT-REG-04, passo 2 (manual por SO) não executado | 04 | Repetir um arquivo de cada tipo pelo app, em Android e em iOS, exige os aparelhos. O passo 1 (Newman) foi executado inteiro e já reprova o caso. |
| CT-REG-06 sem defeito "Resolvido" | 06 | A pré-condição não foi atendida, e por isso o caso ficou **Bloqueado**. A lista de reteste (caso de origem mais dois relacionados por defeito) já está pronta na evidência. |
| CT-REG-07 sem os quatro dispositivos | 07 | DV-01, 02, 04 e 05 não estavam disponíveis, e por isso o caso ficou **Bloqueado**. Foi verificada só a configuração da build (DEF-07). O aparelho usado no Ciclo 1 (Android 13) pode cumprir o papel do DV-02 numa execução manual. |
| CT-REG-08 sem linha de base e em loopback | 08 | Não há evidência do CT-INT-06 (Ciclo 3), então o critério de "até 120% da linha de base" não pôde ser avaliado, e por isso o caso ficou **Bloqueado**. O tempo foi medido no servidor local, sem Wi-Fi e sem renderização no app. O limite absoluto de 120 s foi cumprido com folga. |
| Ciclo 3 inexistente no repositório | suíte | Os CT-INT-01 a 09 da suíte ficaram **Bloqueados**. |
| Supertest e Maestro não usados | todos | Os scripts usam `fetch` contra o servidor em execução, como no Ciclo 1. Maestro exige emulador ou simulador com o app instalado, e eles não estavam disponíveis. |
| Execuções invalidadas | todos | Das 11h48 às 11h52 os testes rodaram sem `EPDATA_API_URL` e apontaram para a porta 3000, onde não havia servidor. Todos saíram Bloqueado por ambiente. Essas execuções não contam e estão marcadas como "Invalidada" no histórico. Os scripts passaram a usar a porta 3999 por padrão. |
| Relatório JUnit por caso | todos | Rodar um caso por vez sobrescrevia `junit-ciclo4.xml`, que ficou só com o CT-REG-08 (renomeado para `junit-CT-REG-08.xml`). A configuração agora gera um JUnit por caso. Para os demais casos, a evidência é o JSON e a captura de tela. |
| Newman executado duas vezes | 04 | O CT-REG-04 roda a coleção pelo Jest (11h55, `newman-reg04.json`) e pela linha de comando (11h59, `junit-newman-reg04.xml`, capturas newman*.png). As duas deram 4 falhas, todas do D04. |
| Servidor local em vez de staging | todos | O backend da build candidata rodou numa pasta descartável, com banco novo. A URL é configurável (`EPDATA_API_URL`). |

## 8 Conclusão

### 8.1 Qualidade do produto

Pelo critério do PT-08 ("Aprovado se 100% dos casos de prioridade Alta passarem e não houver regressão S1 ou S2"), o **Ciclo 4 está Reprovado**:

| Critério | Meta | Obtido |
|---|---|---|
| Casos de prioridade Alta aprovados | 100% | 14,3% (1 de 7 CT-REG); o CT-FUN-16 reprovado; os CT-INT bloqueados |
| Regressão S1 ou S2 | nenhuma | nenhuma |

**Não houve regressão.** Tudo o que passava no Ciclo 1 continua passando: entrada manual, validações de rejeição, cálculos com 4 casas e formatos de arquivo. Todas as falhas reproduzem defeitos já registrados.

O motivo da reprovação é outro: a build candidata **não corrige nenhum defeito**, e o código do app é o mesmo do Ciclo 1. Os defeitos S1 (DEF-02 e DEF-05) e S2 (DEF-01, 04, 07 e 08) seguem abertos.

**Recomendação:**
1. corrigir primeiro o DEF-02 e o DEF-01, que reprovam os três fluxos ponta a ponta;
2. depois, executar o Ciclo 4 de novo sobre a build com as correções, quando o CT-REG-06 passará a ter defeitos para retestar.

### 8.2 Adequação da suíte

A automação cumpriu o papel previsto para a regressão. Os oito casos rodam em cerca de 10 segundos, com evidência por passo, e podem ser repetidos a cada build candidata (`npm test`). Os fluxos ponta a ponta verificam todos os passos mesmo quando um passo falha, e com isso uma falha não esconde as outras.

Na 1ª rodada, porém, o DEF-01 parava os casos na importação. Só com as bases sem cabeçalho ficou visível que a importação e os cálculos populacionais estão corretos e que as falhas restantes são a amostragem, as fórmulas e as células vazias.

**Limitações:**
1. A execução não tem dispositivo (CT-REG-07 e passo 2 do CT-REG-04).
2. Falta a linha de base do Ciclo 3 (CT-REG-08 e CT-INT).
3. O CT-REG-06 depende de haver defeitos resolvidos.

**Sugestões para o projeto:**
- quando o DEF-01 for corrigido, voltar às bases originais com cabeçalho (basta apontar os casos para os arquivos do Ciclo 1);
- incluir o D17 (N = 1) no conjunto de ouro do CT-REG-05, para que o DEF-05 seja coberto pela regressão automática;
- definir no projeto o critério de moda quando todos os valores têm a mesma frequência maior que 1 (observação do D19).

## Referências

- EpData – Plano de Teste de Software, EPD-PT-001 v2.0 (Trabalho 1), 2026.
- EpData – Análise e Projeto dos Testes, EPD-PRJ-001 v2.0 (Trabalho 2), 2026.
- EpData – Relatório de Resumo de Testes do Ciclo 1, EPD-RRT-001 v1.0, 2026.
- GRAHAM, Dorothy et al. *Foundations of Software Testing: ISTQB Certification*. Cengage Learning, 2007.
- ABNT. NBR 5891: Regras de arredondamento na numeração decimal.
- IEEE Std 829-2008 – IEEE Standard for Software and System Test Documentation (modelo de Relatório de Resumo de Testes adotado).
- ISO/IEC/IEEE 29119-3:2021 – Software testing – Part 3: Test documentation.

## Anexos (artefatos de execução)

| Artefato | Caminho |
|---|---|
| Diário de testes (1 linha por caso, todos os campos exigidos) | `resultados/diario-de-testes.csv` |
| Diário da 1ª rodada (bases originais) | `resultados/automacao/diario-rodada1-com-cabecalho.csv` |
| Resumo de execução | `resultados/resumo-execucao.md` |
| Registro de defeitos | `resultados/defeitos.md` |
| Suíte de regressão e análise de impacto | `suite-regressao.md` |
| Relatório JUnit (Jest) | `resultados/automacao/junit-CT-REG-08.xml`, `junit-suite-CT-FUN-16.xml` |
| Capturas de tela da execução oficial | `evidencias/capturas-terminal/` (TR1 a TR8, newman, newman(2), newman(3), suite CT-FUN-16) |
| Histórico de todas as execuções | `resultados/automacao/historico-execucoes.csv` |
| Relatórios do Newman | `resultados/newman/junit-newman-reg04.xml`, `newman-reg04.json` |
| Saída de console | `resultados/console-jest-ciclo4.txt`, `console-suite-CT-FUN-16.txt` |
| Registros JSON por execução | `evidencias/CT-REG-0x/execucao-*.json`, `evidencias/suite/CT-FUN-16/` |
| Dados consolidados | `resultados/execucao-ciclo4.json` |
| Massa de dados | `../ciclo-1-funcionais/massa-de-dados/` e `massa-de-dados/` (variantes sem cabeçalho) |
| Relatório IEEE 829 (.docx) | `EPD-RRT-004_Relatorio_Resumo_Testes_Ciclo4_IEEE829.docx` |
