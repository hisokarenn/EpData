# CT-FUN-03 – Rejeição de entrada manual não numérica

**Status:** Aprovado

**Ambiente:** Samsung Galaxy A51 · Android 13; Expo Go (SDK 54) · 2026-12-08, 15h00–19h30

**Resultado esperado:** Cada entrada (abc, 12a, 3..5, --7) rejeitada com mensagem; nenhum dataset criado; app não trava.

**Resultado obtido:** "Abc", "12a", "3..5" e "--7" rejeitados com "Erro de Formatação – A inserção aceita apenas números inteiros e decimais…"; nenhum dataset criado.

**Observações:** Execução complementar por API (2026-12-08 18:48): Aprovado; evidencias/CT-FUN-03/execucao-api-2026-12-08T18-48-13-616Z.json.

## Capturas

- [ct03/Screenshot_20261208_181611_Expo Go.jpg](https://drive.google.com/file/d/10RmRPMKS2vI76Pf6dmuE97hzIMkROb9d/view) – Entrada "Abc": "Erro de Formatação – A inserção aceita apenas números inteiros e decimais…"
- [ct03/Screenshot_20261208_181628_Expo Go.jpg](https://drive.google.com/file/d/1PTKFC1r5bxEL6DkKpNc3Mw9MU5i51kEk/view) – Entrada "12a": mesma mensagem de Erro de Formatação
- [ct03/Screenshot_20261208_181638_Expo Go.jpg](https://drive.google.com/file/d/1mnCj_Rk1CDUok7tjIQdB33hOgfXYanyY/view) – Entrada "3..5": mesma mensagem de Erro de Formatação
- [ct03/Screenshot_20261208_181646_Expo Go.jpg](https://drive.google.com/file/d/1x9v6ZpYbZ5Dy24rPz2X3cbvO14exiFSs/view) – Entrada "--7": mesma mensagem de Erro de Formatação

## Registros locais (JSON)

- [execucao-api-2026-12-08T18-48-13-616Z.json](execucao-api-2026-12-08T18-48-13-616Z.json)
