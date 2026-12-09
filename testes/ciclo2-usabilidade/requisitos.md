**UNIVERSIDADE FEDERAL DO AMAZONAS**  
**INSTITUTO DE CIÊNCIAS EXATAS E TECNOLOGIA - ICET**  

**AILA KAROLINE SANTANA MOREIRA**  
**GUSTAVO DE OLIVEIRA PENA**  
**KAREN VITÓRIA RODRIGUES PEREIRA**  

# EpData - Documento de Requisitos
**Recorte da Calculadora Estatística para o Plano de Teste**

*Trabalho realizado para obtenção de nota referente ao $6^{\circ}$ período do Curso de Bacharelado em Engenharia de Software, do Instituto de Ciências Exatas e Tecnologia - ICET, na disciplina Teste, Verificação e Validação de Software.*  
**Prof.:** Carlos Alberto da Costa Barata  
**Local:** ITACOATIARA – AM  
**Ano:** 2026  

---

## HISTÓRICO DE REVISÕES

| Data | Versão | Descrição | Autores |
| :--- | :---: | :--- | :--- |
| Entrega original (2026) | 1.0 | Backlog completo (RF01 a RF11, RNF01 a RNF07, RN01 a RN07). | Aila Moreira, Gustavo Pena, Karen Pereira |
| 03/09/2026 | 1.1 | Recorte do escopo do Plano de Teste (somente itens testados), esclarecimentos de populacional x amostral, correção da contradição entre RF04 e RN03 e revisão textual. Ver seção 7. | Aila Moreira, Gustavo Pena, Karen Pereira |
| 04/09/2026 | 1.2 | Reorganização da Contextualização do Projeto (descrição do sistema e definições) e detalhamento do recorte de escopo (itens dentro e fora do escopo). | Aila Moreira, Gustavo Pena, Karen Pereira |
| 04/09/2026 | 1.3 | Estruturação do Levantamento de Requisitos: estudo do domínio, definição da arquitetura e tecnologias, visão geral do produto e fluxo geral do recorte. | Aila Moreira, Gustavo Pena, Karen Pereira |
| 07/09/2026 | 1.4 | Consolidação da Especificação de Requisitos de Sistema (RF, RNF e RN) e mapeamento das decisões a confirmar com o Product Owner. | Aila Moreira, Gustavo Pena, Karen Pereira |
| 27/11/2026 | 1.5 | Início das correções de novembro: revisão dos esclarecimentos populacionais/amostrais, alinhamento da arquitetura e tecnologias e atualização do Product Backlog. | Aila Moreira, Gustavo Pena, Karen Pereira |
| 27/11/2026 | 1.6 | Refinamento das decisões pendentes com o Product Owner, atualização do fluxo geral do recorte e registro detalhado dos ajustes em relação à versão 1.0. | Aila Moreira, Gustavo Pena, Karen Pereira |
| 28/11/2026 | 1.7 | Revisão final de consistência entre seções, padronização das definições e da nomenclatura, atualização das referências e fechamento do documento. | Aila Moreira, Gustavo Pena, Karen Pereira |

## IDENTIFICAÇÃO DO DOCUMENTO

| Campo | Informação |
| :--- | :--- |
| **Código** | EPD-REQ-001 |
| **Projeto** | EpData - Aplicativo Móvel para Análise de Estatística Descritiva (AGK Solutions), versão 1.0 do sistema |
| **Documento relacionado** | EPD-PT-001 - Plano de Teste de Software (Trabalho 1), versão 2.0 |

---

## SUMÁRIO

* [1 CONTEXTUALIZAÇÃO DO PROJETO](#1-contextualização-do-projeto)
  * [1.1 Descrição do sistema](#11-descrição-do-sistema)
* [2 DEFINIÇÕES](#2-definições)
* [3 ESCOPO DO DOCUMENTO E RECORTE DO PLANO DE TESTE](#3-escopo-do-documento-e-recorte-do-plano-de-teste)
  * [3.1 Itens dentro do escopo](#31-itens-dentro-do-escopo)
  * [3.2 Itens fora do escopo](#32-itens-fora-do-escopo)
  * [3.3 Esclarecimentos sobre cálculos populacionais e amostrais](#33-esclarecimentos-sobre-cálculos-populacionais-e-amostrais)
* [4 LEVANTAMENTO DE REQUISITOS](#4-levantamento-de-requisitos)
  * [4.1 Estudo do domínio](#41-estudo-do-domínio)
  * [4.2 Definição da arquitetura e das tecnologias](#42-definição-da-arquitetura-e-das-tecnologias)
  * [4.3 Visão geral do produto](#43-visão-geral-do-produto)
  * [4.4 Fluxo geral do recorte](#44-fluxo-geral-do-recorte)
* [5 ESPECIFICAÇÃO DE REQUISITOS DE SISTEMA - PRODUCT BACKLOG](#5-especificação-de-requisitos-de-sistema---product-backlog)
  * [5.1 Requisitos funcionais (RF)](#51-requisitos-funcionais-rf)
  * [5.2 Requisitos não funcionais (RNF)](#52-requisitos-não-funcionais-rnf)
  * [5.3 Regras de negócio (RN)](#53-regras-de-negócio-rn)
* [6 DECISÕES DE ESPECIFICAÇÃO A CONFIRMAR COM O PRODUCT OWNER](#6-decisões-de-especificação-a-confirmar-com-o-product-owner)
* [7 REGISTRO DE AJUSTES EM RELAÇÃO À VERSÃO 1.0](#7-registro-de-ajustes-em-relação-à-versão-10)
* [REFERÊNCIAS](#referências)

---

## 1 CONTEXTUALIZAÇÃO DO PROJETO

| Atributo | Detalhe |
| :--- | :--- |
| **Nome do projeto** | EpData - Aplicativo Móvel para Análise de Estatística Descritiva |
| **Empresa** | AGK Solutions |
| **Versão do sistema** | 1.0 |
| **Início do projeto de teste** | 27/08/2026 (execução dos ciclos a partir de 30/09/2026) |
| **Entrega prevista** | 03/12/2026 |

### 1.1 Descrição do sistema

O EpData é um aplicativo móvel que tem como objetivo auxiliar a comunidade acadêmica e profissionais que precisam analisar dados, identificar tendências ou apoiar decisões com base em cálculos de Probabilidade e Estatística. O sistema é voltado à educação: além de executar os cálculos, oferece uma calculadora estatística específica para esse fim.

Em geral, a análise de grandes volumes de dados armazenados em arquivos `.csv` ou `.xlsx` exige o uso de linguagens de programação. A proposta do EpData é atender pessoas que não possuem esse conhecimento e dispõem de pouco tempo para a análise. Entretanto, o módulo de Calculadora Estatística apresentou problemas de usabilidade e precisa passar por uma bateria de testes funcionais, de usabilidade, de integração e de regressão.

---

## 2 DEFINIÇÕES

| Termo | Definição |
| :--- | :--- |
| **EpData** | Aplicativo móvel voltado à comunidade acadêmica e a profissionais, que permite realizar cálculos de Estatística Descritiva e aprender sobre o tema sem exigir conhecimento em linguagens de programação. |
| **RF (Requisito Funcional)** | Funcionalidade que o sistema deve executar. |
| **RNF (Requisito Não Funcional)** | Restrição técnica ou de qualidade que o sistema deve atender (usabilidade, desempenho, segurança, confiabilidade, compatibilidade). |
| **RN (Regra de Negócio)** | Lógica de operação que rege o comportamento do sistema, independentemente da interface. |
| **Dataset** | Conjunto de dados brutos, inserido manualmente ou importado de arquivo `.csv` ou `.xlsx`, usado como base dos cálculos. |
| **Registro** | Cada valor (linha) do dataset. Valores iguais em registros diferentes são registros distintos. |
| **Estatística Descritiva** | Conjunto de técnicas (média, mediana, moda, variância, desvio padrão, entre outras) usadas para resumir e descrever um conjunto de dados. |
| **População e amostra** | Neste documento, "população" é o dataset completo e "amostra" é o subconjunto extraído conforme o RF04. |
| **Amostragem Aleatória Simples** | Técnica de extração em que todos os registros da população têm a mesma probabilidade de seleção. |
| **Amostragem sem reposição** | Cada registro pode ser selecionado no máximo uma vez na mesma amostra. |
| **MVC (Model-View-Controller)** | Padrão arquitetural usado no servidor do EpData, que separa dados, lógica de negócio e controle das requisições. |

*Fonte: adaptado do documento original dos autores (2026).*

---

## 3 ESCOPO DO DOCUMENTO E RECORTE DO PLANO DE TESTE

Este documento contém somente os requisitos funcionais, não funcionais e regras de negócio que integram o escopo do Plano de Teste (EPD-PT-001): os requisitos da Calculadora Estatística. Os demais itens do backlog original foram retirados da especificação (seção 5) e estão listados na seção 3.2 apenas para que a rastreabilidade com o backlog completo seja preservada. Os identificadores originais foram mantidos, por isso a numeração apresenta lacunas intencionais.

### 3.1 Itens dentro do escopo

**Quadro 1 - Requisitos dentro do escopo do Plano de Teste (15 itens)**

| ID | Descrição resumida | Tipo |
| :--- | :--- | :--- |
| **RF01** | Inserção manual de dados | Funcional |
| **RF02** | Upload e leitura de `.csv`/`.xlsx` | Funcional |
| **RF03** | Aceitar apenas bases tratadas (verificação no upload) | Funcional |
| **RF04** | Extração de amostra aleatória simples sem reposição | Funcional |
| **RF05** | Menu central (acesso à Calculadora) | Funcional |
| **RF06** | Cálculos de estatística descritiva | Funcional |
| **RF07** | Apresentação das fórmulas | Funcional |
| **RNF01** | Usabilidade - responsividade | Não funcional |
| **RNF02** | Desempenho - 5 MB em até 2 min, sem bloquear o servidor | Não funcional |
| **RNF03** | Segurança - volatilidade dos dados | Não funcional |
| **RNF04** | Confiabilidade - 4 casas decimais e arredondamento ABNT | Não funcional |
| **RNF06** | Compatibilidade - Android 11+ e iOS 15+ | Não funcional |
| **RN01** | Ao menos uma coluna/lista estritamente numérica | Regra de negócio |
| **RN02** | Rejeitar nulos, vazios e não numéricos | Regra de negócio |
| **RN03** | Amostragem aleatória simples de 25% do dataset | Regra de negócio |

*Fonte: Elaborado pelos autores (2026).*

**Resumo:** 7 RF (RF01 a RF07), 5 RNF (RNF01, RNF02, RNF03, RNF04 e RNF06) e 3 RN (RN01, RN02 e RN03).

### 3.2 Itens fora do escopo

**Quadro 2 - Itens do backlog original excluídos do escopo (10 itens, somente informativo)**

| ID | Descrição resumida | Justificativa da exclusão |
| :--- | :--- | :--- |
| **RF08** | Representações visuais (histogramas, gráficos de dispersão) | Gráficos pertencem ao módulo de visualização, que não integra a Calculadora Estatística avaliada neste ciclo. |
| **RF09** | Download de gráficos (PNG/JPG/PDF) | Exportação de gráficos depende do RF08 (fora do escopo). |
| **RF10** | Seção de aprendizado (base teórica) | Módulo de aprendizado (videoaulas e apostilas) é independente da Calculadora e não faz parte do problema de usabilidade reportado. |
| **RF11** | Assistente virtual (chatbot de IA) | Assistente virtual (IA, Gemini 2.5 Flash) depende de serviço externo em plano gratuito; será tratado em ciclo de testes próprio. |
| **RNF05** | Disponibilidade do assistente de IA (90%) | Aplica-se exclusivamente ao assistente virtual (RF11). |
| **RNF07** | Resolução mínima de 300 DPI nos gráficos exportados | Aplica-se exclusivamente à exportação de gráficos (RF08 e RF09). |
| **RN04** | Apostila disponível offline | Aplica-se à apostila do módulo de aprendizado (RF10). |
| **RN05** | System Prompt restritivo do assistente | Aplica-se ao assistente virtual (RF11). |
| **RN06** | Habilitação do download após gerar gráfico | Aplica-se ao download de gráficos (RF09). |
| **RN07** | Diagrama de ramos e folhas limitado a 20 elementos | Aplica-se ao diagrama de ramos e folhas, representação visual do RF08. |

*Fonte: Elaborado pelos autores (2026).*

O assistente virtual (RF11, RNF05 e RN05) está fora do escopo de forma consistente neste documento e no Plano de Teste. A dependência do modelo Gemini 2.5 Flash, citada na arquitetura, é apenas informativa.

### 3.3 Esclarecimentos sobre cálculos populacionais e amostrais

O plano anterior citava os "Módulos de Cálculos Populacionais e Amostrais", expressão que não constava do backlog. Para eliminar a divergência, adota-se a seguinte correspondência, que passa a valer em todos os documentos do projeto de teste:

* **Cálculos populacionais:** as medidas do RF06 (e as fórmulas do RF07) aplicadas ao dataset completo, tratado como população. Variância e desvio padrão usam o divisor $N$.
* **Cálculos amostrais:** a extração da amostra (RF04 e RN03) seguida das medidas do RF06 (e das fórmulas do RF07) aplicadas à amostra. Variância e desvio padrão usam o divisor $n-1$.

> **Observação:** o divisor de cada medida é uma decisão de especificação da versão 1.1 e deve ser confirmado pelo Product Owner (ver seção 6).

---

## 4 LEVANTAMENTO DE REQUISITOS

Para a realização desta etapa, foram desenvolvidas as atividades descritas a seguir, com base na proposta do curso de Engenharia de Software e no conhecimento prévio de Estatística e Probabilidade da equipe.

### 4.1 Estudo do domínio

A equipe, formada por estudantes de Engenharia de Software com vivência na disciplina de Probabilidade e Estatística, identificou a dificuldade de colegas e profissionais sem conhecimento em programação para realizar análises estatísticas de forma simples e didática. Essas análises geralmente dependem de linguagens como Python ou R para o tratamento de arquivos `.csv` e `.xlsx`.

### 4.2 Definição da arquitetura e das tecnologias

Em paralelo ao levantamento de requisitos, a equipe definiu a arquitetura cliente-servidor do sistema, organizada segundo o padrão MVC. O cliente móvel utiliza React Native e o servidor utiliza Node.js. A arquitetura orientou a viabilidade técnica dos requisitos levantados. O componente de assistente virtual, baseado em modelo de linguagem, não integra o recorte deste documento.

### 4.3 Visão geral do produto

Esta seção fornece uma visão de nível superior dos recursos e das interfaces do recorte especificado. O EpData tem como objetivo auxiliar a comunidade acadêmica e profissionais em análises de dados com base em Probabilidade e Estatística. No recorte deste documento, o usuário insere ou importa um conjunto de dados, valida-o, calcula medidas de estatística descritiva sobre o conjunto completo ou sobre uma amostra e consulta as fórmulas aplicadas, tudo a partir de um menu central, em celular ou tablet, sem precisar programar.

### 4.4 Fluxo geral do recorte

| Etapa | Descrição | Requisitos |
| :--- | :--- | :--- |
| **1. Acesso** | O usuário acessa a Calculadora Estatística pelo menu central. | RF05 |
| **2. Dados** | O usuário insere os valores manualmente ou importa um arquivo `.csv`/`.xlsx`. | RF01, RF02 |
| **3. Validação** | O sistema verifica se o conjunto é numérico e tratado, rejeitando-o em caso contrário. | RF03, RN01, RN02 |
| **4. Amostragem (opcional)** | O usuário extrai uma amostra aleatória simples, sem reposição, de 25% do dataset. | RF04, RN03 |
| **5. Cálculos** | O sistema calcula as medidas sobre o dataset completo ou sobre a amostra. | RF06, RNF04 |
| **6. Fórmulas** | O sistema apresenta a fórmula de cada resultado. | RF07 |

*Fonte: Elaborado pelos autores (2026).*

---

## 5 ESPECIFICAÇÃO DE REQUISITOS DE SISTEMA - PRODUCT BACKLOG

### 5.1 Requisitos funcionais (RF)

**Quadro 3 - Requisitos funcionais dentro do escopo**

| ID | Descrição |
| :--- | :--- |
| **RF01** | O sistema deve permitir a inserção manual de dados brutos. |
| **RF02** | O sistema deve permitir o upload e a leitura de arquivos nos formatos `.csv` e `.xlsx`. |
| **RF03** | O sistema deve aceitar apenas bases já tratadas, realizando uma verificação no momento do upload do arquivo. |
| **RF04** | O sistema deve permitir a extração de uma amostra aleatória simples, sem reposição, a partir do dataset fornecido, de modo que nenhum registro do dataset seja selecionado mais de uma vez. |
| **RF05** | O sistema deve possuir um menu central que segregue as funcionalidades de cálculo, módulos de aprendizado e assistente virtual. *(Recorte do plano de testes: apenas o acesso à Calculadora Estatística.)* |
| **RF06** | O sistema deve realizar cálculos de estatística descritiva (média, mediana, moda, variância, desvio padrão, etc.) em uma interface dedicada, tanto sobre o dataset completo (cálculos populacionais) quanto sobre a amostra extraída conforme o RF04 (cálculos amostrais). |
| **RF07** | O sistema deve apresentar as fórmulas utilizadas para cada resultado estatístico gerado. |

*Fonte: Elaborado pelos autores (2026).*

### 5.2 Requisitos não funcionais (RNF)

**Quadro 4 - Requisitos não funcionais dentro do escopo**

| ID | Categoria | Descrição | RF relacionado |
| :--- | :--- | :--- | :--- |
| **RNF01** | Usabilidade | O sistema deve ser responsivo, utilizando layouts adaptáveis para diferentes densidades de pixels e tamanhos de tela (celular e tablet). | RF05; telas dos módulos de entrada de dados (RF01, RF02) e de cálculo (RF06) |
| **RNF02** | Desempenho | O processamento de arquivos de até 5 MB não deve exceder o tempo de resposta de 2 minutos para a exibição dos resultados estatísticos iniciais. Para suportar essa carga, o sistema deve garantir que as operações de leitura e de cálculo matemático intensivo não bloqueiem a thread principal do servidor, mantendo a responsividade para outras requisições simultâneas. | RF02, RF06 |
| **RNF03** | Segurança | Os dados importados ou inseridos não devem ser persistidos no servidor após o encerramento da sessão de rede (volatilidade de dados), garantindo a privacidade do usuário. | RF01, RF02 |
| **RNF04** | Confiabilidade | Os cálculos matemáticos devem apresentar precisão de, no mínimo, 4 casas decimais e seguir as regras de arredondamento da ABNT (NBR 5891). | RF06 |
| **RNF06** | Compatibilidade | O aplicativo deve ser desenvolvido no framework React Native, garantindo execução nativa nos sistemas operacionais Android (versão 11 ou superior) e iOS (versão 15 ou superior). | RF01 a RF07 |

*Fonte: Elaborado pelos autores (2026).*

### 5.3 Regras de negócio (RN)

**Quadro 5 - Regras de negócio dentro do escopo**

| ID | Descrição |
| :--- | :--- |
| **RN01** | Somente serão processados arquivos (`.csv` e `.xlsx`) ou entradas manuais que contenham, no mínimo, uma coluna ou lista de valores estritamente numéricos. |
| **RN02** | Para cumprir o RF03, o sistema deve rejeitar o upload de arquivos que apresentem valores nulos (`NaN`), células vazias ou caracteres não numéricos em colunas de cálculo. |
| **RN03** | Na extração de amostras, o sistema deve aplicar a Amostragem Aleatória Simples, na qual todos os registros da população têm a mesma probabilidade de serem escolhidos. O tamanho da amostra deve corresponder a 25% do total de registros do dataset completo, arredondado para cima ($n = \lceil 0,25 \times N \rceil$, com $n \ge 1$). |

*Fonte: Elaborado pelos autores (2026).*

---

## 6 DECISÕES DE ESPECIFICAÇÃO A CONFIRMAR COM O PRODUCT OWNER

As decisões abaixo foram tomadas nesta versão para resolver contradições e ambiguidades. Elas são premissas de trabalho da equipe de teste e precisam de confirmação do Product Owner.

| N° | Tema | Decisão adotada |
| :---: | :--- | :--- |
| **1** | Amostragem: RF04 × RN03 | O RF04 falava em "valores distintos" e a RN03 em "exatamente 25% do dataset", o que é contraditório quando há valores repetidos. Adotou-se amostragem aleatória simples sem reposição de registros: nenhum registro é escolhido duas vezes, mas valores iguais em registros diferentes são mantidos. Não há deduplicação do dataset. |
| **2** | Tamanho da amostra | A regra de 25% não definia o arredondamento. Adotou-se $n = \lceil 0,25 \times N \rceil$, com $n \ge 1$. Exemplos: $N = 100 \rightarrow 25$; $N = 10 \rightarrow 3$; $N = 1 \rightarrow 1$. |
| **3** | Cálculos populacionais e amostrais | População é o dataset completo (divisor $N$); amostra é o subconjunto do RF04 (divisor $n-1$). Ver seção 3.3. |
| **4** | Arredondamento (RNF04) | A referência genérica à ABNT foi substituída pela NBR 5891 (regras de arredondamento na numeração decimal), aplicada ao valor exibido, com no mínimo 4 casas decimais. |
| **5** | RNF01 | Os RF relacionados passaram a ser RF05 e as telas de entrada de dados e de cálculo, únicas existentes no recorte. |
| **6** | RNF06 | O RF relacionado "Todos" passou a ser RF01 a RF07, os requisitos funcionais do recorte. |

*Fonte: Elaborado pelos autores (2026).*

---

## 7 REGISTRO DE AJUSTES EM RELAÇÃO À VERSÃO 1.0

| Item | Ajuste realizado | Motivo |
| :--- | :--- | :--- |
| **Escopo** | Retirados RF08 a RF11, RNF05, RNF07 e RN04 a RN07; incluída a seção 3 com o recorte. | Divergência entre o plano de testes e o backlog; o recorte exato não estava claro. |
| **RF04 e RN03** | Reescritos conforme a decisão 1 e a decisão 2 da seção 6. | Regras ambíguas e contraditórias (valores distintos × 25% do dataset). |
| **RF06** | Incluída a distinção entre dataset completo e amostra. | Eliminar a referência a "módulos populacional e amostral" inexistentes no backlog. |
| **RNF04** | Citada a NBR 5891. | A referência "normas da ABNT" era imprecisa e não testável. |
| **RNF01 e RNF06** | Ajustada a coluna "RF relacionado". | Remover referências a RF fora do escopo (RF10, RF11). |
| **Texto** | Revisão ortográfica e de concordância; remoção da definição de Assistente Virtual. | Correção de erros apontados na avaliação. |

*Fonte: Elaborado pelos autores (2026).*

---

## REFERÊNCIAS

* ABNT. **NBR 5891:2014**: regras de arredondamento na numeração decimal. Rio de Janeiro: ABNT, 2014.
* ABNT. **NBR 14724:2024**: informação e documentação: trabalhos acadêmicos: apresentação. Rio de Janeiro: ABNT, 2024.
* IEEE. **IEEE Std 830-1998**: IEEE recommended practice for software requirements specifications. New York: IEEE, 1998.
* ISO; IEC; IEEE. **ISO/IEC/IEEE 29148:2018**: systems and software engineering: life cycle processes: requirements engineering. Geneva: ISO, 2018.
* SENAI CIMATEC. **Plano Teste Software**: modelo de documento (`Plano TesteSoftware.doc`). Salvador: SENAI CIMATEC, [s.d.]. Modelo fornecido na disciplina.
* SOMMERVILLE, I. **Engenharia de software**. 10. ed. São Paulo: Pearson, 2018.
```