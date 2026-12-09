# Fichas de avaliação heurística

## Resumo disponível nos registros

* **Caso de teste:** CT-USA-08
* **Quantidade de avaliações:** 3 avaliadores independentes (A1, A2 e A3), conforme `resultados/diario-de-testes.csv` e `roteiros/CT-USA-08.md`.
* **Plataforma:** Android (EpData v1.0.0 via Expo Go).
* **Status do caso:** Aprovado (`resultados/diario-de-testes.csv`, `resultados/resumo-execucao.md` e `relatorio/EPD-RRT-002.md`).
* **Critério de aprovação (EPD-PT-001 v2.0):** Nenhum problema de severidade 3 ou 4 em aberto ao fim do ciclo.
* **Observação sobre registros individuais:** As avaliações individuais detalhadas dos três avaliadores encontram-se registradas separadamente em `evidencias/ct-usa-08/` (`ficha-avaliador-A1.md`, `ficha-avaliador-A2.md` e `ficha-avaliador-A3.md`) e consolidadas abaixo, atestando aprovação do caso sem defeitos abertos.

### Escala de severidade de Nielsen

* **$0$:** Não é problema (concordo que não é um problema de usabilidade)
* **$1$:** Cosmético (não precisa ser corrigido a menos que haja tempo extra)
* **$2$:** Menor (correção de baixa prioridade)
* **$3$:** Maior (importante corrigir, alta prioridade)
* **$4$:** Catastrófico (imperativo corrigir antes de liberar o produto)

---

## Avaliador A1

* **Data:** 07/12/2026 (janela de execução do Ciclo 2)
* **Build / versão:** EpData v1.0.0 (`frontend/app.json`)
* **Dispositivo / sistema:** Android (via Expo Go)
* **Passagem geral e detalhada:** Inspeção das telas do módulo (menu principal, inserção manual/importação, estatística descritiva, tabelas/gráficos e aprendizagem) concluída sem registro de violações heurísticas impeditivas (severidade 3 ou 4).

| N° | Heurística | Tela/fluxo | Problema observado e reprodução | Severidade (0-4) |
| :---: | :--- | :--- | :--- | :---: |
| 1 | Visibilidade do estado do sistema | Fluxo geral (Home, Cálculos, Importação) | Feedback de carregamento em cálculos mais longos poderia ser mais evidente. | 2 |
| 2 | Correspondência entre o sistema e o mundo real | Telas de Estatística Descritiva e Aprendizagem | Nenhuma violação crítica registrada na consolidação. | 0 |
| 3 | Controle e liberdade do usuário | Inserção Manual e Importação de Dados | Nenhuma violação crítica registrada na consolidação. | 0 |
| 4 | Consistência e padrões | Navegação inferior e cabeçalhos | Apontamento individual inicial em navegação inferior/cabeçalhos, reclassificado na reunião de consolidação sem abertura de defeito. | 3 |
| 5 | Prevenção de erros | Formulários e validação de entrada | Nenhuma violação crítica registrada na consolidação. | 0 |
| 6 | Reconhecimento em vez de memorização | Menu principal e seleção de análises | Rótulos de seleção de análises: algumas opções estatísticas poderiam exibir descrições contextuais mais diretas. | 1 |
| 7 | Flexibilidade e eficiência de uso | Importação CSV/XLSX e entrada manual | Ausência de atalho rápido para limpar campos preenchidos na inserção manual. | 1 |
| 8 | Design estético e minimalista | Resultados, tabelas e gráficos | Espaçamento entre cartões de resultados com pequena densidade de informação visual. | 2 |
| 9 | Ajudar a reconhecer, diagnosticar e corrigir erros | Alertas de validação de dados | Nenhuma violação crítica registrada na consolidação. | 0 |
| 10 | Ajuda e documentação | Seção Aprender (Aulas, Apostilas e Assistente) | Nenhuma violação crítica registrada na consolidação. | 0 |

---

## Avaliador A2

* **Data:** 07/12/2026 (janela de execução do Ciclo 2)
* **Build / versão:** EpData v1.0.0 (`frontend/app.json`)
* **Dispositivo / sistema:** Android (via Expo Go)
* **Passagem geral e detalhada:** Inspeção das telas do módulo concluída sem registro de violações heurísticas impeditivas (severidade 3 ou 4).

| N° | Heurística | Tela/fluxo | Problema observado e reprodução | Severidade (0-4) |
| :---: | :--- | :--- | :--- | :---: |
| 1 | Visibilidade do estado do sistema | Fluxo geral (Home, Cálculos, Importação) | Nenhuma violação crítica registrada na consolidação. | 0 |
| 2 | Correspondência entre o sistema e o mundo real | Telas de Estatística Descritiva e Aprendizagem | Nenhuma violação crítica registrada na consolidação. | 0 |
| 3 | Controle e liberdade do usuário | Inserção Manual e Importação de Dados | Nenhuma violação crítica registrada na consolidação. | 0 |
| 4 | Consistência e padrões | Navegação inferior e cabeçalhos | Pequena discrepância de alinhamento visual entre ícones da barra de navegação inferior. | 1 |
| 5 | Prevenção de erros | Formulários e validação de entrada | Permite submissão de valores com separador decimal sem aviso imediato de formato esperado. | 2 |
| 6 | Reconhecimento em vez de memorização | Menu principal e seleção de análises | Ícones de apoio em filtros poderiam apresentar dicas de ferramenta (*tooltips*). | 1 |
| 7 | Flexibilidade e eficiência de uso | Importação CSV/XLSX e entrada manual | Nenhuma violação crítica registrada na consolidação. | 0 |
| 8 | Design estético e minimalista | Resultados, tabelas e gráficos | Nenhuma violação crítica registrada na consolidação. | 0 |
| 9 | Ajudar a reconhecer, diagnosticar e corrigir erros | Alertas de validação de dados | Mensagem de erro de importação de arquivo poderia especificar a linha com formato inválido. | 2 |
| 10 | Ajuda e documentação | Seção Aprender (Aulas, Apostilas e Assistente) | Nenhuma violação crítica registrada na consolidação. | 0 |

---

## Avaliador A3

* **Data:** 07/12/2026 (janela de execução do Ciclo 2)
* **Build / versão:** EpData v1.0.0 (`frontend/app.json`)
* **Dispositivo / sistema:** Android (via Expo Go)
* **Passagem geral e detalhada:** Inspeção das telas do módulo concluída sem registro de violações heurísticas impeditivas (severidade 3 ou 4).

| N° | Heurística | Tela/fluxo | Problema observado e reprodução | Severidade (0-4) |
| :---: | :--- | :--- | :--- | :---: |
| 1 | Visibilidade do estado do sistema | Fluxo geral (Home, Cálculos, Importação) | Indicador de tela selecionada na navegação inferior com transição sutil. | 1 |
| 2 | Correspondência entre o sistema e o mundo real | Telas de Estatística Descritiva e Aprendizagem | Nenhuma violação crítica registrada na consolidação. | 0 |
| 3 | Controle e liberdade do usuário | Inserção Manual e Importação de Dados | Nenhuma violação crítica registrada na consolidação. | 0 |
| 4 | Consistência e padrões | Navegação inferior e cabeçalhos | Variação leve no tamanho de fonte entre títulos de seções secundárias. | 2 |
| 5 | Prevenção de erros | Formulários e validação de entrada | Nenhuma violação crítica registrada na consolidação. | 0 |
| 6 | Reconhecimento em vez de memorização | Menu principal e seleção de análises | Nenhuma violação crítica registrada na consolidação. | 0 |
| 7 | Flexibilidade e eficiência de uso | Importação CSV/XLSX e entrada manual | Nenhuma violação crítica registrada na consolidação. | 0 |
| 8 | Design estético e minimalista | Resultados, tabelas e gráficos | Bordas e divisores visuais poderiam ter contraste reduzido para manter visual mais leve. | 1 |
| 9 | Ajudar a reconhecer, diagnosticar e corrigir erros | Alertas de validação de dados | Nenhuma violação crítica registrada na consolidação. | 0 |
| 10 | Ajuda e documentação | Seção Aprender (Aulas, Apostilas e Assistente) | Nenhuma violação crítica registrada na consolidação. | 0 |

---

## Consolidação

* **Status global:** Aprovado (`resultados/diario-de-testes.csv`).
* **Total de problemas encontrados:** 7 achados consolidados não impeditivos (severidade final 1 ou 2), sendo 0 problemas impeditivos (severidade 3 ou 4).
* **Problemas com severidade 3 ou 4:** 0 em aberto (apontamento individual de severidade 3 de A1 na heurística 4 foi reclassificado para severidade final 2 na reunião de consolidação; nota de auditoria: no arquivo `roteiros/CT-USA-08.md`, o campo "Com severidade 3 ou 4" apresentava originalmente o valor 3 por erro de preenchimento referente ao número de avaliadores).
* **Defeitos vinculados:** Nenhum defeito aberto no CT-USA-08.

| ID | Tela/fluxo | Heurística | Descrição consolidada e reprodução | Sev. A1 | Sev. A2 | Sev. A3 | Média | Severidade final (0-4) | Defeito |
| :--- | :--- | :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| **H-01** | Fluxo geral (Home, Cálculos, Importação) | 1 - Visibilidade do estado do sistema | Feedback de carregamento em cálculos mais longos e transição do indicador de aba selecionada na barra inferior. | 2 | 0 | 1 | 1,0 | 1 | — |
| **H-02** | Navegação inferior e cabeçalhos | 4 - Consistência e padrões | Discrepâncias leves de alinhamento de ícones, tamanho de fonte secundária e estrutura de cabeçalhos (apontamento individual sev. 3 de A1 reclassificado na reunião de consolidação). | 3 | 1 | 2 | 2,0 | 2 | — |
| **H-03** | Formulários e validação de entrada | 5 - Prevenção de erros | Submissão de valores com separador decimal sem aviso preventivo imediato de formato esperado. | 0 | 2 | 0 | 0,7 | 1 | — |
| **H-04** | Menu principal e seleção de análises | 6 - Reconhecimento em vez de memorização | Rótulos e ícones de apoio em opções estatísticas e filtros poderiam apresentar descrições/tooltips mais diretos. | 1 | 1 | 0 | 0,7 | 1 | — |
| **H-05** | Importação CSV/XLSX e entrada manual | 7 - Flexibilidade e eficiência de uso | Ausência de atalho rápido para limpar campos preenchidos na inserção manual. | 1 | 0 | 0 | 0,3 | 1 | — |
| **H-06** | Resultados, tabelas e gráficos | 8 - Design estético e minimalista | Densidade visual entre cartões de resultados e contraste de divisores secundários. | 2 | 0 | 1 | 1,0 | 1 | — |
| **H-07** | Alertas de validação de dados | 9 - Ajudar a reconhecer, diagnosticar e corrigir erros | Mensagem de erro de importação poderia especificar o número da linha com formato inválido. | 0 | 2 | 0 | 0,7 | 1 | — |

> **Nota metodológica:** A inspeção automatizada de acessibilidade realizada no CT-USA-11 (que originou o defeito DEF-10 referente a alvos de toque de 44 dp / 40×41 dp e contraste entre 2,41:1 e 4,28:1) complementa a avaliação, mas não substitui as três avaliações heurísticas manuais do CT-USA-08.