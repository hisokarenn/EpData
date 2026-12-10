import http from 'k6/http';
import { check, sleep } from 'k6';
import { Counter } from 'k6/metrics';

const BASE_URL = 'http://localhost:3001/api';

const D19 = open('../fixtures/D19.csv', 'b');
const D01 = '2\n4\n4\n4\n5\n5\n7\n9\n';

const erros5xx = new Counter('erros_5xx');

export const options = {
    scenarios: {
        carga_leve: {
            executor: 'constant-vus',
            vus: 10,
            duration: '60s',
            gracefulStop: '30s',
            exec: 'cargaLeve'
        },

        carga_pesada: {
            executor: 'per-vu-iterations',
            vus: 1,
            iterations: 1,
            startTime: '2s',
            maxDuration: '250s',
            exec: 'cargaPesada'
        }
    },

    thresholds: {
        'http_req_duration{scenario:carga_leve}': [
            'p(95)<=2000'
        ],
        'checks{scenario:carga_leve}': [
            'rate==1'
        ],
        'checks{scenario:carga_pesada}': [
            'rate==1'
        ],
        erros_5xx: [
            'count==0'
        ]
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

// Preparacao da massa leve, antes da carga
export function setup() {
    const res = http.post(
        `${BASE_URL}/datasets/upload`,
        {
            file: http.file(D01, 'D01.csv', 'text/csv')
        }
    );

    const body = respostaJSON(res);
    const id = body.datasetSummary?.id;

    if (res.status !== 200 || !id) {
        throw new Error(
            'Falha na preparacao de D01: ' + res.body
        );
    }

    const consulta = http.get(
        `${BASE_URL}/datasets/${id}`
    );

    const dataset = respostaJSON(consulta).dataset;
    const esperado = [[2],[4],[4],[4],[5],[5],[7],[9]];

    if (
        consulta.status !== 200 ||
        JSON.stringify(dataset?.values) !==
        JSON.stringify(esperado)
    ) {
        throw new Error('Massa D01 incorreta.');
    }

    console.log(`D01 preparado: ${id}`);

    return { datasetId: id };
}

// Dez usuarios virtuais durante 60 segundos
export function cargaLeve(data) {
    let inicio = Date.now();

    const consulta = http.get(
        `${BASE_URL}/datasets/${data.datasetId}`,
        { timeout: '30s' }
    );

    console.log(
        `LEVE GET ${inicio} ${Date.now()} ` +
        `${consulta.status} ${consulta.timings.duration}`
    );

    registrarErro(consulta);

    check(consulta, {
        'Consulta D01 HTTP 200':
            r => r.status === 200,

        'D01 possui oito valores':
            r => respostaJSON(r).dataset?.rowCount === 8
    });

    inicio = Date.now();

    const calculo = http.post(
        `${BASE_URL}/datasets/${data.datasetId}/calcular`,

        JSON.stringify({
            strategyType: 'NAO_AGRUPADOS',
            isAmostra: false
        }),

        {
            headers: {
                'Content-Type': 'application/json'
            },
            timeout: '30s'
        }
    );

    console.log(
        `LEVE POST ${inicio} ${Date.now()} ` +
        `${calculo.status} ${calculo.timings.duration}`
    );

    registrarErro(calculo);

    const dados = respostaJSON(calculo).dadosGerais;

    check(calculo, {
        'Calculo D01 HTTP 200':
            r => r.status === 200,

        'Media D01 correta':
            () => dados?.media === 5,

        'Variancia D01 correta':
            () => dados?.variancia === 4
    });

    sleep(1);
}

// Upload e processamento do arquivo pesado
export function cargaPesada() {
    console.log(`PESADA UPLOAD INICIO ${Date.now()}`);

    const upload = http.post(
        `${BASE_URL}/datasets/upload`,
        {
            file: http.file(
                D19, 'D19.csv', 'text/csv'
            )
        },
        {
            timeout: '120s'
        }
    );

    console.log(`PESADA UPLOAD FIM ${Date.now()}`);
    console.log(`HTTP upload D19: ${upload.status}`);
    console.log(`Tempo upload D19: ${upload.timings.duration} ms`);

    registrarErro(upload);

    const resumo = respostaJSON(upload).datasetSummary;

    const sucesso = check(upload, {
        'Upload D19 HTTP 200':
            r => r.status === 200,

        'D19 possui 1700000 valores':
            () => resumo?.totalElementos === 1700000,

        'Dataset D19 criado':
            () => Boolean(resumo?.id)
    });

    if (!sucesso) {
        console.log('Falha no upload: ' + upload.body);
        return;
    }

    console.log(`Dataset D19: ${resumo.id}`);
    console.log(`PESADA CALCULO INICIO ${Date.now()}`);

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
            timeout: '120s'
        }
    );

    console.log(`PESADA CALCULO FIM ${Date.now()}`);

    registrarErro(calculo);

    const dados = respostaJSON(calculo).dadosGerais;

    check(calculo, {
        'Calculo D19 HTTP 200':
            r => r.status === 200,

        'Media D19 correta':
            () => dados?.media === 50.5,

        'Variancia D19 correta':
            () => dados?.variancia === 833.25
    });

    console.log(`Tempo calculo D19: ${calculo.timings.duration} ms`);
}