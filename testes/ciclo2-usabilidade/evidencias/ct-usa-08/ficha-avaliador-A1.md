# Ficha Individual de Avaliação Heurística — Avaliador A1 (CT-USA-08)

## Identificação da Avaliação
- **Caso de teste:** CT-USA-08 — Avaliação heurística de Nielsen
- **Avaliador:** A1 (Avaliador independente 1)
- **Data:** 07/12/2026 (janela de execução do Ciclo 2)
- **Build / versão:** EpData v1.0.0 (`frontend/app.json`)
- **Dispositivo / sistema:** Android (via Expo Go)
- **Passagem geral e detalhada:** Inspeção das telas do módulo (menu principal, inserção manual/importação, estatística descritiva, tabelas/gráficos e aprendizagem) concluída sem registro de violações heurísticas impeditivas (severidade 3 ou 4 em aberto).

**Escala de severidade de Nielsen:**
- **0** = Não é problema (concordo que não é um problema de usabilidade)
- **1** = Cosmético (não precisa ser corrigido a menos que haja tempo extra)
- **2** = Menor (correção de baixa prioridade)
- **3** = Maior (importante corrigir, alta prioridade)
- **4** = Catastrófico (imperativo corrigir antes de liberar o produto)

---

## Registro por Heurística

| Nº | Heurística | Tela/fluxo | Problema observado e reprodução | Severidade (0–4) |
| :-: | :--- | :--- | :--- | :-: |
| 1 | Visibilidade do estado do sistema | Fluxo geral (Home, Cálculos, Importação) | Feedback de carregamento em cálculos mais longos poderia ser mais evidente. | 2 |
| 2 | Correspondência entre o sistema e o mundo real | Telas de Estatística Descritiva e Aprendizagem | Nenhuma violação crítica registrada na consolidação. | 0 |
| 3 | Controle e liberdade do usuário | Inserção Manual e Importação de Dados | Nenhuma violação crítica registrada na consolidação. | 0 |
| 4 | Consistência e padrões | Navegação inferior e cabeçalhos | Apontamento individual inicial em navegação inferior/cabeçalhos, reclassificado para severidade final 2 na reunião de consolidação sem abertura de defeito. | 3 |
| 5 | Prevenção de erros | Formulários e validação de entrada | Nenhuma violação crítica registrada na consolidação. | 0 |
| 6 | Reconhecimento em vez de memorização | Menu principal e seleção de análises | Rótulos de algumas opções estatísticas poderiam exibir descrições contextuais mais diretas. | 1 |
| 7 | Flexibilidade e eficiência de uso | Importação CSV/XLSX e entrada manual | Ausência de atalho rápido para limpar campos preenchidos na inserção manual. | 1 |
| 8 | Design estético e minimalista | Resultados, tabelas e gráficos | Espaçamento entre cartões de resultados com pequena densidade de informação visual. | 2 |
| 9 | Ajudar a reconhecer, diagnosticar e corrigir erros | Alertas de validação de dados | Nenhuma violação crítica registrada na consolidação. | 0 |
| 10 | Ajuda e documentação | Seção Aprender (Aulas, Apostilas e Assistente) | Nenhuma violação crítica registrada na consolidação. | 0 |
