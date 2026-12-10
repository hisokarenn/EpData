import json
from pathlib import Path

BASE = "http://localhost:3001/api/datasets"
URL = BASE + "/{{datasetId}}"

def requisicao(nome, metodo, url, testes, body=None):
    request = {
        "method": metodo,
        "header": [],
        "url": url
    }

    if body:
        request["body"] = body

        if body["mode"] == "raw":
            request["header"] = [{
                "key": "Content-Type",
                "value": "application/json"
            }]

    return {
        "name": nome,
        "request": request,
        "event": [{
            "listen": "test",
            "script": {
                "type": "text/javascript",
                "exec": testes.strip().splitlines()
            }
        }]
    }

upload = {
    "mode": "formdata",
    "formdata": [{
        "key": "file",
        "type": "file",
        "src": "tests/fixtures/D02semCabecalho.csv"
    }]
}

def calculo(amostra):
    return {
        "mode": "raw",
        "raw": json.dumps({
            "strategyType": "NAO_AGRUPADOS",
            "isAmostra": amostra
        })
    }

teste_upload = """
const body = pm.response.json();

pm.test("Upload HTTP 200", function () {
    pm.response.to.have.status(200);
});

pm.test("D02 possui 100 valores", function () {
    pm.expect(body.datasetSummary.totalElementos).to.eql(100);
});

pm.test("Dataset criado", function () {
    pm.expect(body.datasetSummary.id).to.be.a("string");
});

pm.environment.set("datasetId", body.datasetSummary.id);
console.log("Dataset da sessao A:", body.datasetSummary.id);
"""

teste_consulta = """
pm.test("Cliente A pode recuperar D02", function () {
    pm.response.to.have.status(200);

    const body = pm.response.json();

    pm.expect(body.dataset.values).to.eql(
        Array.from({length: 100}, (_, i) => [i + 1])
    );
});
"""

teste_calculo = """
pm.test("Cliente A pode calcular D02", function () {
    pm.response.to.have.status(200);

    const body = pm.response.json();

    pm.expect(body.success).to.eql(true);
    pm.expect(body.dadosGerais).to.be.an("object");
});
"""

teste_isolamento = """
pm.test("Acesso de B deve ser negado", function () {
    pm.expect(pm.response.code).to.be.oneOf([401, 403, 404]);
});

pm.test("B nao deve receber dados ou resultados de A", function () {
    let body = {};

    try {
        body = pm.response.json();
    } catch (e) {}

    pm.expect(body.success).not.to.eql(true);
    pm.expect(body.dataset).to.be.undefined;
    pm.expect(body.dadosGerais).to.be.undefined;
    pm.expect(body.tabelaFrequencias).to.be.undefined;
    pm.expect(body.values).to.be.undefined;
});

console.log("HTTP recebido pelo cliente B:", pm.response.code);
"""

colecao = {
    "info": {
        "name": "CT-INT-09 - Isolamento entre sessoes",
        "schema": "https://schema.getpostman.com/json/collection/v2.1.0/collection.json"
    },
    "item": [
        {
            "name": "Cliente A",
            "item": [
                requisicao(
                    "A - Importar D02",
                    "POST", BASE + "/upload",
                    teste_upload, upload
                ),
                requisicao(
                    "A - Recuperar dataset",
                    "GET", URL, teste_consulta
                ),
                requisicao(
                    "A - Calcular populacao",
                    "POST", URL + "/calcular",
                    teste_calculo, calculo(False)
                ),
                requisicao(
                    "A - Solicitar amostra",
                    "POST", URL + "/calcular",
                    teste_calculo, calculo(True)
                )
            ]
        },
        {
            "name": "Cliente B",
            "item": [
                requisicao(
                    "B - Tentar recuperar dataset de A",
                    "GET", URL, teste_isolamento
                ),
                requisicao(
                    "B - Tentar calcular dados de A",
                    "POST", URL + "/calcular",
                    teste_isolamento, calculo(False)
                ),
                requisicao(
                    "B - Tentar solicitar amostra de A",
                    "POST", URL + "/calcular",
                    teste_isolamento, calculo(True)
                )
            ]
        }
    ]
}

arquivo = Path(
    "tests/integration/CT-INT-09.postman_collection.json"
)

arquivo.write_text(
    json.dumps(colecao, indent=4, ensure_ascii=False),
    encoding="utf-8"
)

print("Colecao criada:", arquivo)