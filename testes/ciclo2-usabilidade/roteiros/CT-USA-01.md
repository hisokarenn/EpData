### CT-USA-01 – Responsividade em smartphone de tela pequena

* **Requisitos:** RNF01, RF05, RF06 · IT-09
* **Prioridade:** Alta
* **Tipo:** Manual (inspeção visual)
* **Plataforma:** Tela ≈ 360 × 640 dp (emulador de tela pequena)
* **Pré-condições:** Emulador de tela pequena; dataset D01 carregado.
* **Entradas:** `D01 (2, 4, 4, 4, 5, 5, 7, 9)`

#### Passos
1. Percorrer as telas: menu central, entrada de dados, resultados e fórmulas, tirando um print de cada.
2. Verificar cortes, sobreposições e rolagem horizontal.
3. Acionar todos os botões visíveis em cada tela.

#### Resultado Esperado
Nenhum conteúdo cortado ou sobreposto; sem rolagem horizontal; todos os elementos interativos acessíveis; texto legível.

#### Registro
* **Resultado obtido:** As capturas mostram as telas de menu, entrada manual, análises e resultados percorridas no aparelho identificado pela pasta como tela menor. Nas telas registradas, os textos e controles permanecem legíveis e não há rolagem horizontal ou sobreposição evidente. A área de conteúdo usa rolagem vertical junto à navegação inferior fixa.
* **Status:** Aprovado.
* **Evidência:** `evidencias/ct-usa-01/tela menor do celular/capturas de tela/` (menu principal, inserção manual, estatística descritiva, tabelas e gráficos). As imagens foram registradas em resolução de captura 1080 × 2340 px.
* **Defeito:** Nenhum observado nas capturas. A ausência da densidade configurada limita a confirmação da dimensão exata de 360 × 640 dp.
