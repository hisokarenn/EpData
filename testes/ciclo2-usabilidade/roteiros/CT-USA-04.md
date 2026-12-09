### CT-USA-04 – Rotação de tela sem perda de dados

* **Requisitos:** RNF01, RF01 · IT-09
* **Prioridade:** Média
* **Tipo:** Manual (baseado em experiência)
* **Plataforma:** Android.
* **Pré-condições:** D01 inserido manualmente e resultados exibidos.
* **Entradas:** `D01`

#### Passos
1. Girar de retrato para paisagem.
2. Conferir dataset e resultados.

#### Resultado Esperado
Dataset e resultados preservados; layout reorganizado sem sobreposição.

#### Registro
* **Resultado obtido:** O app permanece em retrato quando o aparelho é girado. A configuração `frontend/app.json` declara `orientation: "portrait"`; assim, a tela não reorganiza o conteúdo em paisagem conforme o esperado.
* **Status:** Reprovado.
* **Evidência:** `evidencias/ct-usa-04/rotacao video.mp4` e `evidencias/ct-usa-04/appjson.png`.
* **Defeito:** DEF-09 — orientação fixa em retrato (severidade S3 – média; impacto restrito ao uso em paisagem).
