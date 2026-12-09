# CT-FUN-08 – Rejeição de formatos de arquivo não suportados

**Status:** Aprovado

**Ambiente:** Samsung Galaxy A51 · Android 13; Expo Go (SDK 54) · 2026-12-08, 15h00–19h30

**Resultado esperado:** Os 4 arquivos (.txt, .pdf, .xls, .json) rejeitados com mensagem citando .csv e .xlsx; nenhum dataset carregado.

**Resultado obtido:** Arquivos fora de .csv/.xlsx recusados no seletor: "Arquivo Inválido – Por favor, selecione apenas arquivos com extensão .csv ou .xlsx"; nenhum dataset carregado.

**Observações:** Execução complementar por API (2026-12-08 18:48): Aprovado; evidencias/CT-FUN-08/execucao-api-2026-12-08T18-48-13-648Z.json.

## Capturas

- [ct08/Screenshot_20261208_182707_Expo Go.jpg](https://drive.google.com/file/d/1YMT5t0qMrZgPoTMlVfii625klgQy0rRV/view) – Arquivo de formato não suportado: "Arquivo Inválido – Por favor, selecione apenas arquivos com extensão .csv ou .xlsx"
- [ct08/Screenshot_20261208_182729_Expo Go.jpg](https://drive.google.com/file/d/1AV3zhNByzR-I1pF6HVghJIB62GB72xB5/view) – Segunda tentativa com arquivo fora de .csv/.xlsx: mesma mensagem "Arquivo Inválido"

## Registros locais (JSON)

- [execucao-api-2026-12-08T18-48-13-648Z.json](execucao-api-2026-12-08T18-48-13-648Z.json)
