# CT-FUN-17 – Tamanho da amostra: valores-limite de N

**Status:** Reprovado · **Defeito:** DEF-02, DEF-03

**Ambiente:** Samsung Galaxy A51 · Android 13; Expo Go (SDK 54) · 2026-12-08, 15h00–19h30

**Resultado esperado:** N = 1 → n = 1; N = 4 → 1; N = 5 → 2; N = 8 → 2; N = 10 → 3.

**Resultado obtido:** Com 1 valor inserido manualmente a tela mostra "amostra de 0 elementos (25% do total)" (esperado n = 1).

**Observações:** Execução complementar por API (2026-12-08 18:48): Reprovado; evidencias/CT-FUN-17/execucao-api-2026-12-08T18-48-13-718Z.json.

## Capturas

- [ct17/Screenshot_20261208_184620_Expo Go.jpg](https://drive.google.com/file/d/16g2KCrjLJSk4bYUaO5MBQu2cThZmR0Yp/view) – Dataset manual com 1 elemento, amostragem ligada: "Coleta ativa: Calculando sobre uma amostra de 0 elementos (25% do total)."

## Registros locais (JSON)

- [execucao-api-2026-12-08T18-48-13-718Z.json](execucao-api-2026-12-08T18-48-13-718Z.json)
