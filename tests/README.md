# EpData - Ciclo 3: Testes de Integração

## 1. Identificação

- Projeto: EpData - Calculadora Estatística
- Equipe: AGK Solutions
- Responsável: Gustavo de Oliveira Pena
- Documento: EPD-RRT-003 v1.0
- Branch de origem: main
- Commit de origem: 8289705ef0ff417b0c64313a2781c2c0b99f670c
- Período de execução: 08 e 09 de dezembro de 2026

## 2. Objetivo

Implementar e executar os 12 casos de teste de integração
definidos na etapa de análise e projeto dos testes,
verificando a comunicação entre o aplicativo, a API REST
e o armazenamento de dados.

## 3. Estrutura dos artefatos

- integration/: coleções Newman, scripts k6 e scripts auxiliares.
- fixtures/: massas de dados utilizadas nos testes.
- config/: configurações e ambientes Newman.
- reports/: relatórios JSON, XML, TXT e logs de execução.
- ../evidence/: capturas de tela disponíveis separadamente.

As demais evidências estão no relatório acadêmico do Ciclo 3.

## 4. Ambiente utilizado

- Ubuntu 26.04.1 LTS
- Node.js 26.14.0
- npm 11.21.3
- Newman 6.2.3
- k6 2.4.0
- Python 3.14.4
- SQLite CLI 3.46.1
- React Native 0.81.5
- Expo SDK 54
- Expo Go 54.0.8

## 5. Casos de teste

| Caso | Objetivo | Execução |
|---|---|---|
| CT-INT-01 | Contrato da API de upload CSV | Newman |
| CT-INT-02 | Validação de arquivos inválidos | Newman |
| CT-INT-03 | Integração da importação XLSX | Expo Go e Newman |
| CT-INT-04 | Integração da entrada manual | Expo Go e Newman |
| CT-INT-05 | Integração do cálculo amostral | Expo Go e Newman |
| CT-INT-06 | Desempenho em Wi-Fi e 4G | Expo Go e cronômetro |
| CT-INT-07 | Responsividade sob carga concorrente | k6 |
| CT-INT-08 | Volatilidade dos dados | Expo Go, API e SQLite |
| CT-INT-09 | Isolamento entre clientes | Newman |
| CT-INT-10 | Interrupção e recuperação de upload | Expo Go, API e SQLite |
| CT-INT-11 | Limite de tamanho de arquivos | Expo Go e Newman |
| CT-INT-12 | Uploads e cálculos simultâneos | k6 |

## 6. Preparação do ambiente

Utilizar uma cópia isolada do projeto, com banco de dados
exclusivo para testes. Não executar sobre o banco original
ou sobre dados de produção.

Instalar as dependências:

    cd backend
    npm ci
    cd ../frontend
    npm ci
    cd ..

Instalar o Newman:

    npm install --prefix "$HOME/epdata-test-tools" --save-dev newman@6.2.3

Instalar o k6 conforme as instruções oficiais:

https://grafana.com/docs/k6/latest/set-up/install-k6/

## 7. Inicialização do sistema

Backend:

    cd backend
    PORT=3001 npm start

Frontend, em outro terminal:

    cd frontend
    EXPO_PUBLIC_API_URL=http://IP_DO_COMPUTADOR:3001/api npx expo start --lan --clear

Substituir IP_DO_COMPUTADOR pelo endereço acessível
ao dispositivo móvel utilizado nos testes.

API local:

    http://localhost:3001/api

## 8. Execução automatizada

Executar os comandos a partir da raiz do projeto isolado.

Definir o caminho do Newman e criar um diretório separado
para os relatórios de novas execuções:

    NEWMAN="$HOME/epdata-test-tools/node_modules/.bin/newman"
    SAIDA=$(mktemp -d "$HOME/epdata-reexecucao.XXXXXX")

Exemplo de execução do CT-INT-01:

    "$NEWMAN" run tests/integration/CT-INT-01.postman_collection.json \
    --reporters cli,json,junit \
    --reporter-json-export "$SAIDA/CT-INT-01.json" \
    --reporter-junit-export "$SAIDA/CT-INT-01.xml"

O mesmo procedimento pode ser aplicado às demais coleções,
respeitando as precondições de cada caso.

Os casos CT-INT-03, CT-INT-04 e CT-INT-05 dependem de
datasets previamente criados. A variável datasetId deve
corresponder ao identificador obtido na nova execução.

Exemplo para o CT-INT-03:

    "$NEWMAN" run tests/integration/CT-INT-03.postman_collection.json \
    --env-var "datasetId=ID_DO_DATASET" \
    --reporters cli,json,junit \
    --reporter-json-export "$SAIDA/CT-INT-03.json" \
    --reporter-junit-export "$SAIDA/CT-INT-03.xml"

O CT-INT-09 utiliza dois clientes HTTP independentes,
organizados nas pastas Cliente A e Cliente B da coleção.
O identificador gerado pelo Cliente A deve ser exportado
para a execução do Cliente B.

Os arquivos em config/ registram os ambientes históricos
utilizados. Seus identificadores não devem ser reutilizados
automaticamente em novas execuções.

Execução do CT-INT-07:

    k6 run \
    --console-output "$SAIDA/CT-INT-07-events.log" \
    --out json="$SAIDA/CT-INT-07.json" \
    tests/integration/CT-INT-07.k6.js

Execução do CT-INT-12:

    k6 run \
    --console-output "$SAIDA/CT-INT-12-events.log" \
    --out json="$SAIDA/CT-INT-12.json" \
    tests/integration/CT-INT-12.k6.js

## 9. Testes manuais e híbridos

Os casos que dependem de interação com o aplicativo,
interrupção de rede, medição de tempo ou inspeção do
armazenamento devem seguir os procedimentos descritos
no Anexo A do relatório EPD-RRT-003.

## 10. Resultados históricos

- Casos planejados: 12
- Casos executados: 12
- Cobertura de execução: 100%
- Aprovados com adaptação: 4
- Reprovados: 6, incluindo um resultado provisório
- Validação complementar: 2
- Taxa de aprovação entre casos com veredito: 40%
- Ocorrências de defeitos registradas: 6

As adaptações, limitações, evidências e anomalias estão
detalhadas no relatório EPD-RRT-003.

Os relatórios históricos devem ser preservados e não
sobrescritos durante novas execuções.

## 11. Relatório compactado

O arquivo CT-INT-11.json foi compactado sem perda de
informação devido ao seu tamanho original de 144 MB.

Para recuperar seu conteúdo:

    gzip -dc tests/reports/CT-INT-11.json.gz > /tmp/CT-INT-11.json

A integridade da compactação foi verificada por comparação
binária com o arquivo original.

## 12. Integridade da build

A cópia isolada foi comparada com o commit de origem:

- 99 arquivos idênticos.
- 1 arquivo alterado: backend/database/epdata.sqlite.
- 1 arquivo ausente: backend/tmp/k.js, originalmente vazio.

A alteração do banco SQLite é compatível com as operações
realizadas durante os testes de integração.

## 13. Observações

As coleções disponibilizadas correspondem às versões finais
preservadas após os ajustes realizados durante os testes.
Os relatórios históricos registram também as execuções
anteriores.

O XML da primeira execução do CT-INT-01 não está presente
no conjunto atual de artefatos, mas seu relatório JSON
foi preservado.

Não são publicados bancos SQLite de teste, dependências
node_modules, credenciais ou arquivos temporários.

