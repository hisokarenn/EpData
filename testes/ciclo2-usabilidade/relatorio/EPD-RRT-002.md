# Relatório de Resumo de Testes — Ciclo 2 (Usabilidade)

**Projeto:** EpData  
**Identificador:** EPD-RRT-002  
**Plano:** EPD-PT-001 v2.0  
**Versão do aplicativo declarada nos arquivos:** 1.0.0  
**Data deste relatório:** 09/12/2026  

## 1. Objetivo e escopo

Consolidar os registros de usabilidade CT-USA-01 a CT-USA-11 a partir dos roteiros e arquivos existentes em `testes/ciclo2-usabilidade/evidencias`. O ciclo cobre responsividade, rotação, escala de fonte, tarefas com usuários, SUS, heurísticas, mensagens de validação, feedback de processamento e acessibilidade.

## 2. Ambiente e limitações do registro

- **Aplicativo:** acesso pelo Expo Go.
- **Plataforma observada:** Android. Samsung A15 e Oppo A5, android 16, dimensão em dp, 360 × 640 dp e 412 × 915 dp.
- **Build:**`frontend/app.json` apresenta a versão `1.0.0`.
- **Limitação:** capturas de tela e vídeos comprovam os fluxos.

## 3. Resumo da execução

| Status | Quantidade | Casos |
|---|---:|---|
| Aprovado | 9 | CT-USA-01, CT-USA-02, CT-USA-03, CT-USA-05, CT-USA-06, CT-USA-07, CT-USA-08, CT-USA-09, CT-USA-10 |
| Reprovado | 2 | CT-USA-04, CT-USA-11 |
| Bloqueado | 0 | — |
| **Total** | **11** | |


## 4. Resultados por caso

| Caso | Requisitos | Prioridade | Status | Resultado e evidência | Defeito |
|---|---|---|---|---|---|
| CT-USA-01 | RNF01, RF05, RF06 | Alta | Aprovado | Capturas do conjunto de telas em aparelho identificado pela pasta como tela menor; sem corte horizontal ou sobreposição evidente nas telas registradas. | — |
| CT-USA-02 | RNF01, RF05 | Baixa | Aprovado | Capturas do conjunto de telas em aparelho identificado pela pasta como tela maior; alinhamento e legibilidade preservados nas telas registradas. | — |
| CT-USA-03 | RNF01, RF05, RF06 | Alta | Aprovado | Avaliação registrada pelo executor: tablet emulado com bom funcionamento, sem quebras de texto e resultados bem apresentados. | — |
| CT-USA-04 | RNF01, RF01 | Média | Reprovado | O app não aceita paisagem; `frontend/app.json` fixa `orientation: "portrait"`. Vídeo e captura do arquivo de configuração em `evidencias/ct-usa-04/`. | DEF-09 |
| CT-USA-05 | RNF01 | Média | Aprovado | Avaliação registrada pelo executor: fonte 1,3× com exibição grande e escala menor no mesmo dispositivo tiveram bons resultados. Não há captura das configurações do Android. | — |
| CT-USA-06 | RNF01, RF01, RF02, RF04, RF07 | Alta | Aprovado | 19/20 tarefas sem ajuda e nenhuma fora da meta. | — |
| CT-USA-07 | RNF01 | Alta | Aprovado | média SUS 73,5. | — |
| CT-USA-08 | RNF01, RF05 | Alta | Aprovado | Possui formulários de três avaliadores e com consolidação das heurísticas. | — |
| CT-USA-09 | RNF01, RF03, RN01, RN02 | Alta | Aprovado | Avaliação registrada pelo executor: mensagens consideradas adequadas; `AxiosError 422` identificado como overlay do Expo Go. | — |
| CT-USA-10 | RNF01, RF02, RNF02 | Média | Aprovado | Avaliação registrada pelo executor: carregamento completo do CSV em 15 s e sem envio duplicado. O texto do registro não isola o tempo até o indicador de progresso; há vídeos do processamento e toque duplo. | — |
| CT-USA-11 | RNF01 | Baixa | Reprovado | Scanner registrou alvos de 44 dp e 40 × 41 dp e contraste entre 2,41:1 e 4,28:1, abaixo dos limites esperados para os elementos indicados. Relatórios `report1.txt` a `report4.txt`. | DEF-10 |

## 5. Defeitos registrados

### DEF-09 — Orientação fixa em retrato

- **Severidade:** S3 – média.
- **Requisito relacionado:** RNF01, RF01.
- **Caso:** CT-USA-04.
- **Descrição:** ao girar o dispositivo, o aplicativo permanece em retrato. A configuração Expo declara `orientation: "portrait"`, impedindo verificar o layout reorganizado em paisagem esperado pelo caso.
- **Reprodução:** abrir o app no Android, exibir os dados/resultados e girar o dispositivo para paisagem.
- **Evidência:** `evidencias/ct-usa-04/rotacao video.mp4`, `evidencias/ct-usa-04/appjson.png`.
- **Situação:** Novo; requer correção ou decisão de produto sobre suporte a paisagem.

### DEF-10 — Alvos de toque e contraste abaixo das referências

- **Severidade:** S3 – média.
- **Requisito relacionado:** RNF01.
- **Caso:** CT-USA-11.
- **Descrição:** o Accessibility Scanner sinalizou alvos de 44 dp e 40 × 41 dp, além de razões de contraste entre 2,41:1 e 4,28:1 em textos/elementos da interface. Os valores ficam abaixo de 48 dp e, para texto normal, de 4,5:1 definidos no roteiro.
- **Reprodução:** executar o Accessibility Scanner nas telas registradas e consultar os relatórios anexos.
- **Evidência:** `evidencias/ct-usa-11/report1.txt` a `report4.txt`, `screen1.png` a `screen4.png`.
- **Situação:** Novo; revisar tamanho mínimo dos alvos e cores de primeiro plano/fundo e repetir as medições.

## 6. Conclusão

Os roteiros registram nove casos aprovados e dois reprovados.

## 8. Artefatos relacionados

- Roteiros preenchidos: `../roteiros/CT-USA-01.md` a `CT-USA-11.md`.
- Diário de testes: `../resultados/diario-de-testes.csv`.
- Dados: `../resultados/participantes.md`, `../resultados/tarefas-participantes.csv` e `../resultados/sus-respostas.csv`.
- Registro de defeitos: `../resultados/defeitos.md`.
- Resumo e pendências: `../resultados/resumo-execucao.md`.