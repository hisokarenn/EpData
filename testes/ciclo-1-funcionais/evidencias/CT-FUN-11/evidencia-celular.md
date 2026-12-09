# CT-FUN-11 – Rejeição de arquivo com caracteres não numéricos

**Status:** Aprovado

**Ambiente:** Samsung Galaxy A51 · Android 13; Expo Go (SDK 54) · 2026-12-08, 15h00–19h30

**Resultado esperado:** Upload rejeitado com mensagem sobre valores não numéricos; nenhum dataset carregado.

**Resultado obtido:** Executado com o D06 sem a linha de cabeçalho "valores": o arquivo foi rejeitado por causa dos valores não numéricos (12a, abc, 1O0) e nenhum dataset foi carregado. Com o cabeçalho, o mesmo arquivo é rejeitado pelo cabeçalho (DEF-01).

**Observações:** Execução complementar por API (2026-12-08 18:48): Reprovado; evidencias/CT-FUN-11/execucao-api-2026-12-08T18-48-13-674Z.json. Divergência: o arquivo da massa tem a linha de cabeçalho "valores", que o app rejeita (DEF-01); o caso foi executado com essa linha removida, para verificar a validação dos valores inválidos (RN02).

## Capturas

- [ct09/Screenshot_20261208_183115_Expo Go.jpg](https://drive.google.com/file/d/12MMkJrbM-iomvunC1grDTzTRjIeog10R/view) – 1ª tentativa, com o cabeçalho: "Valor inválido encontrado: 'valores'". Arquivada na pasta ct09; pela sequência de horários corresponde ao D06. A execução sem o cabeçalho, que aprovou o caso, não tem captura

## Registros locais (JSON)

- [execucao-api-2026-12-08T18-48-13-674Z.json](execucao-api-2026-12-08T18-48-13-674Z.json)
