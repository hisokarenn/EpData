#!/usr/bin/env python3
"""
Massa de dados do Ciclo 4: variantes SEM a linha de cabeçalho das bases que têm cabeçalho.

Motivo: o backend recusa qualquer arquivo cuja primeira linha seja um rótulo ("valores"), por causa do DEF-01.
Com o cabeçalho, os casos param no passo de importação e nada além dele é verificado. No Ciclo 1,
o CT-FUN-10 e o CT-FUN-11 já foram executados com os arquivos sem essa linha.

Cada variante é o arquivo original do Ciclo 1 sem a primeira linha. Os valores são os mesmos, e o
resultado esperado também. O D02 sem cabeçalho é o arquivo criado pela Test Lead
("D02 copy.csv"); o script confere que ele é exatamente o D02 sem a primeira linha.

Uso: python3 gerar_massa_sem_cabecalho.py
Saída: testes/Teste-Ciclo4/massa-de-dados/*.csv|xlsx e catalogo.json
"""
import hashlib
import importlib.util
import json
import sys
from pathlib import Path

AQUI = Path(__file__).resolve().parent
CICLO4 = AQUI.parent
MASSA1 = CICLO4.parent / "ciclo-1-funcionais" / "massa-de-dados"
SAIDA = CICLO4 / "massa-de-dados"

# Reaproveita o gerador de .xlsx do Ciclo 1 (mesmo formato do D03 original).
_spec = importlib.util.spec_from_file_location(
    "gerador_ciclo1", CICLO4.parent / "ciclo-1-funcionais" / "automacao" / "gerar_massa_de_dados.py")
gerador = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(gerador)

catalogo1 = json.loads((MASSA1 / "catalogo.json").read_text(encoding="utf-8"))["conjuntos"]


def sha(p):
    return hashlib.sha256(p.read_bytes()).hexdigest()


def sem_primeira_linha(texto):
    return texto.split("\n", 1)[1]


def main():
    SAIDA.mkdir(parents=True, exist_ok=True)
    conjuntos = {}

    def registrar(id_, arquivo, origem, como, casos):
        conjuntos[id_] = {
            "origem": origem, "como_foi_gerado": como, "casos_de_teste": casos,
            "arquivo": arquivo.name, "bytes": arquivo.stat().st_size, "sha256": sha(arquivo),
            "esperado": catalogo1[origem.split("/")[0].split(".")[0]]["esperado"],
        }

    # D02: arquivo criado pela Test Lead, conferido contra o D02 original
    d02 = (MASSA1 / "D02.csv").read_text(encoding="utf-8")
    copia = MASSA1 / "D02 copy.csv"
    destino = SAIDA / "D02-sem-cabecalho.csv"
    if copia.exists():
        if copia.read_text(encoding="utf-8") != sem_primeira_linha(d02):
            sys.exit("ERRO: 'D02 copy.csv' não é o D02 sem a primeira linha")
        destino.write_bytes(copia.read_bytes())
        como = "cópia de 'D02 copy.csv' (criado pela Test Lead), conferido = D02.csv sem a 1ª linha"
    else:
        destino.write_text(sem_primeira_linha(d02), encoding="utf-8")
        como = "D02.csv sem a 1ª linha"
    registrar("D02-sem-cabecalho", destino, "D02.csv", como, ["CT-REG-01"])

    # D03: mesmo .xlsx (1 a 100 na coluna A), sem a célula de cabeçalho
    destino = SAIDA / "D03-sem-cabecalho.xlsx"
    gerador.xlsx(destino, [1], [[v] for v in range(2, 101)])  # a 1ª "linha de cabeçalho" do gerador vira o valor 1
    registrar("D03-sem-cabecalho", destino, "D03.xlsx", "D03.xlsx regerado pelo gerador do Ciclo 1 sem a linha 'valores' (A1..A100 = 1..100)", ["CT-REG-02"])

    # D04, D05, D06 e D19: CSV sem a 1ª linha
    for id_, casos in [("D04", ["CT-REG-04"]), ("D05", ["CT-REG-04"]), ("D06", ["CT-REG-04"]), ("D19", ["CT-REG-08"])]:
        destino = SAIDA / f"{id_}-sem-cabecalho.csv"
        destino.write_text(sem_primeira_linha((MASSA1 / f"{id_}.csv").read_text(encoding="utf-8")), encoding="utf-8")
        registrar(f"{id_}-sem-cabecalho", destino, f"{id_}.csv", f"{id_}.csv sem a 1ª linha ('valores')", casos)

    (SAIDA / "catalogo.json").write_text(json.dumps({
        "descricao": "Variantes sem cabeçalho da massa do Ciclo 1 (ver gerar_massa_sem_cabecalho.py). "
                     "D07a, D07c e D09/D10 não entram: o cabeçalho delas é o próprio dado testado ou não é usado no Ciclo 4.",
        "conjuntos": conjuntos}, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    for k, v in conjuntos.items():
        print(f"  {k:20} {v['bytes']:>10,} bytes  {v['sha256'][:12]}".replace(",", "."))


if __name__ == "__main__":
    main()
