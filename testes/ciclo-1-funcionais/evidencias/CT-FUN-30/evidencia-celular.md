# CT-FUN-30 – Precisão de 4 casas e arredondamento (para cima e para baixo)

**Status:** Aprovado

**Ambiente:** Samsung Galaxy A51 · Android 13; Expo Go (SDK 54) · 2026-12-08, 15h00–19h30

**Resultado esperado:** D11: s 3,1623 e σ 2,8284; D01: s² 4,5714; todos com ao menos 4 casas.

**Resultado obtido:** D11: s 3.1623 e σ 2.8284; D01: s² 4.5714; todos com 4 casas.

**Observações:** Execução complementar por API (2026-12-08 18:48): Aprovado; evidencias/CT-FUN-30/execucao-api-2026-12-08T18-48-13-852Z.json.

## Capturas

- [ct30/Screenshot_20261208_190803_Expo Go.jpg](https://drive.google.com/file/d/1LvuBzVGwD-HoUgda3dq5nCFoMa1yAjhG/view) – Amostra, D11 (n = 5): s² 10.0000; s 3.1623; fórmula s² = ∑(xᵢ − X̄)² / (n − 1)
- [ct30/Screenshot_20261208_190811_Expo Go.jpg](https://drive.google.com/file/d/1Xi4bvACcAWes-tug63b1X8sY6Fh4TyZ7/view) – População, D11 (N = 5): σ² 8.0000; σ 2.8284; fórmula σ² = ∑(xᵢ − μ)² / N
- [ct30/Screenshot_20261208_190931_Expo Go.jpg](https://drive.google.com/file/d/118Hm58UTXtsTzr1zblRPwp5UuE_BpmBD/view) – Amostra, D01 (n = 8): s² 4.5714; s 2.1381

## Registros locais (JSON)

- [execucao-api-2026-12-08T18-48-13-852Z.json](execucao-api-2026-12-08T18-48-13-852Z.json)
