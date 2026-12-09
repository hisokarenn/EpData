# CT-FUN-14 – Separador decimal e delimitador em arquivos CSV

**Status:** Reprovado · **Defeito:** DEF-01, DEF-08

**Ambiente:** Samsung Galaxy A51 · Android 13; Expo Go (SDK 54) · 2026-12-08, 15h00–19h30

**Resultado esperado:** (AT-05) x = 3,5; 4,25; 6 e y = 10; 20; 30 (N = 3) nos dois arquivos, ou rejeição com mensagem clara sobre o formato.

**Resultado obtido:** D10a e D10b rejeitados: o sistema só aceita datasets numéricos e recusa o arquivo pela linha de cabeçalho com letras; não há mensagem clara sobre separador decimal/delimitador.

**Observações:** Execução complementar por API (2026-12-08 18:48): Reprovado; evidencias/CT-FUN-14/execucao-api-2026-12-08T18-48-13-697Z.json.

## Capturas

- Nenhuma captura para este caso.

## Registros locais (JSON)

- [execucao-api-2026-12-08T18-48-13-697Z.json](execucao-api-2026-12-08T18-48-13-697Z.json)
