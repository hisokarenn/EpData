import json
from pathlib import Path

arquivos = [
    ("D04.csv", r"vazi|ausen|nulo|null"),
    ("D05.csv", r"\bNaN\b|\bnull\b|\bNA\b"),
    ("D06.csv", r"\b12a\b|\babc\b|\b1O0\b"),
    ("D07a.csv", r"numérico|inválido"),
    ("D07b.csv", r"vazi|insuficient|não possui dados"),
    ("D07c.csv", r"vazi|insuficient|não possui dados"),
    ("D08a.txt", r"formato|extensão"),
    ("D08b.pdf", r"formato|extensão"),
    ("D08c.xls", r"formato|extensão"),
    ("D08d.json", r"formato|extensão")
]

base = "{{baseUrl}}/datasets"

colecao = {
    "info": {
        "name": "EpData - CT-INT-02",
        "description": "Validacao no servidor - RF03, RN01, RN02 - massas adaptadas",
        "schema": "https://schema.getpostman.com/json/collection/v2.1.0/collection.json"
    },
    "variable": [
        {
            "key": "baseUrl",
            "value": "http://localhost:3001/api"
        }
    ],
    "item": []
}


def requisicao(nome, metodo, url, script, body=None):
    request = {
        "method": metodo,
        "url": url
    }

    if body is not None:
        request["body"] = body

    return {
        "name": nome,
        "request": request,
        "event": [{
            "listen": "test",
            "script": {
                "type": "text/javascript",
                "exec": script.strip().splitlines()
            }
        }]
    }


for arquivo, motivo in arquivos:

    identificador = arquivo.split(".")[0]

    # 1. Estado inicial do servidor
    antes = """
pm.collectionVariables.unset('idsAntes');

pm.test('Consulta inicial HTTP 200', function () {
    pm.response.to.have.status(200);
});

pm.test('Estado inicial registrado', function () {
    const body = pm.response.json();

    pm.expect(pm.response.code).to.eql(200);
    pm.expect(body.success).to.eql(true);
    pm.expect(body.datasets).to.be.an('array');

    const ids = body.datasets.map(d => d.id).sort();

    pm.collectionVariables.set(
        'idsAntes', JSON.stringify(ids)
    );

    console.log('Datasets antes:', ids.length);
});
"""

    colecao["item"].append(
        requisicao(
            f"{identificador} - Estado inicial",
            "GET",
            base,
            antes
        )
    )

    # 2. Envio do arquivo invalido
    upload = """
pm.test('Arquivo rejeitado com HTTP 4xx', function () {
    pm.expect(pm.response.code).to.be.within(400, 499);
});

pm.test('Resposta contem mensagem de erro', function () {
    const body = pm.response.json();

    pm.expect(body.message).to.be.a('string').and.not.empty;
});

console.log('HTTP:', pm.response.code);
console.log('Tempo:', pm.response.responseTime, 'ms');
console.log('Resposta:', pm.response.text());
"""

    upload += f"""
pm.test('Motivo da rejeicao corresponde ao cenario', function () {{
    const body = pm.response.json();
    const mensagem = body.message;

    pm.expect(mensagem).to.be.a('string');

    const bloqueioCabecalho =
        /encontrado:\\s*['"](?:valores|nome|cidade)['"]/i;

    pm.expect(
        bloqueioCabecalho.test(mensagem),
        'Validacao especifica impedida pelo cabecalho'
    ).to.eql(false);

    const motivoEsperado = new RegExp(
        {json.dumps(motivo)}, 'i'
    );

    pm.expect(mensagem).to.match(motivoEsperado);
}});
"""

    body = {
        "mode": "formdata",
        "formdata": [{
            "key": "file",
            "type": "file",
            "src": f"tests/fixtures/{arquivo}"
        }]
    }

    colecao["item"].append(
        requisicao(
            f"{identificador} - Upload invalido",
            "POST",
            base + "/upload",
            upload,
            body
        )
    )

    # 3. Conferencia do estado final
    depois = """
pm.test('Consulta final HTTP 200', function () {
    pm.response.to.have.status(200);
});

pm.test('Nenhum dataset criado ou removido', function () {
    const body = pm.response.json();

    pm.expect(pm.response.code).to.eql(200);
    pm.expect(body.success).to.eql(true);
    pm.expect(body.datasets).to.be.an('array');

    const estadoInicial =
        pm.collectionVariables.get('idsAntes');

    pm.expect(estadoInicial).to.be.a('string');

    const antes = JSON.parse(estadoInicial);
    const depois = body.datasets.map(d => d.id).sort();

    console.log('Datasets antes:', antes.length);
    console.log('Datasets depois:', depois.length);

    pm.expect(depois).to.deep.equal(antes);
});
"""

    colecao["item"].append(
        requisicao(
            f"{identificador} - Estado final",
            "GET",
            base,
            depois
        )
    )


destino = Path(__file__).parent / (
    "CT-INT-02.postman_collection.json"
)

destino.write_text(
    json.dumps(colecao, indent=2, ensure_ascii=False),
    encoding="utf-8"
)

print(f"Colecao criada: {destino}")
print(f"Arquivos de teste: {len(arquivos)}")
print(f"Requisicoes: {len(colecao['item'])}")