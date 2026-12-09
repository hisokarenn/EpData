# CT-FUN-13 – Arquivo com coluna de identificação em texto e colunas numéricas

**Status:** Reprovado · **Defeito:** DEF-01, DEF-08

**Ambiente:** Samsung Galaxy A51 · Android 13; Expo Go (SDK 54) · 2026-12-08, 15h00–19h30

**Resultado esperado:** (AT-04) Coluna de texto ignorada; arquivo aceito; usuário escolhe "idade" ou "nota".

**Resultado obtido:** D09 rejeitado: "Valor inválido encontrado: 'id'". O sistema só aceita datasets numéricos; não há escolha da coluna "idade" ou "nota".

**Observações:** Execução complementar por API (2026-12-08 18:48): Reprovado; evidencias/CT-FUN-13/execucao-api-2026-12-08T18-48-13-695Z.json.

## Capturas

- [ct12/Screenshot_20261208_183318_Expo Go.jpg](https://drive.google.com/file/d/1rpIiVURc-7jBd55hkQT6YmT7fi7cq62T/view) – D09: "Valor inválido encontrado: 'id'" – arquivo rejeitado, sem opção de escolher a coluna "idade" ou "nota". Arquivada na pasta ct12

## Registros locais (JSON)

- [execucao-api-2026-12-08T18-48-13-695Z.json](execucao-api-2026-12-08T18-48-13-695Z.json)
