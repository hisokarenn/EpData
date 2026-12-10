import json
from pathlib import Path

BASE = "http://localhost:3001/api/datasets"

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

def upload(arquivo):
    return {
        "mode": "formdata",
        "formdata": [{
            "key": "file",
            "type": "file",
            "src": f"tests/fixtures/{arquivo}"
        }]
    }

teste_d19 = """
const body = pm.response.json();

pm.test("D19 aceito - HTTP 200", function () {
    pm.response.to.have.status(200);
});

pm.test("D19 importado com sucesso", function () {
    pm.expect(body.success).to.eql(true);
});

pm.test("D19 possui 1700000 valores", function () {
    pm.expect(body.datasetSummary.totalElementos)
        .to.eql(1700000);
});

pm.test("Dataset D19 criado", function () {
    pm.expect(body.datasetSummary.id)
        .to.be.a("string");
});

pm.collectionVariables.set(
    "datasetId", body.datasetSummary.id
);
"""

teste_calculo = """
const body = pm.response.json();

pm.test("Calculo D19 - HTTP 200", function () {
    pm.response.to.have.status(200);
});

pm.test("Total de elementos correto", function () {
    pm.expect(body.dadosGerais.totalElementos)
        .to.eql(1700000);
});

pm.test("Media correta", function () {
    pm.expect(body.dadosGerais.media)
        .to.be.closeTo(50.5, 0.0001);
});

pm.test("Variancia populacional correta", function () {
    pm.expect(body.dadosGerais.variancia)
        .to.be.closeTo(833.25, 0.0001);
});

console.log("Tempo de calculo:", pm.response.responseTime);
"""

teste_d20 = """
const body = pm.response.json();

pm.test("D20 rejeitado - HTTP 400", function () {
    pm.response.to.have.status(400);
});

pm.test("Mensagem clara sobre limite do arquivo", function () {
    pm.expect(body.message).to.match(/5\\s*MB/i);
});

pm.test("D20 nao foi importado", function () {
    pm.expect(body.datasetSummary).to.be.undefined;
    pm.expect(body.success).not.to.eql(true);
});

console.log("Mensagem D20:", body.message);
"""

teste_disponibilidade = """
pm.test("Servidor continua disponivel", function () {
    pm.response.to.have.status(200);
});

pm.test("Dataset D19 permanece acessivel", function () {
    const body = pm.response.json();
    pm.expect(body.dataset.rowCount).to.eql(1700000);
});
"""

calculo = {
    "mode": "raw",
    "raw": json.dumps({
        "strategyType": "NAO_AGRUPADOS",
        "isAmostra": False
    })
}

colecao = {
    "info": {
        "name": "CT-INT-11 - Limite de 5 MB",
        "schema": "https://schema.getpostman.com/json/collection/v2.1.0/collection.json"
    },
    "item": [
        requisicao(
            "Importar D19",
            "POST", BASE + "/upload",
            teste_d19, upload("D19.csv")
        ),
        requisicao(
            "Calcular D19",
            "POST", BASE + "/{{datasetId}}/calcular",
            teste_calculo, calculo
        ),
        requisicao(
            "Importar D20 acima do limite",
            "POST", BASE + "/upload",
            teste_d20, upload("D20.csv")
        ),
        requisicao(
            "Verificar disponibilidade do servidor",
            "GET", BASE + "/{{datasetId}}",
            teste_disponibilidade
        )
    ]
}

arquivo = Path(
    "tests/integration/CT-INT-11.postman_collection.json"
)

arquivo.write_text(
    json.dumps(colecao, indent=4, ensure_ascii=False),
    encoding="utf-8"
)

print("Colecao criada:", arquivo)