# Ciclo 1 – Testes Funcionais (CT-FUN-01 a CT-FUN-37)

Implementação e execução dos casos da seção 4.1 do projeto de testes (EPD-PRJ-001).

```
ciclo-1-funcionais/
├── massa-de-dados/     D01–D19 gerados por script + catalogo.json (tamanho, SHA-256, resultados esperados)
├── automacao/          gerar_massa_de_dados.py; scripts de CT-FUN-16 e CT-FUN-19
├── evidencias/         uma pasta por caso (capturas de tela, vídeos, logs)
├── resultados/         diario-de-testes.csv (1 linha por execução) e resumo-execucao.md
└── relatorio-final.md  Relatório de Resumo de Testes
```

## Gerar a massa de dados

Na raiz do repositório (precisa apenas de Python 3.8+):

```bash
python3 testes/ciclo-1-funcionais/automacao/gerar_massa_de_dados.py
```

- O script é determinístico: os SHA-256 do `catalogo.json` não mudam entre execuções.
  Antes de cada sessão (PT-02), confira os arquivos copiados para o celular com o catálogo.
- Nenhum arquivo passa de 5.000.000 bytes; o script aborta se algum passar.
- Ele confere seus próprios resultados esperados com os valores do Quadro 9 e dos casos CT-FUN.
- **D20** (5.489.608 bytes) é acima do limite por definição e só é usado no CT-INT-11
  (Ciclo 3). Só é gerado com `--incluir-d20`.
- D19 é usado nos Ciclos 2–4, não no Ciclo 1; é gerado para completar a massa.

## Casos automatizados (CT-FUN-16 e CT-FUN-19) – procedimento PT-03

Precisa de Node.js 18+ e do backend rodando (`cd backend && npm start`).

```bash
cd testes/ciclo-1-funcionais/automacao
npm install            # só na primeira vez (Jest e jest-junit)
npm test               # roda os dois casos
npm run test:ct-fun-16 # ou um de cada vez
```

| Variável | Padrão | Uso |
|---|---|---|
| `EPDATA_API_URL` | `http://localhost:3000/api` | servidor de staging |
| `EPDATA_AMOSTRA_ROTA` | vazio | rota que devolve os elementos da amostra, quando existir (ex.: `POST /datasets/{id}/amostra`) |

- **Fixtures:** cada caso cria seus datasets (D02, D01, D18/N10) pela API antes de rodar e os exclui no final.
- **Evidências:** cada execução grava `evidencias/CT-FUN-xx/execucao-<data-hora>.json` com ambiente
  (URL, commit, Node), passos, valores observados e status. O relatório JUnit vai para
  `resultados/automacao/junit-ciclo1.xml`. Para guardar a saída do console:
  `npm test > ../resultados/automacao/console-ciclo1.txt 2>&1`.
- **Como a amostra é obtida:** o backend atual não tem rota de amostragem. Sem `EPDATA_AMOSTRA_ROTA`,
  o script usa `POST /datasets/{id}/calcular` com `isAmostra: true` e lê `dadosGerais.totalElementos`.
  Se n = N, a "amostra" é o dataset inteiro; se n ≠ N e os elementos não forem expostos, o caso é
  registrado como **Bloqueado**.
- Os testes gravam e apagam registros no `backend/database/epdata.sqlite`, que está no git.
  Depois de rodar, use `git checkout -- backend/database/epdata.sqlite` se não quiser commitar essa mudança.

## Executar o ciclo completo (CT-FUN-01 a 37)

Com o backend rodando e depois de `npm test` (que gera as evidências dos CT-FUN-16 e 19):

```bash
cd testes/ciclo-1-funcionais/automacao
node executar-ciclo1.mjs > ../resultados/automacao/console-executor.txt 2>&1
```

O script reproduz cada caso pela API, com o mesmo código de parse e de formatação do app, e faz a inspeção de
código nos casos de interface. Ele grava `evidencias/CT-FUN-xx/execucao-api-*.json` e preenche
`resultados/diario-de-testes.csv`, `resumo-execucao.md`, `defeitos.md` e `automacao/execucao-ciclo1-api.{md,json}`.
Para não alterar o banco versionado, suba o backend numa pasta vazia, que cria `database/` e `tmp/uploads/` ali:

```bash
mkdir -p /tmp/epdata && cd /tmp/epdata && PORT=3999 node <repo>/backend/server.js
EPDATA_API_URL=http://localhost:3999/api npm test
```

## Convenções dos dados

- Listas de entrada manual (D01, D11–D18): `Dnn/valores.txt`, um valor por linha, com ponto decimal.
  Digite no app no formato que ele aceita (ver AT-05).
- D04, D05 e D06: as linhas de dados 10, 50 e 99 de D02 são substituídas por
  vazio / `NaN`, `null`, `NA` / `12a`, `abc`, `1O0`.
- Resultados esperados em `catalogo.json` → `esperado` (4 casas, NBR 5891; moda segundo a hipótese AT-03;
  variância amostral com N = 1 "indisponível" segundo a hipótese AT-06).
