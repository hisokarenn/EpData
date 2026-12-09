# CT-FUN-10 – Rejeição de arquivo com NaN e nulos textuais

**Status:** Aprovado

**Ambiente:** Samsung Galaxy A51 · Android 13; Expo Go (SDK 54) · 2026-12-08, 15h00–19h30

**Resultado esperado:** Upload rejeitado com mensagem sobre valores nulos; nenhum dataset carregado; nenhum NaN exibido.

**Resultado obtido:** Executado com o D05 sem a linha de cabeçalho "valores": o arquivo foi rejeitado por causa dos valores nulos (NaN, null, NA) e nenhum dataset foi carregado. Com o cabeçalho, o mesmo arquivo é rejeitado pelo cabeçalho (DEF-01).

**Observações:** Execução complementar por API (2026-12-08 18:48): Reprovado; evidencias/CT-FUN-10/execucao-api-2026-12-08T18-48-13-665Z.json. Divergência: o arquivo da massa tem a linha de cabeçalho "valores", que o app rejeita (DEF-01); o caso foi executado com essa linha removida, para verificar a validação dos valores inválidos (RN02).

## Capturas

- [ct08/Screenshot_20261208_183007_Expo Go.jpg](https://drive.google.com/file/d/1lQ5fK_lN5R9lLo7GMaBJksH9RFyfaecB/view) – 1ª tentativa, com o cabeçalho: "Valor inválido encontrado: 'valores'". Arquivada na pasta ct08; pela sequência de horários corresponde ao D05. A execução sem o cabeçalho, que aprovou o caso, não tem captura

## Registros locais (JSON)

- [execucao-api-2026-12-08T18-48-13-665Z.json](execucao-api-2026-12-08T18-48-13-665Z.json)
