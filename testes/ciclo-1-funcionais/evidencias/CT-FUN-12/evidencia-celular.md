# CT-FUN-12 – Rejeição de arquivo sem coluna numérica ou sem dados

**Status:** Aprovado

**Ambiente:** Samsung Galaxy A51 · Android 13; Expo Go (SDK 54) · 2026-12-08, 15h00–19h30

**Resultado esperado:** D07a, D07b e D07c rejeitados com mensagem apropriada; app não trava; nenhum dataset carregado.

**Resultado obtido:** D07a: "Valor inválido encontrado: 'nome'"; D07b: "A base enviada não possui dados suficientes para análise estatística."; D07c: "Base de dados não tratada detectada…"; app não travou, nenhum dataset carregado.

**Observações:** Execução complementar por API (2026-12-08 18:48): Aprovado; evidencias/CT-FUN-12/execucao-api-2026-12-08T18-48-13-682Z.json.

## Capturas

- [ct10/Screenshot_20261208_183145_Expo Go.jpg](https://drive.google.com/file/d/17MeNi80YKxQlGJDbKmY6ai1AnutO0Pib/view) – D07a (sem coluna numérica): "Valor inválido encontrado: 'nome'". Arquivada na pasta ct10; o conteúdo é o do D07a
- [ct12/Screenshot_20261208_183202_Expo Go.jpg](https://drive.google.com/file/d/1MkcIlIMsCsunJZJLXDwSMq0Tpal7G2xc/view) – D07b (vazio): "A base enviada não possui dados suficientes para análise estatística."
- [ct12/Screenshot_20261208_183216_Expo Go.jpg](https://drive.google.com/file/d/1rs2U3NhwhNmAQ6WdZc0924FQmtm5E5Ts/view) – D07c (só cabeçalho): "Base de dados não tratada detectada. Valor inválido encontrado: 'valores'"

## Registros locais (JSON)

- [execucao-api-2026-12-08T18-48-13-682Z.json](execucao-api-2026-12-08T18-48-13-682Z.json)
