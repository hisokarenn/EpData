# CT-FUN-16 – Amostra sem reposição (nenhum registro repetido)

**Status:** Reprovado · **Defeito:** DEF-02

**Ambiente:** Computador (Jest) · Linux, Node v24.19.0 · 2026-12-09T00:03:59Z

**Resultado esperado:** Nenhuma amostra de D02 com valor repetido; em D01 nenhum valor acima da sua frequência no dataset.

**Resultado obtido:** Execução automática (Jest): FAIL, 2 de 2 testes. D02: n = 100 (esperado 25); D01: n = 8 nas 500 extrações (esperado 2).

**Observações:** Executado no terminal contra o backend local (http://localhost:3999/api); captura do terminal no Drive.

## Capturas

- [ct16/Captura de tela de 2026-12-08 20-04-25.png](https://drive.google.com/file/d/1W6f0zHSUQeiM0XN7y9KLo6_JKf_7HhU8/view) – Terminal: npx jest CT-FUN-16 --verbose → FAIL, 2 failed / 2 total; passo 1: n = 100 (esperado 25); passos 2–3: n = 8 em 500 extrações (esperado 2)

## Registros locais (JSON)

- [execucao-2026-12-08T18-48-12-530Z.json](execucao-2026-12-08T18-48-12-530Z.json)
- [execucao-2026-12-08T23-57-54-660Z.json](execucao-2026-12-08T23-57-54-660Z.json)
- [execucao-2026-12-09T00-01-05-769Z.json](execucao-2026-12-09T00-01-05-769Z.json)
- [execucao-2026-12-09T00-02-36-170Z.json](execucao-2026-12-09T00-02-36-170Z.json)
- [execucao-2026-12-09T00-03-44-099Z.json](execucao-2026-12-09T00-03-44-099Z.json)
- [execucao-2026-12-09T00-03-59-036Z.json](execucao-2026-12-09T00-03-59-036Z.json)
- [execucao-api-2026-12-08T18-48-13-717Z.json](execucao-api-2026-12-08T18-48-13-717Z.json)
