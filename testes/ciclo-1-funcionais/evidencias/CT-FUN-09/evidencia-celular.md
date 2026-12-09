# CT-FUN-09 – Rejeição de arquivo com células vazias

**Status:** Reprovado · **Defeito:** DEF-01, DEF-04

**Ambiente:** Samsung Galaxy A51 · Android 13; Expo Go (SDK 54) · 2026-12-08, 15h00–19h30

**Resultado esperado:** Upload rejeitado integralmente com mensagem sobre células vazias; nenhum dataset carregado.

**Resultado obtido:** D04 rejeitado, mas com "Valor inválido encontrado: 'valores'" (cabeçalho), sem mensagem sobre células vazias.

**Observações:** Anotado como "aprovado" na execução manual. O arquivo foi de fato rejeitado, mas o resultado esperado exige mensagem sobre as células vazias, e a captura mostra a mensagem sobre o cabeçalho. Status final: Reprovado (DEF-01). Sem o cabeçalho o D04 é aceito com N = 97 (DEF-04, diagnóstico pela API). Execução complementar por API (2026-12-08 18:48): Reprovado; evidencias/CT-FUN-09/execucao-api-2026-12-08T18-48-13-657Z.json.

## Capturas

- [ct08/Screenshot_20261208_182851_Expo Go.jpg](https://drive.google.com/file/d/1mOl0O93PxlueAw3qjnmx_9dICldeiHOY/view) – Importação rejeitada: "Valor inválido encontrado: 'valores'" – a mensagem cita o cabeçalho, não as células vazias. Arquivada na pasta ct08; pela sequência de horários é a 1ª das três importações de D04, D05 e D06

## Registros locais (JSON)

- [execucao-api-2026-12-08T18-48-13-657Z.json](execucao-api-2026-12-08T18-48-13-657Z.json)
