# CT-FUN-06 – Upload de arquivo CSV válido

**Status:** Reprovado · **Defeito:** DEF-01

**Ambiente:** Samsung Galaxy A51 · Android 13; Expo Go (SDK 54) · 2026-12-08, 15h00–19h30

**Resultado esperado:** Arquivo aceito sem erro; N = 100, valores de 1 a 100; cálculo e amostragem habilitados.

**Resultado obtido:** D02.csv rejeitado: "Erro no Upload – Base de dados não tratada detectada. Valor inválido encontrado: 'valores'". Retirando a linha "valores" o arquivo é aceito.

**Observações:** Execução complementar por API (2026-12-08 18:48): Reprovado; evidencias/CT-FUN-06/execucao-api-2026-12-08T18-48-13-634Z.json.

## Capturas

- [ct06/Screenshot_20261208_182439_Expo Go.jpg](https://drive.google.com/file/d/1DzkAkdZGYqTFRzaY4L69VxJunkusifQN/view) – Importar D02.csv: "Erro no Upload – Base de dados não tratada detectada. Valor inválido encontrado: 'valores'…"

## Registros locais (JSON)

- [execucao-api-2026-12-08T18-48-13-634Z.json](execucao-api-2026-12-08T18-48-13-634Z.json)
