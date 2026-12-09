#!/usr/bin/env python3
"""
Gerador da massa de dados D01 a D20 do Ciclo 1 (EPD-PRJ-001, secao 3.4, Quadro 9).

Uso (a partir da raiz do repositorio):
    python3 testes/ciclo-1-funcionais/automacao/gerar_massa_de_dados.py
    python3 testes/ciclo-1-funcionais/automacao/gerar_massa_de_dados.py --incluir-d20

- Usa apenas a biblioteca padrao do Python (3.8+); nao precisa instalar nada.
- A saida e deterministica: rodar de novo gera os mesmos bytes (mesmo SHA-256).
- Todo arquivo gerado tem no maximo 5.000.000 bytes (5 MB decimais, que tambem
  e menor que 5 MiB). O script falha se algum arquivo ultrapassar esse limite.
- D20 e, por definicao do projeto, um arquivo ACIMA do limite (5.489.608 bytes),
  usado apenas no CT-INT-11 (Ciclo 3). Ele NAO faz parte do Ciclo 1 e so e
  gerado com a opcao --incluir-d20.
- Ao final grava catalogo.json com tamanho, SHA-256 e os resultados de
  referencia (oraculo) de cada conjunto, calculados com aritmetica exata e
  arredondados a 4 casas pela NBR 5891 (meio-par sobre o valor exato).
"""

import argparse
import hashlib
import json
import struct
import sys
import zipfile
from collections import Counter
from decimal import Decimal, ROUND_HALF_EVEN, getcontext
from fractions import Fraction
from pathlib import Path

LIMITE_BYTES = 5_000_000
RAIZ = Path(__file__).resolve().parent.parent / "massa-de-dados"
DATA_FIXA = (2026, 9, 15, 0, 0, 0)  # data fixa nos .xlsx para o hash nao mudar
getcontext().prec = 60

# ---------------------------------------------------------------------------
# Oraculo: estatisticas exatas a partir de uma tabela de frequencias
# ---------------------------------------------------------------------------

def fmt4(valor):
    """Arredonda a 4 casas pela NBR 5891 (equivale a meio-par sobre o valor exato)."""
    d = Decimal(valor.numerator) / Decimal(valor.denominator) if isinstance(valor, Fraction) else Decimal(valor)
    return str(d.quantize(Decimal("0.0001"), rounding=ROUND_HALF_EVEN))


def raiz4(fr):
    d = Decimal(fr.numerator) / Decimal(fr.denominator)
    return fmt4(d.sqrt())


def estatisticas(freq):
    """freq: Counter {Fraction: contagem}. Retorna dict com valores exatos e formatados."""
    n = sum(freq.values())
    soma = sum(v * c for v, c in freq.items())
    media = Fraction(soma, 1) / n
    ss = sum(c * (v - media) ** 2 for v, c in freq.items())

    # mediana
    chaves = sorted(freq)
    def kesimo(k):  # k-esimo elemento (0-based) da lista ordenada
        acc = 0
        for v in chaves:
            acc += freq[v]
            if k < acc:
                return v
    mediana = kesimo(n // 2) if n % 2 else (kesimo(n // 2 - 1) + kesimo(n // 2)) / 2

    # moda (hipotese AT-03): todas as modas; "sem moda" se ha mais de um valor
    # distinto e todos tem a mesma frequencia
    maxf = max(freq.values())
    modas = sorted(v for v, c in freq.items() if c == maxf)
    sem_moda = len(freq) > 1 and len(modas) == len(freq)

    var_pop = ss / n
    var_amo = ss / (n - 1) if n > 1 else None
    return {
        "N": n,
        "media": fmt4(media),
        "mediana": fmt4(mediana),
        "moda": "sem moda" if sem_moda else [fmt4(m) for m in modas],
        "variancia_populacional": fmt4(var_pop),
        "desvio_padrao_populacional": raiz4(var_pop),
        "variancia_amostral": fmt4(var_amo) if var_amo is not None else "indisponivel (hipotese AT-06)",
        "desvio_padrao_amostral": raiz4(var_amo) if var_amo is not None else "indisponivel (hipotese AT-06)",
        "tamanho_amostra_25pct": max(1, -(-n // 4)),  # n = teto(0,25 x N), minimo 1 (AT-02)
        "_exatos": {"media": media, "mediana": mediana, "var_pop": var_pop, "var_amo": var_amo},
    }


def freq_de(valores):
    return Counter(Fraction(Decimal(str(v))) for v in valores)

# ---------------------------------------------------------------------------
# Escritores de arquivo
# ---------------------------------------------------------------------------

def escrever(caminho, conteudo):
    caminho.parent.mkdir(parents=True, exist_ok=True)
    dados = conteudo.encode("utf-8") if isinstance(conteudo, str) else conteudo
    caminho.write_bytes(dados)
    return caminho


def lista_manual(nome, valores):
    """Conjuntos de entrada manual: um valor por linha (ponto decimal)."""
    return escrever(RAIZ / nome / "valores.txt", "".join(f"{v}\n" for v in valores))


def csv_uma_coluna(caminho, cabecalho, linhas):
    return escrever(caminho, cabecalho + "\n" + "".join(f"{x}\n" for x in linhas))


def _col(c):
    return "ABCDEFGHIJ"[c]


def xlsx(caminho, cabecalhos, linhas):
    """XLSX minimo (Office Open XML) gerado so com zipfile; abre no Excel/LibreOffice."""
    def celula(ref, v):
        if isinstance(v, str):
            return f'<c r="{ref}" t="inlineStr"><is><t>{v}</t></is></c>'
        return f'<c r="{ref}"><v>{v}</v></c>'

    rows = []
    for i, linha in enumerate([cabecalhos] + linhas, start=1):
        cels = "".join(celula(f"{_col(j)}{i}", v) for j, v in enumerate(linha))
        rows.append(f'<row r="{i}">{cels}</row>')
    sheet = ('<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
             '<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">'
             f'<sheetData>{"".join(rows)}</sheetData></worksheet>')
    partes = {
        "[Content_Types].xml":
            '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
            '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">'
            '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>'
            '<Default Extension="xml" ContentType="application/xml"/>'
            '<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>'
            '<Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>'
            '</Types>',
        "_rels/.rels":
            '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
            '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
            '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>'
            '</Relationships>',
        "xl/workbook.xml":
            '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
            '<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" '
            'xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">'
            '<sheets><sheet name="Planilha1" sheetId="1" r:id="rId1"/></sheets></workbook>',
        "xl/_rels/workbook.xml.rels":
            '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
            '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
            '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>'
            '</Relationships>',
        "xl/worksheets/sheet1.xml": sheet,
    }
    caminho.parent.mkdir(parents=True, exist_ok=True)
    with zipfile.ZipFile(caminho, "w", zipfile.ZIP_DEFLATED) as z:
        for nome, texto in partes.items():
            z.writestr(zipfile.ZipInfo(nome, DATA_FIXA), texto)
    return caminho


def xls_legado(caminho, cabecalho, valores):
    """Planilha .xls no formato binario legado (BIFF), apenas para o CT-FUN-08."""
    b = struct.pack("<6H", 0x809, 0x8, 0x0, 0x10, 0x0, 0x0)          # BOF
    txt = cabecalho.encode("latin-1")
    b += struct.pack("<6H", 0x204, 8 + len(txt), 0, 0, 0, len(txt)) + txt  # LABEL
    for i, v in enumerate(valores, start=1):
        b += struct.pack("<5H", 0x203, 14, i, 0, 0) + struct.pack("<d", float(v))  # NUMBER
    b += struct.pack("<2H", 0x0A, 0x00)                                # EOF
    return escrever(caminho, b)


def pdf_simples(caminho, texto):
    """PDF valido de uma pagina, apenas para o CT-FUN-08."""
    stream = f"BT /F1 12 Tf 72 720 Td ({texto}) Tj ET"
    objs = [
        "<< /Type /Catalog /Pages 2 0 R >>",
        "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
        "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R "
        "/Resources << /Font << /F1 5 0 R >> >> >>",
        f"<< /Length {len(stream)} >>\nstream\n{stream}\nendstream",
        "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
    ]
    saida = "%PDF-1.4\n"
    offsets = []
    for i, o in enumerate(objs, start=1):
        offsets.append(len(saida.encode("latin-1")))
        saida += f"{i} 0 obj\n{o}\nendobj\n"
    xref = len(saida.encode("latin-1"))
    saida += f"xref\n0 {len(objs) + 1}\n0000000000 65535 f \n"
    saida += "".join(f"{o:010d} 00000 n \n" for o in offsets)
    saida += f"trailer\n<< /Size {len(objs) + 1} /Root 1 0 R >>\nstartxref\n{xref}\n%%EOF\n"
    return escrever(caminho, saida.encode("latin-1"))

# ---------------------------------------------------------------------------
# Conjuntos (Quadro 9)
# ---------------------------------------------------------------------------

UM_A_CEM = list(range(1, 101))
LINHAS_INVALIDAS = (10, 50, 99)  # linhas de dados (1-based) alteradas em D04, D05 e D06


def d02_com_substituicoes(subs):
    """D02 com as linhas de dados indicadas trocadas pelos textos de `subs`."""
    linhas = [str(v) for v in UM_A_CEM]
    for linha, texto in zip(LINHAS_INVALIDAS, subs):
        linhas[linha - 1] = texto
    return linhas


def blocos_1_a_100(caminho, repeticoes):
    bloco = "".join(f"{i}\n" for i in UM_A_CEM)
    with open(caminho, "w", encoding="utf-8", newline="\n") as f:
        f.write("valores\n")
        for _ in range(repeticoes):
            f.write(bloco)
    return caminho


def gerar(incluir_d20):
    RAIZ.mkdir(parents=True, exist_ok=True)
    cat = {}  # id -> {"arquivos": [...], "descricao": ..., "esperado": ...}

    def reg(id_, descricao, arquivos, esperado=None, casos=None):
        cat[id_] = {"descricao": descricao, "arquivos": [Path(a) for a in arquivos],
                    "casos_de_teste": casos or [], "esperado": esperado}

    # Listas de entrada manual
    D01 = [2, 4, 4, 4, 5, 5, 7, 9]
    D11 = [1, 3, 5, 7, 9]
    D12 = ["-3.5", "0", "2.25", "10", "7.75"]
    D13 = [1, 2, 2, 3, 3, 4]
    D14 = [1, 2, 3, 4, 5]
    D15 = [5, 5, 5, 5]
    D16 = [1000000004, 1000000007, 1000000013, 1000000016]
    D17 = [42]
    manuais = {
        "D01": (D01, "Lista manual A", ["CT-FUN-01", "CT-FUN-16", "CT-FUN-22", "CT-FUN-30", "CT-FUN-32"]),
        "D11": (D11, "Lista com N impar", ["CT-FUN-23", "CT-FUN-30", "CT-FUN-33"]),
        "D12": (D12, "Lista com negativos e decimais", ["CT-FUN-02", "CT-FUN-29", "CT-FUN-31"]),
        "D13": (D13, "Lista multimodal", ["CT-FUN-25"]),
        "D14": (D14, "Lista amodal", ["CT-FUN-25"]),
        "D15": (D15, "Valores todos iguais", ["CT-FUN-26"]),
        "D16": (D16, "Valores grandes com pequena dispersao", ["CT-FUN-28"]),
        "D17": (D17, "Valor unico (N = 1)", ["CT-FUN-05", "CT-FUN-27"]),
    }
    for id_, (vals, desc, casos) in manuais.items():
        reg(id_, desc, [lista_manual(id_, vals)], estatisticas(freq_de(vals)), casos)

    # D02 / D03 - validos 1..100
    d02 = csv_uma_coluna(RAIZ / "D02.csv", "valores", UM_A_CEM)
    reg("D02", "CSV valido (1 a 100)", [d02], estatisticas(freq_de(UM_A_CEM)),
        ["CT-FUN-06", "CT-FUN-15", "CT-FUN-16", "CT-FUN-18", "CT-FUN-24", "CT-FUN-34", "CT-FUN-35", "CT-FUN-36"])
    d03 = xlsx(RAIZ / "D03.xlsx", ["valores"], [[v] for v in UM_A_CEM])
    reg("D03", "XLSX valido (1 a 100)", [d03], estatisticas(freq_de(UM_A_CEM)), ["CT-FUN-07"])

    # D04 a D06 - invalidos derivados de D02
    reg("D04", "CSV com celulas vazias (linhas de dados 10, 50 e 99)",
        [csv_uma_coluna(RAIZ / "D04.csv", "valores", d02_com_substituicoes(["", "", ""]))],
        {"resultado": "upload rejeitado; nenhum dataset carregado"}, ["CT-FUN-09"])
    reg("D05", "CSV com nulos textuais NaN, null e NA (linhas de dados 10, 50 e 99)",
        [csv_uma_coluna(RAIZ / "D05.csv", "valores", d02_com_substituicoes(["NaN", "null", "NA"]))],
        {"resultado": "upload rejeitado; nenhum dataset carregado"}, ["CT-FUN-10"])
    reg("D06", "CSV com 12a, abc e 1O0 (letra O) (linhas de dados 10, 50 e 99)",
        [csv_uma_coluna(RAIZ / "D06.csv", "valores", d02_com_substituicoes(["12a", "abc", "1O0"]))],
        {"resultado": "upload rejeitado; nenhum dataset carregado"}, ["CT-FUN-11"])

    # D07 - sem coluna numerica / sem dados
    d07 = RAIZ / "D07"
    reg("D07", "Arquivos sem coluna numerica", [
        escrever(d07 / "D07a.csv", "nome,cidade\nAna,Manaus\nBruno,Itacoatiara\nCarla,Parintins\n"
                                   "Davi,Manacapuru\nEva,Tefe\n"),
        escrever(d07 / "D07b.csv", b""),
        escrever(d07 / "D07c.csv", "valores\n"),
    ], {"resultado": "os tres arquivos rejeitados; nenhum dataset carregado"}, ["CT-FUN-12"])

    # D08 - formatos nao suportados (mesmo conteudo de D02)
    d08 = RAIZ / "D08"
    reg("D08", "Formatos nao suportados", [
        escrever(d08 / "dados.txt", "valores\n" + "".join(f"{v}\n" for v in UM_A_CEM)),
        pdf_simples(d08 / "dados.pdf", "valores: 1 a 100"),
        xls_legado(d08 / "dados.xls", "valores", UM_A_CEM),
        escrever(d08 / "dados.json", json.dumps({"valores": UM_A_CEM}) + "\n"),
    ], {"resultado": "todos rejeitados com mensagem citando .csv e .xlsx"}, ["CT-FUN-08"])

    # D09 - coluna id em texto + idade e nota numericas
    idade = [19, 21, 22, 20, 25, 23, 30, 27, 24, 26]
    nota = ["7.5", "8.0", "6.5", "9.0", "5.5", "7.0", "8.5", "6.0", "9.5", "10.0"]
    linhas = "".join(f"A{i:02d},{a},{n}\n" for i, (a, n) in enumerate(zip(idade, nota), start=1))
    reg("D09", "CSV com coluna de texto de identificacao",
        [escrever(RAIZ / "D09.csv", "id,idade,nota\n" + linhas)],
        {"idade": estatisticas(freq_de(idade)), "nota": estatisticas(freq_de(nota)),
         "resultado": "(hipotese AT-04) arquivo aceito; coluna id ignorada"}, ["CT-FUN-13"])

    # D10 - formatos numericos
    d10 = RAIZ / "D10"
    reg("D10", "Variacoes de formato numerico", [
        escrever(d10 / "D10a.csv", "x,y\n3.5,10\n4.25,20\n6,30\n"),
        escrever(d10 / "D10b.csv", "x;y\n3,5;10\n4,25;20\n6;30\n"),
    ], {"x": estatisticas(freq_de(["3.5", "4.25", "6"])), "y": estatisticas(freq_de([10, 20, 30])),
        "resultado": "(hipotese AT-05) ambos com x = 3,5; 4,25; 6 e y = 10; 20; 30"}, ["CT-FUN-14"])

    # D18 - listas 1..N
    d18 = []
    esperado18 = {}
    for n in (1, 4, 5, 8, 10):
        d18.append(lista_manual(f"D18/N{n:02d}", list(range(1, n + 1))))
        esperado18[f"N={n}"] = {"tamanho_amostra": max(1, -(-n // 4))}
    reg("D18", "Conjuntos de tamanho variavel (1..N)", d18, esperado18, ["CT-FUN-17", "CT-FUN-19"])

    # D19 - ~5 MB no limite (Ciclo 3; gerado para completar a massa)
    d19 = blocos_1_a_100(RAIZ / "D19.csv", 17000)
    reg("D19", "CSV de ~5 MB (no limite)", [d19],
        estatisticas(Counter({Fraction(v): 17000 for v in UM_A_CEM})),
        ["CT-USA-10", "CT-INT-06", "CT-INT-07", "CT-INT-10", "CT-INT-11", "CT-INT-12", "CT-REG-08"])

    # D20 - acima do limite, somente sob demanda
    if incluir_d20:
        d20 = blocos_1_a_100(RAIZ / "D20.csv", 18800)
        reg("D20", "CSV de ~5,5 MB (ACIMA do limite, por definicao)", [d20],
            {"resultado": "rejeitado com mensagem clara ou processado sem falha (AT-08)"}, ["CT-INT-11"])
    else:
        antigo = RAIZ / "D20.csv"
        if antigo.exists():
            antigo.unlink()

    return cat


def conferir_oraculo(cat):
    """Confere os valores calculados com os do Quadro 9 e dos casos CT-FUN."""
    F = Fraction
    def ex(id_):
        return cat[id_]["esperado"]["_exatos"]
    checks = [
        (ex("D01")["media"] == 5 and ex("D01")["mediana"] == F(9, 2), "D01 media/mediana"),
        (ex("D01")["var_pop"] == 4 and ex("D01")["var_amo"] == F(32, 7), "D01 variancias"),
        (ex("D02")["media"] == F(101, 2) and ex("D02")["var_pop"] == F(3333, 4), "D02"),
        (ex("D11")["var_pop"] == 8 and ex("D11")["var_amo"] == 10, "D11"),
        (ex("D12")["media"] == F("3.3") and ex("D12")["mediana"] == F("2.25"), "D12 media/mediana"),
        (ex("D12")["var_pop"] == F("24.585") and ex("D12")["var_amo"] == F("30.73125"), "D12 variancias"),
        (ex("D16")["media"] == 1000000010 and ex("D16")["var_pop"] == F(45, 2) and ex("D16")["var_amo"] == 30, "D16"),
        (ex("D19")["media"] == F(101, 2) and ex("D19")["var_pop"] == F(3333, 4), "D19"),
        (cat["D11"]["esperado"]["desvio_padrao_amostral"] == "3.1623", "CT-FUN-30 dp amostral D11"),
        (cat["D11"]["esperado"]["desvio_padrao_populacional"] == "2.8284", "CT-FUN-30 dp pop D11"),
        (cat["D01"]["esperado"]["variancia_amostral"] == "4.5714", "CT-FUN-30 var amostral D01"),
        (cat["D12"]["esperado"]["variancia_amostral"] == "30.7312", "CT-FUN-31 empate NBR 5891"),
        (cat["D12"]["esperado"]["desvio_padrao_populacional"] == "4.9583", "CT-FUN-29 dp pop"),
        (cat["D12"]["esperado"]["desvio_padrao_amostral"] == "5.5436", "CT-FUN-29 dp amostral"),
        (cat["D16"]["esperado"]["desvio_padrao_populacional"] == "4.7434", "CT-FUN-28 dp pop"),
        (cat["D16"]["esperado"]["desvio_padrao_amostral"] == "5.4772", "CT-FUN-28 dp amostral"),
        (cat["D02"]["esperado"]["desvio_padrao_populacional"] == "28.8661", "CT-REG-01 dp pop D02"),
        (cat["D13"]["esperado"]["moda"] == ["2.0000", "3.0000"], "CT-FUN-25 multimodal"),
        (cat["D14"]["esperado"]["moda"] == "sem moda", "CT-FUN-25 amodal"),
        ([cat["D18"]["esperado"][f"N={n}"]["tamanho_amostra"] for n in (1, 4, 5, 8, 10)] == [1, 1, 2, 2, 3],
         "CT-FUN-17 tamanhos de amostra"),
    ]
    falhas = [nome for ok, nome in checks if not ok]
    if falhas:
        sys.exit("ERRO: oraculo diverge do projeto de testes em: " + ", ".join(falhas))
    print(f"Oraculo conferido com o Quadro 9 e os casos CT-FUN: {len(checks)} verificacoes OK")


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--incluir-d20", action="store_true",
                    help="gera tambem o D20 (5.489.608 bytes, acima do limite; so para o CT-INT-11)")
    args = ap.parse_args()

    cat = gerar(args.incluir_d20)
    conferir_oraculo(cat)

    saida = {"limite_bytes": LIMITE_BYTES, "conjuntos": {}}
    excesso = []
    for id_, info in sorted(cat.items()):
        arquivos = []
        for a in info["arquivos"]:
            tamanho = a.stat().st_size
            if tamanho > LIMITE_BYTES and id_ != "D20":
                excesso.append(f"{a} ({tamanho} bytes)")
            arquivos.append({"arquivo": str(a.relative_to(RAIZ)), "bytes": tamanho,
                             "sha256": hashlib.sha256(a.read_bytes()).hexdigest()})
        def limpar(obj):  # remove os valores exatos internos (Fraction) do JSON
            if isinstance(obj, dict):
                return {k: limpar(v) for k, v in obj.items() if k != "_exatos"}
            return obj
        esperado = limpar(info["esperado"])
        saida["conjuntos"][id_] = {"descricao": info["descricao"], "casos_de_teste": info["casos_de_teste"],
                                   "arquivos": arquivos, "esperado": esperado}
        for item in arquivos:
            print(f"  {id_:4} {item['arquivo']:22} {item['bytes']:>10,} bytes".replace(",", "."))
    if excesso:
        sys.exit("ERRO: arquivos acima de 5.000.000 bytes: " + "; ".join(excesso))

    (RAIZ / "catalogo.json").write_text(json.dumps(saida, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"Catalogo gravado em {RAIZ / 'catalogo.json'}")


if __name__ == "__main__":
    main()
