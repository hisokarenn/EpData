# Roteiro de execução no celular – Ciclo 1 (CT-FUN)

Execução manual dos casos do EPD-PRJ-001, seção 4.1, que podem ser feitos no aparelho.
Os passos e os resultados esperados são os do projeto. Aqui eles estão traduzidos para as telas do app.

**Ficam fora deste roteiro:**
- **CT-FUN-16 (passos 2 e 3) e CT-FUN-19:** casos automáticos (Jest), já executados por script.
- **CT-FUN-34, 35 e 36:** dependem da versão do aparelho. Faça só o que corresponde ao seu aparelho (seção 4).
- **CT-FUN-37:** os passos 1 e 2 são inspeção de código, já executada. O passo 3 precisa de um aparelho Android 10.

---

## 0 Preparação (uma vez por sessão)

1. **Backend e app.** Na raiz do repositório, rode `npm run iniciar`, conforme o `comoIniciar.md`.
   - O celular e o computador devem estar na mesma rede Wi-Fi.
   - `frontend/.env` deve ter `EXPO_PUBLIC_API_URL=http://<IP do computador>:3000/api`.
2. **Abrir o app.** Abra o EpData no Expo Go lendo o QR Code.
3. **Copiar os arquivos para o celular** (cabo, Google Drive ou e-mail para você mesma), a partir de `testes/ciclo-1-funcionais/massa-de-dados/`:
   - `D02.csv`, `D03.xlsx`, `D04.csv`, `D05.csv`, `D06.csv`, `D09.csv`;
   - `D07/D07a.csv`, `D07/D07b.csv`, `D07/D07c.csv`;
   - `D08/dados.txt`, `dados.pdf`, `dados.xls`, `dados.json`;
   - `D10/D10a.csv`, `D10/D10b.csv`.

   Não renomeie os arquivos. Os SHA-256 de referência estão em `catalogo.json`.
4. **Anotar o ambiente** na tabela abaixo. Ela vai para o diário e para a seção 3 do relatório.

| Item | Valor |
|---|---|
| Aparelho (marca e modelo) | |
| Sistema e versão (ex.: Android 13, API 33) | |
| Expo Go (versão) | |
| Commit do app/backend (`git rev-parse --short HEAD`) | |
| Rede (Wi-Fi, IP do servidor) | |
| Data e hora de início e fim | |

5. **Ao terminar:** rode `git checkout -- backend/database/epdata.sqlite` para desfazer as gravações no banco versionado.

### Regras gerais

- **Um dataset por vez.** O app só aceita um dataset ativo. Antes de cada caso, remova o anterior:
  - na **Inserção Manual**, use o botão "Remover Dataset";
  - na **Importar Dataset**, use o ícone de lixeira e depois "Excluir".
- **Capturas de tela.** Salve em `evidencias/CT-FUN-xx/` com o nome `CT-FUN-xx_pN_descricao.png`, em que `pN` é o número do passo. Exemplo: `CT-FUN-01_p4_dataset-aceito.png`. Tire pelo menos uma captura do resultado de cada passo verificável.
- **Formato dos números.** Digite com ponto decimal, como a tela orienta ("Use PONTO para decimais"), e separe por espaço. O app exibe os resultados com ponto (`5.0000` equivale a 5,0000).
- **Como julgar.** Marque **Aprovado** só se tudo o que está em "Esperado" acontecer. Se algo divergir, marque **Reprovado** e anote exatamente o que apareceu (texto da mensagem e valores). Se algo impedir a execução, marque **Bloqueado** e explique o motivo.
- **Onde ficam os resultados dos cálculos.** Na Home, toque em **Estatística Descritiva**. Depois toque em **Dados Não Agrupados** e escolha **1. Dados Populacionais**. Para os valores amostrais, ligue antes o interruptor **"Deseja retirar amostra?"**; a opção passa a se chamar **1. Dados Amostrais**.

---

## 1 Entrada manual (IT-01)

Caminho: Home → **Adicionar Dados Manualmente**.

### CT-FUN-01 – Inserção manual de dataset numérico válido (RF01, RN01 · Alta)
Pré-condição: nenhum dataset carregado (a Home mostra "Nenhum dataset carregado").

1. Na Home, toque em **Estatística Descritiva** e confira que a Calculadora abre. Volte.
2. Toque em **Adicionar Dados Manualmente**.
3. Digite `2 4 4 4 5 5 7 9`.
4. Toque em **Salvar e Ativar Dataset**. 📸 Capture a mensagem.
5. Toque no card verde e confira a lista. 📸 Capture a lista.
6. Abra a Calculadora e confira que as opções de cálculo e o interruptor de amostra respondem. 📸 Capture.

**Esperado:** dataset aceito com 8 elementos; valores na ordem 2, 4, 4, 4, 5, 5, 7, 9; nenhuma mensagem de erro; cálculo e amostragem habilitados.
Obtido: ______ Status: ______

### CT-FUN-02 – Valores decimais e negativos (RF01, RN01 · Média)
1. Digite `-3.5 0 2.25 10 7.75` e salve.
2. Abra o card verde e confira a lista. 📸 Capture.

**Esperado:** 5 elementos; −3.5, 0, 2.25, 10 e 7.75 exatamente como digitados, sem arredondamento.
Obtido: ______ Status: ______

### CT-FUN-03 – Rejeição de entrada não numérica (RF01, RN01 · Alta)
Pré-condição: sem dataset.

1. Digite `abc`, toque em **Salvar e Ativar Dataset** e observe. 📸 Capture a mensagem.
2. Repita o passo 1 com `12a`, `3..5` e `--7` (um de cada vez; apague o campo antes). 📸 Capture cada mensagem.
3. Volte à Home e confira que continua "Nenhum dataset carregado".

**Esperado:** cada entrada é rejeitada com mensagem que explica o motivo; nenhum dataset criado; o app não trava.
Obtido: ______ Status: ______

### CT-FUN-04 – Inserção sem nenhum valor (RF01, RN01 · Alta)
1. Deixe o campo vazio e toque em **Salvar e Ativar Dataset**. 📸 Capture.
2. Digite só espaços e salve. 📸 Capture.
3. Abra a Calculadora, toque em **Dados Não Agrupados** e observe. 📸 Capture.

**Esperado:** a confirmação é bloqueada ou rejeitada com mensagem; nenhum dataset criado; cálculo e amostragem desabilitados (aparece "Nenhum dataset ativo").
Obtido: ______ Status: ______

### CT-FUN-05 – Um único valor (RF01, RN01 · Média)
1. Digite `42` e salve. 📸 Capture.

**Esperado:** aceito com 1 elemento. Os cálculos com N = 1 são verificados no CT-FUN-27.
Obtido: ______ Status: ______

---

## 2 Importação de arquivos (IT-02)

Caminho: Home → **Importar** ("Adicionar arquivo .csv ou .xlsx") → **Selecionar arquivo CSV ou XLSX**.
Antes de cada caso, remova o dataset ativo.

### CT-FUN-06 – CSV válido (RF02, RF03, RN01 · Alta)
1. Selecione o arquivo `D02.csv`.
2. Aguarde a leitura. 📸 Capture a mensagem.
3. Se for aceito, abra o card e confira que há 100 valores, de 1 a 100. 📸 Capture.

**Esperado:** aceito sem erro; N = 100 com valores de 1 a 100; cálculo e amostragem habilitados.
Obtido: ______ Status: ______ (na execução por API: rejeitado com "Valor inválido encontrado: 'valores'", DEF-01)

### CT-FUN-07 – XLSX válido (RF02, RF03, RN01 · Alta)
1. Selecione o arquivo `D03.xlsx` e aguarde. 📸 Capture.

**Esperado:** aceito; N = 100, idêntico ao do CT-FUN-06.
Obtido: ______ Status: ______

### CT-FUN-08 – Formatos não suportados (RF02 · Alta)
1. Tente importar `dados.txt`. 📸 Capture a resposta. Se o seletor nem deixar escolher o arquivo, capture isso.
2. Repita com `dados.pdf`, `dados.xls` e `dados.json`.

**Esperado:** os quatro rejeitados com mensagem que informa os formatos aceitos (.csv e .xlsx); nenhum dataset carregado.
Obtido: ______ Status: ______

### CT-FUN-09 – Células vazias (RF03, RN02 · Alta)
1. Importe `D04.csv`. 📸 Capture a mensagem.
2. Volte à Home e confira se algum dataset ficou ativo.

**Esperado:** upload rejeitado inteiro, com mensagem sobre células vazias; nenhum dataset carregado.
Obtido: ______ Status: ______

### CT-FUN-10 – NaN e nulos textuais (RF03, RN02 · Alta)
1. Importe `D05.csv`. 📸 Capture.

**Esperado:** rejeitado com mensagem sobre valores nulos; nenhum dataset; nenhum "NaN" exibido.
Obtido: ______ Status: ______

### CT-FUN-11 – Caracteres não numéricos (RF03, RN02 · Alta)
1. Importe `D06.csv`. 📸 Capture.

**Esperado:** rejeitado com mensagem sobre valores não numéricos; nenhum dataset.
Obtido: ______ Status: ______

### CT-FUN-12 – Sem coluna numérica ou sem dados (RF03, RN01 · Alta)
1. Importe `D07a.csv`. 📸 Capture.
2. Importe `D07b.csv`. 📸 Capture.
3. Importe `D07c.csv`. 📸 Capture.

**Esperado:** os três rejeitados com mensagem apropriada; o app não trava; nenhum dataset.
Obtido: ______ Status: ______

### CT-FUN-13 – Coluna de identificação em texto (RF02, RN01, RN02 · Média)
1. Importe `D09.csv`. 📸 Capture.
2. Veja se o app oferece a escolha entre "idade" e "nota".
3. Se oferecer, escolha "nota".

**Esperado (AT-04):** arquivo aceito; coluna de texto ignorada; o usuário pode escolher "idade" ou "nota".
Obtido: ______ Status: ______

### CT-FUN-14 – Separador decimal e delimitador (RF02, RN01 · Média)
1. Importe `D10a.csv` e confira os valores lidos. 📸 Capture.
2. Remova o dataset, importe `D10b.csv` e confira. 📸 Capture.

**Esperado (AT-05):** nos dois, x = 3.5; 4.25; 6 e y = 10; 20; 30 (N = 3), ou rejeição com mensagem clara sobre o formato. **Falha:** "3,5" lido como 3 e 5, ou número truncado.
Obtido: ______ Status: ______

---

## 3 Amostragem (IT-03)

Para carregar o D02: importe `D02.csv`. Se o CT-FUN-06 tiver falhado, digite os números de 1 a 100 na Inserção Manual (copie de `D02.csv` sem a primeira linha) e anote isso nas observações.

### CT-FUN-15 – Amostra com 25% do dataset (RF04, RN03 · Alta)
1. Com o D02 ativo, abra a Calculadora e ligue **"Deseja retirar amostra?"**. 📸 Capture o texto que aparece.
2. Procure onde a amostra extraída é exibida e conte os valores. 📸 Capture.
3. Confira se todos estão entre 1 e 100.

**Esperado:** amostra com exatamente 25 valores, todos de D02. Se o app não mostrar nenhuma amostra, anote: "não há amostra exibida; a tela diz 'amostra de 25 elementos'".
Obtido: ______ Status: ______

### CT-FUN-16 – Amostra sem reposição, passo 1 (RF04, RN03 · Alta)
1. Com o D02, extraia 20 amostras seguidas e confira que cada uma tem 25 valores distintos. 📸 Capture pelo menos 2.

Os passos 2 e 3 (500 amostras de D01) são feitos pelo script Jest: `evidencias/CT-FUN-16/`.
Obtido: ______ Status do passo 1: ______

### CT-FUN-17 – Tamanho da amostra para N pequeno (RF04, RN03 · Média)
Para cada linha, insira os valores manualmente, ligue o interruptor de amostra, anote o tamanho que a tela mostra e abra **Dados Amostrais** para ver o "n =". Remova o dataset antes da linha seguinte.

| N | Digitar | Esperado | Tela mostra | n nos resultados |
|---|---|---|---|---|
| 1 | `1` | 1 | | |
| 4 | `1 2 3 4` | 1 | | |
| 5 | `1 2 3 4 5` | 2 | | |
| 8 | `1 2 3 4 5 6 7 8` | 2 | | |
| 10 | `1 2 3 4 5 6 7 8 9 10` | 3 | | |

📸 Capture cada linha. Status: ______

### CT-FUN-18 – Extrações consecutivas diferem (RF04, RN03 · Média)
1. Com o D02, extraia duas amostras seguidas e compare. Repita até completar 10 pares.

📸 Capture pelo menos 1 par.
**Esperado:** nos 10 pares as amostras são diferentes.
Obtido: ______ Status: ______

### CT-FUN-20 – Amostra sem dataset carregado (RF04 · Média)
1. Sem nenhum dataset, abra a Calculadora, ligue o interruptor de amostra e toque em **Dados Não Agrupados**. 📸 Capture.

**Esperado:** a ação fica desabilitada ou o app pede para carregar dados; nenhum erro técnico; o app não trava.
Obtido: ______ Status: ______

### CT-FUN-24 – Cálculos sobre a amostra extraída (RF04, RF06 · Alta)
1. Com o D02, extraia a amostra.
2. Copie os 25 valores exibidos para uma planilha e calcule a variância (VAR.S) e o desvio padrão amostrais (DESVPAD.A).
3. Abra **Dados Amostrais** e registre as medidas. 📸 Capture.
4. Compare com a planilha.

**Esperado:** média, mediana, moda, variância e desvio padrão iguais aos da planilha (diferença de até 0,00005); n = 25. Se não houver amostra exibida, anote que o caso reprovou no passo 1.
Obtido: ______ Status: ______

---

## 4 Menu, cálculos e fórmulas (IT-04, IT-05, IT-06)

Em cada caso, insira o conjunto pela Inserção Manual e vá para Calculadora → **Dados Não Agrupados** → **1. Dados Populacionais** (interruptor desligado). Para os valores amostrais, ligue o interruptor e abra **1. Dados Amostrais**. 📸 Capture **cada tela de resultado inteira**; role a tela se precisar.

### CT-FUN-21 – Acesso à Calculadora pelo menu (RF05 · Média)
1. Na Home, localize a opção da Calculadora (**Estatística Descritiva** ou a aba **Análise**).
2. Toque nela. 📸 Capture.
3. Use o botão voltar. 📸 Capture.

**Esperado:** a opção é claramente identificável e abre a Calculadora; voltar retorna ao menu sem erros.
Obtido: ______ Status: ______

| Caso | Digitar | Tela | Esperado (o app mostra com ponto) | Obtido | Status |
|---|---|---|---|---|---|
| **CT-FUN-22** (RF06 · Alta) | `2 4 4 4 5 5 7 9` | Populacional | Média 5.0000 · Mediana 4.5000 · Moda 4 · σ² 4.0000 · σ 2.0000 | | |
| **CT-FUN-23** (RF06 · Alta) | `1 3 5 7 9` | Populacional | Média 5.0000 · Mediana 5.0000 · sem moda · σ² 8.0000 · σ 2.8284 | | |
| **CT-FUN-25** (RF06 · Média) | `1 2 2 3 3 4` e depois `1 2 3 4 5` | Populacional | D13: modas 2 e 3, média 2.5000, mediana 2.5000 · D14: sem moda, média 3.0000, mediana 3.0000 | | |
| **CT-FUN-26** (RF06 · Média) | `5 5 5 5` | Populacional e Amostral | Média, mediana e moda 5 · variância e desvio 0.0000 nas duas telas · sem erro | | |
| **CT-FUN-27** (RF06 · Alta) | `42` | Populacional e Amostral | Pop.: média, mediana e moda 42; σ² e σ 0.0000 · Amostral: s² e s "indisponível" (AT-06); sem NaN nem Infinity | | |
| **CT-FUN-28** (RF06, RNF04 · Alta) | `1000000004 1000000007 1000000013 1000000016` | Populacional e Amostral | Média 1000000010.0000 · σ² 22.5000 · σ 4.7434 · s² 30.0000 · s 5.4772 | | |
| **CT-FUN-29** (RF06 · Média) | `-3.5 0 2.25 10 7.75` | Populacional e Amostral | Média 3.3000 · Mediana 2.2500 · sem moda · σ² 24.5850 · σ 4.9583 · s 5.5436 | | |
| **CT-FUN-30** (RF06, RNF04 · Alta) | `1 3 5 7 9` e depois `2 4 4 4 5 5 7 9` | D11: Amostral e Populacional; D01: Amostral | D11: s 3.1623 e σ 2.8284 · D01: s² 4.5714 · todos com pelo menos 4 casas | | |
| **CT-FUN-31** (RF06, RNF04 · Média) | `-3.5 0 2.25 10 7.75` | Amostral | s² 30.7312 (30.7313 é desvio em relação à NBR 5891) | | |

"Sem moda" vale também para "Amodal" ou texto equivalente; anote o texto exato que aparecer.

### CT-FUN-32 – Fórmula exibida para cada resultado (RF07 · Alta)
1. Com `2 4 4 4 5 5 7 9`, abra **Dados Populacionais**.
2. Para cada medida (média, mediana, moda, variância, desvio padrão), procure a fórmula correspondente. 📸 Capture a tela inteira.

| Medida | Fórmula visível? | Legível? |
|---|---|---|
| Média | | |
| Mediana | | |
| Moda | | |
| Variância | | |
| Desvio padrão | | |

**Esperado:** as cinco medidas têm fórmula acessível e legível. Status: ______

### CT-FUN-33 – Coerência entre fórmula e cálculo (RF07, RF06 · Alta)
1. Com `1 3 5 7 9`, abra **Dados Populacionais** e leia a fórmula da variância.
2. Substitua os valores à mão: Σ(xᵢ − 5)² = 16 + 4 + 0 + 4 + 16 = 40; 40 ÷ 5 = 8. Compare com o valor exibido. 📸 Capture.
3. Ligue o interruptor, abra **Dados Amostrais** e faça o mesmo: 40 ÷ 4 = 10. 📸 Capture.

**Esperado:** a fórmula populacional usa o divisor N e dá 8.0000; a amostral usa n − 1 e dá 10.0000; os dois coincidem com o que está exibido.
Obtido: ______ Status: ______

---

## 5 Plataforma (IT-10): só o caso do seu aparelho

| Caso | Quando executar |
|---|---|
| CT-FUN-34 | Seu aparelho é **Android 11** |
| CT-FUN-35 | Seu aparelho é **iOS 15**. Atenção: o app exige iOS 15.1 (DEF-07). Em 15.0 ele não instala; anote isso como resultado. |
| CT-FUN-36 | Seu aparelho tem a **versão mais recente** do Android ou do iOS (vale como uma das duas plataformas; a outra fica Bloqueada) |

Passos:
1. Abra o app no aparelho. Registre que ele rodou pelo Expo Go, e não por um pacote de teste instalado. 📸 Capture.
2. Acesse a Calculadora.
3. Importe `D02.csv`, abra **Dados Populacionais** e veja as fórmulas. 📸 Capture.

**Esperado:** execução sem falhas; média 50.5000 e σ² 833.2500. No CT-FUN-36, confira também que o seletor de arquivos e as permissões funcionam.
Obtido: ______ Status: ______

Os casos de plataforma que não correspondem ao seu aparelho continuam **Bloqueados**, com a justificativa "dispositivo indisponível".

---

## 6 Depois da execução

Me mande:
- a tabela de ambiente da seção 0;
- o "Obtido" e o "Status" de cada caso (pode ser foto deste roteiro preenchido ou texto);
- a confirmação de que as capturas estão em `evidencias/CT-FUN-xx/`.

Com isso eu atualizo o `diario-de-testes.csv`, o `resumo-execucao.md`, o `defeitos.md` e o `relatorio-final.md`. O ambiente passa a ser o seu aparelho. A execução por API continua citada como evidência complementar, e os CT-FUN-16 e 19 continuam como automáticos.
