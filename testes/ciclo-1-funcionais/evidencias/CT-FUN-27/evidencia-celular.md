# CT-FUN-27 – Cálculos com um único valor (N = 1)

**Status:** Reprovado · **Defeito:** DEF-05, DEF-03

**Ambiente:** Samsung Galaxy A51 · Android 13; Expo Go (SDK 54) · 2026-12-08, 15h00–19h30

**Resultado esperado:** (AT-06) Populacional: média, mediana e moda 42, σ² e σ 0,0000. Amostral: s² e s "indisponível"; sem NaN/Infinity.

**Resultado obtido:** D17 (N = 1): média e mediana 42.0000, moda "Amodal" (esperado 42), σ² e σ 0.0000. Com a amostragem ligada a tela mostra "amostra de 0 elementos".

**Observações:** Execução complementar por API (2026-12-08 18:48): Reprovado; evidencias/CT-FUN-27/execucao-api-2026-12-08T18-48-13-832Z.json.

## Capturas

- [ct27/Screenshot_20261208_190054_Expo Go.jpg](https://drive.google.com/file/d/11LY6jsVVmeGIvSsGFAsWH816IlSWzscv/view) – População, D17 (N = 1): μ 42.0000; Mo Amodal (esperado 42); Md 42.0000; σ² 0.0000; σ 0.0000

## Registros locais (JSON)

- [execucao-api-2026-12-08T18-48-13-832Z.json](execucao-api-2026-12-08T18-48-13-832Z.json)
