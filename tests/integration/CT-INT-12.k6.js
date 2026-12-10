import http from 'k6/http';
import { check } from 'k6';
import exec from 'k6/execution';
import { Counter, Trend } from 'k6/metrics';

const BASE_URL = 'http://localhost:3001/api';
const D19 = open('../fixtures/D19.csv', 'b');

const erros5xx = new Counter('erros_5xx');
const sessoesConcluidas = new Counter('sessoes_concluidas');
const tempoTotal = new Trend('tempo_total_sessao', true);

export const options = {
    scenarios: {
        uploads_simultaneos: {
            executor: 'per-vu-iterations',
            vus: 2,
            iterations: 1,
            maxDuration: '250s'
        }
    },

    thresholds: {
        checks: ['rate==1'],
        erros_5xx: ['count==0'],
        sessoes_concluidas: ['count==2'],
        tempo_total_sessao: ['max<=120000']
    }
};

function respostaJSON(res) {
    try {
        return res.json();
    } catch {
        return {};
    }
}

function registrarErro(res) {
    erros5xx.add(
        res.status >= 500 && res.status < 600 ? 1 : 0
    );
}

export default function () {

    const cliente = exec.vu.idInTest === 1 ? 'A' : 'B';

    const inicio = Date.now();

    console.log(`CLIENTE ${cliente} UPLOAD INICIO ${inicio}`);

    // Upload simultaneo do D19
    const upload = http.post(
        `${BASE_URL}/datasets/upload`,
        {
            file: http.file(
                D19,
                'D19.csv',
                'text/csv'
            )
        },
        {
            timeout: '120s',
            tags: {
                cliente: cliente,
                operacao: 'upload'
            }
        }
    );

    console.log(
        `CLIENTE ${cliente} UPLOAD FIM ${Date.now()}`
    );

    registrarErro(upload);

    const body = respostaJSON(upload);
    const resumo = body.datasetSummary;

    const importado = check(upload, {
        [`${cliente} - Upload HTTP 200`]:
            r => r.status === 200,

        [`${cliente} - Importacao bem-sucedida`]:
            () => body.success === true,

        [`${cliente} - Total de 1700000 valores`]:
            () => resumo?.totalElementos === 1700000,

        [`${cliente} - Dataset criado`]:
            () => Boolean(resumo?.id)
    });

    console.log(
        `Cliente ${cliente} - HTTP upload: ${upload.status}`
    );

    console.log(
        `Cliente ${cliente} - Tempo upload: ` +
        `${upload.timings.duration} ms`
    );

    if (!importado) {
        console.log(
            `Cliente ${cliente} - Falha: ${upload.body}`
        );
        return;
    }

    console.log(
        `Cliente ${cliente} - Dataset ID: ${resumo.id}`
    );

    // Calcular os resultados estatisticos
    const inicioCalculo = Date.now();

    console.log(
        `CLIENTE ${cliente} CALCULO INICIO ${inicioCalculo}`
    );

    const calculo = http.post(
        `${BASE_URL}/datasets/${resumo.id}/calcular`,

        JSON.stringify({
            strategyType: 'NAO_AGRUPADOS',
            isAmostra: false
        }),

        {
            headers: {
                'Content-Type': 'application/json'
            },
            timeout: '120s',
            tags: {
                cliente: cliente,
                operacao: 'calculo'
            }
        }
    );

    const fim = Date.now();

    console.log(
        `CLIENTE ${cliente} CALCULO FIM ${fim}`
    );

    registrarErro(calculo);

    const resultado = respostaJSON(calculo);
    const dados = resultado.dadosGerais;
    const duracao = fim - inicio;

    tempoTotal.add(duracao);
    sessoesConcluidas.add(1);

    check(calculo, {
        [`${cliente} - Calculo HTTP 200`]:
            r => r.status === 200,

        [`${cliente} - Calculo bem-sucedido`]:
            () => resultado.success === true,

        [`${cliente} - Total de elementos correto`]:
            () => dados?.totalElementos === 1700000,

        [`${cliente} - Media correta`]:
            () => Math.abs(dados?.media - 50.5) < 0.0001,

        [`${cliente} - Variancia correta`]:
            () => Math.abs(dados?.variancia - 833.25) < 0.0001,

        [`${cliente} - Tempo total ate 120s`]:
            () => duracao <= 120000
    });

    console.log(
        `Cliente ${cliente} - HTTP calculo: ${calculo.status}`
    );

    console.log(
        `Cliente ${cliente} - Media: ${dados?.media}`
    );

    console.log(
        `Cliente ${cliente} - Variancia: ${dados?.variancia}`
    );

    console.log(
        `Cliente ${cliente} - Tempo calculo: ` +
        `${calculo.timings.duration} ms`
    );

    console.log(
        `Cliente ${cliente} - Tempo total: ${duracao} ms`
    );
}