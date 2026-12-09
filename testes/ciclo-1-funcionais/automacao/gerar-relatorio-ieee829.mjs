// Gera o Relatório de Resumo de Testes do Ciclo 1 no formato IEEE 829 (Test Summary Report), em .docx.
//
// Uso (a partir de testes/ciclo-1-funcionais/automacao):
//   node gerar-relatorio-ieee829.mjs [pasta-das-capturas]
// A pasta padrão é ../evidencias/capturas-celular (cópia da pasta "Imagens teste Epdata" do Drive,
// com as subpastas ctxx). Cada captura é localizada pelo nome do arquivo; as que não forem
// encontradas entram no documento como link para o Drive.
//
// Fontes: ../resultados/diario-de-testes.csv, ../resultados/defeitos.md e as capturas
// declaradas em consolidar-execucao-celular.py.

import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import {
  Document, Packer, Paragraph, TextRun, HeadingLevel, AlignmentType, Table, TableRow, TableCell,
  WidthType, ShadingType, BorderStyle, ImageRun, Header, Footer, PageNumber, PageBreak,
  TableOfContents, PageOrientation, LevelFormat, VerticalAlign, ExternalHyperlink,
} from 'docx';

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const CICLO = path.resolve(AQUI, '..');
const DIR_IMG = path.resolve(process.argv[2] || path.join(CICLO, 'evidencias', 'capturas-celular'));
const SAIDA = path.join(CICLO, 'EPD-RRT-001_Relatorio_Resumo_Testes_Ciclo1_IEEE829.docx');

const ID_DOC = 'EPD-RRT-001';
const VERSAO = '1.0';
const DATA = '08/12/2026';
const DRIVE = 'https://drive.google.com/drive/folders/1-VL19ofaxx4PlI6aLEimurO1U5re2Rov';

// ---------- dados ----------
function lerCSV(arq) {
  const t = fs.readFileSync(arq, 'utf-8');
  const linhas = []; let campo = ''; let linha = []; let aspas = false;
  for (let i = 0; i < t.length; i++) {
    const c = t[i];
    if (aspas) {
      if (c === '"' && t[i + 1] === '"') { campo += '"'; i++; }
      else if (c === '"') aspas = false;
      else campo += c;
    } else if (c === '"') aspas = true;
    else if (c === ',') { linha.push(campo); campo = ''; }
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && t[i + 1] === '\n') i++;
      linha.push(campo); campo = '';
      if (linha.length > 1 || linha[0] !== '') linhas.push(linha);
      linha = [];
    } else campo += c;
  }
  if (campo || linha.length) { linha.push(campo); linhas.push(linha); }
  const [cab, ...resto] = linhas;
  return resto.map(l => Object.fromEntries(cab.map((k, i) => [k, l[i] ?? ''])));
}

const semLinks = s => s.replace(/\[([^\]]+)\]\(([^)]+)\)/g, '$1').replace(/`/g, '');

function lerDefeitos(arq) {
  const t = fs.readFileSync(arq, 'utf-8');
  const blocos = t.split(/^## /m).slice(1);
  return blocos.map(b => {
    const [titulo, ...resto] = b.split('\n');
    const campos = {};
    for (const l of resto) {
      const m = l.match(/^\| ([^|]+?) \| (.+) \|$/);
      if (m && m[1] !== 'Campo' && !m[1].startsWith('---')) campos[m[1].trim()] = semLinks(m[2].trim());
    }
    const [id, ...tit] = titulo.split(' – ');
    return { id: id.trim(), titulo: tit.join(' – ').trim(), campos };
  });
}

const casos = lerCSV(path.join(CICLO, 'resultados', 'diario-de-testes.csv'));
const defeitos = lerDefeitos(path.join(CICLO, 'resultados', 'defeitos.md'));
const capturas = JSON.parse(execFileSync('python3', ['-I', '-c', `
import json, importlib.util, sys
spec = importlib.util.spec_from_file_location('c', sys.argv[1]); m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m)
out = {}
for caso in m.CEL:
    a, b = m.capturas_do_caso(caso)
    out[caso] = [dict(pasta=p, nome=n, id=i, desc=d) for (p, n, i, d) in a + b]
print(json.dumps(out, ensure_ascii=False))
`, path.join(AQUI, 'consolidar-execucao-celular.py')], { encoding: 'utf-8' }));

// imagens locais, indexadas pelo nome do arquivo
const imagensLocais = {};
(function varrer(d) {
  if (!fs.existsSync(d)) return;
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, e.name);
    if (e.isDirectory()) varrer(p);
    else if (/\.(jpe?g|png)$/i.test(e.name)) imagensLocais[e.name.normalize('NFC')] = p;
  }
})(DIR_IMG);

function dimensoes(buf) {
  if (buf[0] === 0x89 && buf[1] === 0x50) return { w: buf.readUInt32BE(16), h: buf.readUInt32BE(20), tipo: 'png' };
  let i = 2;
  while (i < buf.length) {
    if (buf[i] !== 0xff) { i++; continue; }
    const m = buf[i + 1];
    if (m >= 0xc0 && m <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(m)) return { h: buf.readUInt16BE(i + 5), w: buf.readUInt16BE(i + 7), tipo: 'jpg' };
    i += 2 + buf.readUInt16BE(i + 2);
  }
  throw new Error('dimensões não encontradas');
}

// ---------- estilo ----------
const FONTE = 'Arial';
const COR_CAB = 'D9E2F3';
const COR_STATUS = { Aprovado: 'E2EFDA', Reprovado: 'FBE2D5', Bloqueado: 'FFF2CC' };
const A4 = { width: 11906, height: 16838 };
const MARGEM = { top: 1701, left: 1701, bottom: 1134, right: 1134 };
const LARG = A4.width - MARGEM.left - MARGEM.right;          // retrato
const LARG_PAIS = A4.height - MARGEM.left - MARGEM.right;    // paisagem
const borda = { style: BorderStyle.SINGLE, size: 4, color: '8EA9C1' };
const bordas = { top: borda, bottom: borda, left: borda, right: borda };
const semBorda = { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' };
const semBordas = { top: semBorda, bottom: semBorda, left: semBorda, right: semBorda };

// texto com **negrito** e `código`
function runs(texto, base = {}) {
  const out = [];
  for (const parte of String(texto).split(/(\*\*[^*]+\*\*|`[^`]+`)/)) {
    if (!parte) continue;
    if (parte.startsWith('**')) out.push(new TextRun({ ...base, text: parte.slice(2, -2), bold: true }));
    else if (parte.startsWith('`')) out.push(new TextRun({ ...base, text: parte.slice(1, -1), font: 'Consolas' }));
    else out.push(new TextRun({ ...base, text: parte }));
  }
  return out;
}
const P = (texto, o = {}) => new Paragraph({ alignment: AlignmentType.JUSTIFIED, ...o, children: runs(texto, o.run) });
const H1 = t => new Paragraph({ heading: HeadingLevel.HEADING_1, children: [new TextRun(t)] });
const H2 = t => new Paragraph({ heading: HeadingLevel.HEADING_2, children: [new TextRun(t)] });
const H3 = t => new Paragraph({ heading: HeadingLevel.HEADING_3, children: [new TextRun(t)] });
const item = (t, nivel = 0) => new Paragraph({ numbering: { reference: 'marcadores', level: nivel }, alignment: AlignmentType.JUSTIFIED, children: runs(t) });
const num = t => new Paragraph({ numbering: { reference: 'numeros', level: 0 }, alignment: AlignmentType.JUSTIFIED, children: runs(t) });
const quebra = () => new Paragraph({ children: [new PageBreak()] });

function celula(texto, largura, o = {}) {
  const linhas = Array.isArray(texto) ? texto : [texto];
  return new TableCell({
    width: { size: largura, type: WidthType.DXA },
    borders: bordas,
    margins: { top: 50, bottom: 50, left: 90, right: 90 },
    verticalAlign: VerticalAlign.CENTER,
    shading: o.fill ? { fill: o.fill, type: ShadingType.CLEAR, color: 'auto' } : undefined,
    children: linhas.map(l => new Paragraph({
      alignment: o.align || AlignmentType.LEFT, spacing: { before: 0, after: 0, line: 240 },
      children: runs(l, { size: o.size || 18, bold: o.bold }),
    })),
  });
}

function tabela(cab, linhas, larguras, o = {}) {
  const total = larguras.reduce((a, b) => a + b, 0);
  return new Table({
    width: { size: total, type: WidthType.DXA },
    columnWidths: larguras,
    rows: [
      new TableRow({ tableHeader: true, cantSplit: true, children: cab.map((c, i) => celula(c, larguras[i], { fill: COR_CAB, bold: true, size: o.size })) }),
      ...linhas.map(l => new TableRow({ cantSplit: o.cantSplit ?? true, children: l.map((c, i) => celula(c, larguras[i], {
        size: o.size, fill: o.colStatus === i ? COR_STATUS[c] : (o.colRotulo === i ? 'F2F2F2' : undefined), bold: o.colRotulo === i,
      })) })),
    ],
  });
}
const legenda = t => new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 60, after: 200 }, children: [new TextRun({ text: t, italics: true, size: 18 })] });
const espaco = () => new Paragraph({ spacing: { before: 0, after: 80 }, children: [] });

// ---------- números ----------
const cont = s => casos.filter(c => c.status === s).length;
const aprov = cont('Aprovado'), reprov = cont('Reprovado'), bloq = cont('Bloqueado');
const exec = aprov + reprov;
const pct = (a, b) => (100 * a / b).toFixed(1).replace('.', ',') + '%';
const porPrior = p => ['Aprovado', 'Reprovado', 'Bloqueado'].map(s => casos.filter(c => c.prioridade === p && c.status === s).length);
const [altaA, altaR, altaB] = porPrior('Alta');
const [medA, medR, medB] = porPrior('Média');
const nAlta = altaA + altaR + altaB;
const n = s => s.replace('CT-FUN-', '');

// ---------- conteúdo ----------
const capa = [
  new Paragraph({ spacing: { before: 2400, after: 120 }, alignment: AlignmentType.CENTER, children: [new TextRun({ text: 'UNIVERSIDADE FEDERAL DO AMAZONAS – ICET', bold: true, size: 24 })] }),
  new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 1600 }, children: [new TextRun({ text: 'Teste, Verificação e Validação de Software – AV3', size: 22 })] }),
  new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 200 }, children: [new TextRun({ text: 'EpData – Calculadora Estatística', size: 28 })] }),
  new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 200 }, children: [new TextRun({ text: 'Relatório de Resumo de Testes – Ciclo 1 (Testes Funcionais)', bold: true, size: 40 })] }),
  new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 1800 }, children: [new TextRun({ text: 'Test Summary Report conforme IEEE Std 829', italics: true, size: 24 })] }),
  tabela(['Campo', 'Valor'], [
    ['Identificador', `${ID_DOC} v${VERSAO}`],
    ['Documentos de origem', 'EPD-PT-001 v2.0 (Plano de Teste) e EPD-PRJ-001 v2.0 (Análise e Projeto dos Testes)'],
    ['Casos cobertos', 'CT-FUN-01 a CT-FUN-37'],
    ['Build testada', 'Commit 8289705, branch ciclo1-Teste'],
    ['Autora', 'Karen – Líder de Testes (Test Lead)'],
    ['Data', DATA],
  ], [2600, LARG - 2600], { colRotulo: 0, size: 20 }),
  quebra(),
  H1('Histórico de versões'),
  tabela(['Versão', 'Data', 'Autora', 'Descrição'], [
    ['1.0', DATA, 'Karen (Test Lead)', 'Versão inicial: execução manual no celular, automação dos CT-FUN-16 e 19 e consolidação dos resultados do Ciclo 1.'],
  ], [1000, 1400, 2200, LARG - 4600]),
  espaco(),
  H1('Sumário'),
  new TableOfContents('Sumário', { hyperlink: true, headingStyleRange: '1-2' }),
  P('Se o sumário aparecer vazio, clique com o botão direito sobre ele e escolha "Atualizar campo".', { run: { italics: true, size: 18, color: '666666' } }),
  quebra(),
];

const s1 = [
  H1('1 Identificador do relatório'),
  P(`Este documento é o Relatório de Resumo de Testes **${ID_DOC} v${VERSAO}** do projeto EpData. Ele resume o Ciclo 1 (Testes Funcionais), definido no Plano de Teste EPD-PT-001 v2.0 e projetado no documento de Análise e Projeto dos Testes EPD-PRJ-001 v2.0. A estrutura segue o Test Summary Report da norma IEEE Std 829 (Standard for Software and System Test Documentation).`),
];

const s2 = [
  H1('2 Introdução'),
  H2('2.1 Propósito'),
  P('Registrar os resultados da execução dos 37 casos de teste funcionais do Ciclo 1, avaliar o sistema em relação aos critérios de saída do plano e recomendar a próxima ação: avançar ou não para o Ciclo 2.'),
  H2('2.2 Escopo'),
  P('O ciclo verifica, por caixa-preta, a Calculadora Estatística do EpData (aplicativo React Native/Expo e API Node.js/Express) contra os requisitos do recorte. Os Ciclos 2 (usabilidade), 3 (integração) e 4 (regressão) ficam fora deste relatório.'),
  tabela(['Item de teste', 'Requisitos', 'Casos'], [
    ['IT-01 Entrada manual de dados', 'RF01, RN01', 'CT-FUN-01 a 05'],
    ['IT-02 Importação e validação de arquivos', 'RF02, RF03, RN01, RN02', 'CT-FUN-06 a 14'],
    ['IT-03 Amostragem aleatória simples', 'RF04, RN03', 'CT-FUN-15 a 20 e 24'],
    ['IT-04 Menu central', 'RF05', 'CT-FUN-21'],
    ['IT-05 Cálculos, precisão e arredondamento', 'RF06, RNF04', 'CT-FUN-22, 23, 25 a 31'],
    ['IT-06 Fórmulas', 'RF07', 'CT-FUN-32 e 33'],
    ['IT-10 Compatibilidade de plataforma', 'RNF06', 'CT-FUN-34 a 37'],
  ], [4300, 2400, LARG - 6700]),
  legenda('Tabela 1 – Itens de teste do Ciclo 1'),
  H2('2.3 Documentos de referência'),
  P('Este relatório se baseia no Plano de Teste EPD-PT-001 v2.0 e no projeto de testes EPD-PRJ-001 v2.0. A estrutura segue o modelo de documentação de testes da **IEEE Std 829-2008** (Test Summary Report, Test Log e Anomaly Report). As referências completas estão na seção Referências, no final do documento.'),
  H2('2.4 Termos e siglas'),
  tabela(['Termo', 'Significado'], [
    ['CT-FUN-xx', 'Caso de teste funcional do EPD-PRJ-001'],
    ['RF / RN / RNF', 'Requisito funcional / regra de negócio / requisito não funcional'],
    ['DEF-xx', 'Relatório de anomalia (defeito) registrado neste ciclo'],
    ['S1 a S4', 'Severidade do defeito, conforme o Quadro 11 do EPD-PT-001 (S1 = crítica, S4 = cosmética)'],
    ['Pass rate', 'Taxa de sucesso = casos aprovados ÷ casos executados'],
    ['D01 a D19', 'Conjuntos da massa de dados do Quadro 9 do EPD-PRJ-001'],
    ['N / n', 'Tamanho da população (dataset) / tamanho da amostra'],
  ], [2200, LARG - 2200], { colRotulo: 0 }),
];

const s3 = [
  H1('3 Resumo'),
  P(`Foram executados ${exec} dos 37 casos do Ciclo 1: **${aprov} aprovados**, **${reprov} reprovados** e **${bloq} bloqueados**. A taxa de sucesso foi de **${pct(aprov, exec)}**. Foram registradas 8 anomalias: 2 de severidade S1 (crítica), 4 de severidade S2 (alta) e 2 de severidade S3 (média). Todas estão abertas.`),
  P('**Itens testados.** Aplicativo EpData (frontend em Expo SDK 54 / React Native 0.81) e API do backend (Node.js/Express com SQLite), ambos no commit `8289705` da branch `ciclo1-Teste`. O frontend tinha uma atualização local de patch do Expo (expo 54.0.37, expo-file-system 19.0.24), feita para abrir o app no Expo Go.'),
  P('**Ambiente.** A execução manual foi feita em um Samsung Galaxy A51 com Android 13, com o aplicativo aberto no Expo Go (SDK 54) e o backend rodando no computador da equipe, na mesma rede Wi-Fi. Os CT-FUN-16 e 19 foram automatizados em Jest contra o mesmo backend. O CT-FUN-37 foi verificado por inspeção da configuração do projeto.'),
  tabela(['Item', 'Declarado no plano', 'Efetivamente utilizado'], [
    ['Build', 'Build de teste do app + servidor de staging', 'Commit 8289705 do app e do backend'],
    ['Servidor', 'Staging', 'backend/server.js local (Node.js v24.19.0, Linux), acessado via Wi-Fi'],
    ['Dispositivos', 'DV-01 (Android 11), DV-02 (Android recente), DV-04 (iOS 15), DV-05 (iOS recente)', 'Samsung Galaxy A51, Android 13, Expo Go (SDK 54). Não corresponde a nenhum DV do plano (ver a seção 4).'],
    ['Ferramentas', 'Jest/Supertest (PT-03), planilha de referência', 'Execução manual com captura de tela; Jest 29.7 + jest-junit 16; script Node.js para a execução complementar pela API; oráculo em Python com frações exatas'],
    ['Massa de dados', 'Quadro 9 do EPD-PRJ-001', 'D01 a D19 gerados por script, com o SHA-256 de cada arquivo em catalogo.json; todos com no máximo 5 MB'],
  ], [1700, 3300, LARG - 5000]),
  legenda('Tabela 2 – Ambiente declarado e ambiente utilizado'),
  P('**Conclusão em uma frase.** O núcleo de cálculo está correto, mas a amostragem aleatória simples não existe e a importação recusa arquivos válidos. O Ciclo 1 não atinge os critérios de saída, e a recomendação é não avançar para o Ciclo 2 antes de corrigir os defeitos DEF-01, DEF-02 e DEF-05.'),
];

const s4 = [
  H1('4 Variações'),
  P('Esta seção registra as diferenças entre o que foi planejado (EPD-PT-001 e EPD-PRJ-001) e o que foi executado, com a justificativa de cada uma.'),
  tabela(['Variação', 'Casos', 'Justificativa e efeito'], [
    ['Um único aparelho, diferente dos DV do plano', 'todos os manuais', 'A execução usou um Samsung Galaxy A51 com Android 13 e o app no Expo Go, não uma build instalada. Os resultados funcionais valem para essa configuração.'],
    ['Casos de plataforma bloqueados', '34, 35, 36', 'Exigem Android 11, iOS 15 e as versões mais recentes de Android e iOS. Não houve esses aparelhos, então o status é **Bloqueado**. Mesmo com eles, o passo 3 (importar D02) falharia por causa do DEF-01, e o CT-FUN-35 também pelo DEF-07.'],
    ['Status anotado no celular revisto na consolidação', '09, 34, 35, 36', 'Os quatro foram anotados como "aprovado". **09:** o arquivo foi rejeitado, mas com a mensagem sobre o cabeçalho (\'valores\'), e o resultado esperado pede uma mensagem sobre as células vazias; sem o cabeçalho, o D04 é aceito com N = 97 (DEF-04). Por isso ficou **Reprovado**. **34 a 36:** executados só em Android 13, ficaram **Bloqueados**.'],
    ['Arquivo da massa editado', '10, 11', 'O D05 e o D06 têm a linha de cabeçalho "valores", que o app rejeita (DEF-01). A testadora removeu essa linha para verificar a regra RN02, e os arquivos foram rejeitados pelos valores nulos e não numéricos, como esperado: status **Aprovado**. As capturas são da 1ª tentativa, com cabeçalho.'],
    ['Casos sem captura de tela', '14, 15, 18, 20, 21, 24', 'O resultado vem do registro da testadora. Nos 14, 15, 18 e 24 ele coincide com a execução complementar pela API e com telas capturadas em outros casos.'],
    ['Entrada do CT-FUN-02 diferente do D12', '02', 'A captura mostra 6 itens porque foi digitado um "2" a mais. Sinais e decimais foram preservados. O D12 exato, com N = 5, aparece no CT-FUN-29. O status Aprovado foi mantido.'],
    ['Exibição de números longos', '28', 'Na tela, média e mediana aparecem como 1000000010.0000, com o último "0" quebrado para a linha de baixo. O valor está completo e correto, então o caso foi aprovado. A quebra de linha fica como observação de usabilidade para o Ciclo 2.'],
    ['CT-FUN-37, passo 3 (instalar em Android 10)', '37', 'Não executado por falta de aparelho; os passos 1 e 2 já reprovam o caso. Os mínimos de SO foram lidos dos padrões do Expo SDK 54 e do React Native 0.81, porque o projeto Expo gerenciado não tem build.gradle nem Podfile.'],
    ['Jest sem Supertest', '16, 19', 'Os scripts usam fetch contra o servidor em execução, que é o mesmo cenário do "servidor de staging" previsto.'],
    ['CT-FUN-24 sem planilha de referência', '24', 'Como o sistema não exibe a amostra, não havia 25 valores para copiar para a planilha. O caso reprovou no passo 1.'],
    ['Resultados que dependem de hipóteses', '13, 14, 23, 25, 27', 'Avaliados conforme as hipóteses AT-03 a AT-06 do projeto. "Amodal" foi aceito como equivalente a "sem moda" (AT-03).'],
  ], [2500, 1300, LARG - 3800]),
  legenda('Tabela 3 – Variações entre o planejado e o executado'),
];

const s5 = [
  H1('5 Avaliação de abrangência'),
  P('Os 37 casos projetados foram implementados com os mesmos identificadores, requisitos, pré-condições, entradas, passos e resultados esperados do EPD-PRJ-001. Os 12 requisitos atribuídos ao Ciclo 1 têm ao menos um caso executado. A matriz abaixo liga cada requisito ao caso projetado, à forma de execução e ao resultado.'),
  tabela(['Requisito', 'Casos projetados', 'Execução', 'Resultado'], [
    ['RF01', 'CT-FUN-01 a 05', 'Manual (celular)', '5 Aprovados'],
    ['RF02', 'CT-FUN-06, 07, 08, 13, 14, 34–36', 'Manual (celular)', '1 Aprovado, 4 Reprovados, 3 Bloqueados'],
    ['RF03', 'CT-FUN-06, 07, 09–12', 'Manual (celular)', '3 Aprovados, 3 Reprovados'],
    ['RF04', 'CT-FUN-15–20, 24', 'Jest (16, 19) + manual', '1 Aprovado, 6 Reprovados'],
    ['RF05', 'CT-FUN-21', 'Manual (celular)', '1 Aprovado'],
    ['RF06', 'CT-FUN-22–31, 33, 34–36', 'Manual (celular)', '9 Aprovados, 2 Reprovados, 3 Bloqueados'],
    ['RF07', 'CT-FUN-32, 33', 'Manual (celular)', '1 Aprovado, 1 Reprovado'],
    ['RN01', 'CT-FUN-01–07, 12–14', 'Manual (celular)', '6 Aprovados, 4 Reprovados'],
    ['RN02', 'CT-FUN-09–11, 13', 'Manual (celular)', '2 Aprovados, 2 Reprovados'],
    ['RN03', 'CT-FUN-15–19', 'Jest (16, 19) + manual', '5 Reprovados'],
    ['RNF04', 'CT-FUN-28, 30, 31', 'Manual (celular)', '3 Aprovados'],
    ['RNF06', 'CT-FUN-34–37', 'Manual (34–36) + inspeção (37)', '1 Reprovado, 3 Bloqueados'],
  ], [1200, 3000, 2400, LARG - 6600]),
  legenda('Tabela 4 – Matriz de rastreabilidade (requisito → caso → execução → resultado)'),
  P('Um caso que cobre mais de um requisito é contado em cada um deles.'),
  P('**O que não foi coberto.** Os CT-FUN-34, 35 e 36 não foram executados por falta dos aparelhos exigidos (Android 11, iOS 15 e versões mais recentes). O passo 3 do CT-FUN-37, a tentativa de instalação em Android 10, também não. Com isso, o requisito RNF06 foi verificado apenas por inspeção da configuração. Os aspectos visuais foram verificados em um único aparelho, Android 13 com Expo Go.'),
  P('**Técnicas aplicadas.** Partição de equivalência (entradas e arquivos válidos e inválidos), análise de valor-limite (N = 1, N = 4, 5, 8 e 10 para o tamanho da amostra), oráculo independente calculado com frações exatas e teste estatístico de uniformidade (CT-FUN-19).'),
];

const linhasCasos = casos.map(c => [n(c.caso), c.prioridade, c.status, c.defeito || '—']);
const s6 = [
  H1('6 Resumo dos resultados'),
  H2('6.1 Totais'),
  tabela(['Status', 'Quantidade', '% do total'], [
    ['Aprovado', String(aprov), pct(aprov, 37)],
    ['Reprovado', String(reprov), pct(reprov, 37)],
    ['Bloqueado', String(bloq), pct(bloq, 37)],
    ['**Total**', '**37**', '100%'],
  ], [3000, 2000, 2000], { colStatus: 0 }),
  legenda('Tabela 5 – Resultado da execução'),
  item(`**Executados:** ${exec} de 37 (${pct(exec, 37)}).`),
  item(`**Taxa de sucesso (aprovados ÷ executados):** ${aprov} ÷ ${exec} = **${pct(aprov, exec)}**.`),
  item(`**Prioridade Alta:** ${nAlta} casos; ${altaA + altaR} executados (${altaA} aprovados, ${altaR} reprovados) e ${altaB} bloqueados (CT-FUN-34 e 35).`),
  item(`**Prioridade Média:** ${medA + medR + medB} casos; ${medA} aprovados, ${medR} reprovados e ${medB} bloqueado (CT-FUN-36).`),
  H2('6.2 Distribuição por item de teste'),
  tabela(['Item', 'Aprovado', 'Reprovado', 'Bloqueado'], [
    ['IT-01 Entrada manual', '5', '0', '0'],
    ['IT-02 Importação de arquivos', '4', '5', '0'],
    ['IT-03 Amostragem', '1', '6', '0'],
    ['IT-04 Menu central', '1', '0', '0'],
    ['IT-05 Cálculos e precisão', '8', '1', '0'],
    ['IT-06 Fórmulas', '1', '1', '0'],
    ['IT-10 Plataformas', '0', '1', '3'],
  ], [4000, 1600, 1600, LARG - 7200]),
  legenda('Tabela 6 – Resultados por item de teste'),
  H2('6.3 Critérios de saída (EPD-PT-001, Quadro 15)'),
  tabela(['Critério', 'Meta', 'Obtido', 'Situação'], [
    ['CT executados', '37', String(exec), 'Não atingido'],
    ['Pass rate', '≥ 95%', pct(aprov, exec), 'Não atingido'],
    ['CT de prioridade Alta executados', '100%', `${pct(altaA + altaR, nAlta)} (${altaA + altaR} de ${nAlta})`, 'Não atingido'],
    ['Defeitos S1 e S2 em aberto', '0', '6 (DEF-01, 02, 04, 05, 07, 08)', 'Não atingido'],
  ], [3200, 1200, 2700, LARG - 7100]),
  legenda('Tabela 7 – Critérios de saída do Ciclo 1'),
  H2('6.4 Resultado por caso'),
  P('O registro completo de cada caso (resultado esperado, resultado obtido, evidência e observações) está no Anexo A. As capturas de tela estão no Anexo C.'),
  tabela(['Caso', 'Prior.', 'Status', 'Defeito'], linhasCasos, [1500, 1500, 2200, LARG - 5200], { colStatus: 2 }),
  legenda('Tabela 8 – Status por caso'),
  H2('6.5 Anomalias'),
  P('Foram registradas 8 anomalias, todas na situação **Novo**, ou seja, nenhuma resolvida neste ciclo. A severidade segue o Quadro 11 do EPD-PT-001. O relatório completo de cada anomalia está no Anexo B.'),
  tabela(['ID', 'Anomalia', 'Severidade', 'Casos'], defeitos.map(d => [d.id, d.titulo, d.campos['Severidade'], d.campos['Casos'].replace(/CT-FUN-/g, '')]),
    [900, 4100, 1500, LARG - 6500]),
  legenda('Tabela 9 – Anomalias registradas'),
  P('**Distribuição:** 2 S1, 4 S2, 2 S3 e 0 S4. Os requisitos mais afetados são RF04 e RN03 (amostragem), sem nenhum caso aprovado além do CT-FUN-20, e RF02, RF03 e RN02 (importação).'),
];

const s7 = [
  H1('7 Avaliação'),
  H2('7.1 Qualidade do sistema'),
  P('**Pontos fortes.** A entrada manual (IT-01) funciona como projetado: aceita inteiros, decimais e negativos, recusa entradas inválidas e vazias com mensagem clara e não cria dataset. Os cálculos populacionais e amostrais (IT-05) estão corretos com 4 casas, inclusive com valores grandes (D16, sem erro de cancelamento) e no caso de empate da NBR 5891 (30,7312). As fórmulas de variância são coerentes com os divisores N e n − 1 (CT-FUN-33).'),
  P('**Pontos fracos.** Os problemas se concentram em três funções:'),
  item('**Importação de arquivos (IT-02):** qualquer arquivo com linha de cabeçalho é recusado (DEF-01). A mensagem cita o cabeçalho ("Valor inválido encontrado: \'valores\'") e não ajuda o usuário a corrigir o arquivo. Sem o cabeçalho, células vazias passam sem aviso (DEF-04).'),
  item('**Amostragem (IT-03):** no celular, a única indicação é a mensagem "Calculando sobre uma amostra de 25 elementos (25% do total)". Nenhuma tela mostra os valores sorteados, e os cálculos usam o dataset inteiro (DEF-02, S1).'),
  item('**Casos-limite e fórmulas:** com N = 1, a moda aparece como "Amodal" e a amostra como "0 elementos" (DEF-05, DEF-03). Só 2 das 5 medidas exibem fórmula (DEF-06).'),
  H2('7.2 Riscos residuais'),
  tabela(['Risco', 'Probabilidade', 'Impacto', 'Origem'], [
    ['O usuário toma medidas do dataset inteiro como se fossem de uma amostra', 'Alta', 'Alto', 'DEF-02'],
    ['O usuário não consegue importar planilhas comuns, que têm cabeçalho', 'Alta', 'Alto', 'DEF-01'],
    ['Dados com células vazias são aceitos sem aviso depois de corrigido o DEF-01', 'Média', 'Alto', 'DEF-04'],
    ['Falhas específicas de plataforma não detectadas (Android 11, iOS)', 'Média', 'Médio', 'CT-FUN-34 a 36 bloqueados'],
    ['Diferenças entre o Expo Go e a build final instalada', 'Baixa', 'Médio', 'Variação de ambiente'],
  ], [4400, 1500, 1300, LARG - 7200]),
  legenda('Tabela 10 – Riscos residuais'),
  H2('7.3 Adequação da suíte de testes'),
  P('A suíte se mostrou adequada. Os casos de valor-limite e de oráculo independente encontraram defeitos que um teste só do fluxo principal deixaria passar: N = 1 (CT-FUN-27), a regra ⌈0,25 × N⌉ (CT-FUN-17), a uniformidade estatística (CT-FUN-19) e a frequência de valores repetidos (CT-FUN-16). Os casos com arquivos inválidos (CT-FUN-09 a 11) mostraram que a validação de nulos e de não numéricos funciona, mas só depois de retirar o cabeçalho.'),
  H2('7.4 Recomendação'),
  P('O Ciclo 1 **não atinge os critérios de saída**. Pelo critério de suspensão do plano (seção 8.5 do EPD-PT-001), um S1 que impede mais de 30% dos casos restantes suspende o ciclo. O DEF-02 sozinho afeta 6 casos, e o DEF-01 reprova ou bloqueia outros 8 (e obriga a editar o arquivo em mais 2). A recomendação é:'),
  num('**não avançar para o Ciclo 2** antes de corrigir DEF-01, DEF-02 e DEF-05;'),
  num('reexecutar os casos afetados (CT-FUN-06 a 19, 24 e 27) depois das correções, incluindo os CT-FUN-09 a 14 no Ciclo 4, já que o DEF-04 e o DEF-08 devem aparecer como falhas próprias;'),
  num('obter aparelhos Android 11 e iOS para executar os CT-FUN-34 a 36;'),
  num('definir no projeto como a API deve expor os elementos sorteados da amostra, para que os CT-FUN-16 e 19 possam verificá-los.'),
];

const s8 = [
  H1('8 Resumo das atividades'),
  tabela(['Etapa', 'Atividade', 'Data / período', 'Produto'], [
    ['1', 'Preparação do ambiente (backend local, app no Expo Go, rede Wi-Fi)', DATA, 'README.md, roteiro de execução'],
    ['2', 'Geração e conferência da massa de dados D01–D19', DATA, 'massa-de-dados/ e catalogo.json'],
    ['3', 'Implementação da suíte (roteiro manual, Jest, script da API)', DATA, 'roteiro-execucao-celular.md, automacao/'],
    ['4', 'Execução manual no celular', `${DATA}, 15h00–19h30`, '40 capturas de tela no Drive (uma pasta ctxx por caso)'],
    ['4', 'Execução automática dos CT-FUN-16 e 19 (Jest)', `${DATA}, 20h04–20h06`, 'JSON de evidência e capturas do terminal'],
    ['4', 'Execução complementar pela API (diagnóstico de defeitos)', `${DATA}, 18h48`, 'resultados/automacao/'],
    ['5', 'Registro de evidências e de anomalias', DATA, 'diario-de-testes.csv, defeitos.md, índice de evidências'],
    ['6', 'Consolidação e relatório', DATA, 'Este documento'],
  ], [800, 3800, 2000, LARG - 6600]),
  legenda('Tabela 11 – Atividades do Ciclo 1'),
  P('**Recursos.** Uma testadora (Líder de Testes), um computador Linux com o backend e as ferramentas de automação e um celular Samsung Galaxy A51 (Android 13).'),
  P('**Artefatos.** Todos estão no repositório, em `testes/ciclo-1-funcionais/`: diário (`resultados/diario-de-testes.csv`), resumo (`resultados/resumo-execucao.md`), anomalias (`resultados/defeitos.md`), índice de evidências (`evidencias/INDICE-EVIDENCIAS.md`), relatório JUnit (`resultados/automacao/junit-ciclo1.xml`) e massa de dados (`massa-de-dados/`). As capturas originais estão no Google Drive, na pasta "Imagens teste Epdata".'),
];

const s9 = [
  H1('9 Aprovações'),
  P('As pessoas abaixo aprovam este relatório e a recomendação da seção 7.4.'),
  new Table({
    width: { size: LARG, type: WidthType.DXA }, columnWidths: [2600, 2400, 2400, LARG - 7400],
    rows: [
      new TableRow({ tableHeader: true, children: ['Nome', 'Papel', 'Assinatura', 'Data'].map((c, i) => celula(c, [2600, 2400, 2400, LARG - 7400][i], { fill: COR_CAB, bold: true })) }),
      ...[['Karen', 'Líder de Testes'], ['', 'Representante do desenvolvimento'], ['', 'Professor responsável']].map(([nome, papel]) =>
        new TableRow({ height: { value: 800, rule: 'atLeast' }, children: [nome, papel, '', ''].map((c, i) => celula(c, [2600, 2400, 2400, LARG - 7400][i])) })),
    ],
  }),
];

// Anexo A – registro de teste (paisagem)
const larA = [1000, 1150, 650, 2700, 3250, 950, 1300, LARG_PAIS - 11000];
const anexoA = [
  H1('Anexo A – Registro de teste (Test Log)'),
  P('Um registro por caso, com os campos exigidos: identificador, requisito, prioridade, resultado esperado, resultado obtido, status, evidência e defeito. "Drive ctxx" indica a pasta da captura no Google Drive; as imagens estão no Anexo C.', { run: { size: 20 } }),
  tabela(['Caso', 'Requisitos', 'Prior.', 'Resultado esperado', 'Resultado obtido', 'Status', 'Evidência', 'Defeito'],
    casos.map(c => {
      const caps = capturas[c.caso] || [];
      const pastas = [...new Set(caps.map(x => x.pasta))];
      const ev = c.tipo.startsWith('Automatizado') ? `Jest: ${(c.evidencia.match(/execucao-[^ |]+\.json/) || [''])[0]}; Drive ${pastas.join(', ')}`
        : caps.length ? `Drive ${pastas.join(', ')} (${caps.length})` : c.caso === 'CT-FUN-37' ? 'JSON (inspeção)' : 'Registro da testadora';
      return [c.caso, c.requisitos.replace(/;/g, ','), c.prioridade, c.resultado_esperado, c.resultado_obtido, c.status, `${c.tipo}. ${ev}`, c.defeito || '—'];
    }), larA, { size: 15, colStatus: 5, cantSplit: false }),
];

// Anexo B – relatórios de anomalia
const anexoB = [H1('Anexo B – Relatórios de anomalia (Anomaly Reports)'),
  P('Formato do Anomaly Report da IEEE 829. Todas as anomalias foram registradas em 08/12/2026 pela Líder de Testes e estão na situação Novo.')];
for (const d of defeitos) {
  const c = d.campos;
  anexoB.push(H2(`${d.id} – ${d.titulo}`), tabela(['Campo', 'Valor'], [
    ['Identificador', d.id],
    ['Data / autora', `${DATA} / Karen (Test Lead)`],
    ['Contexto', `Build: ${c['Build / commit']}. Casos: ${c['Casos']}. Requisitos: ${c['Requisitos']}.`],
    ['Descrição', c['Descrição']],
    ['Como reproduzir', c['Como reproduzir']],
    ['Severidade', c['Severidade']],
    ['Situação', 'Novo (aberto)'],
    ['Local provável', c['Local provável']],
    ['Evidência', c['Evidência']],
  ], [2000, LARG - 2000], { colRotulo: 0 }), espaco());
}

// Anexo C – evidências
let fig = 0;
const faltando = [];
function blocoImagens(lista) {
  const out = [];
  const largas = lista.filter(x => /\.png$/i.test(x.nome));
  const celulares = lista.filter(x => !/\.png$/i.test(x.nome));
  const img = (x, larguraPx) => {
    const p = imagensLocais[x.nome.normalize('NFC')];
    fig++;
    const leg = `Figura ${fig} – ${x.desc} (${x.pasta}/${x.nome})`;
    if (!p) {
      faltando.push(x.nome);
      return [new Paragraph({ alignment: AlignmentType.CENTER, children: [new ExternalHyperlink({ link: `https://drive.google.com/file/d/${x.id}/view`, children: [new TextRun({ text: `[imagem no Drive: ${x.nome}]`, style: 'Hyperlink', size: 16 })] })] }), legenda(leg)];
    }
    const buf = fs.readFileSync(p); const d = dimensoes(buf);
    return [new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 0, after: 0 }, children: [new ImageRun({ type: d.tipo, data: buf, transformation: { width: larguraPx, height: Math.round(larguraPx * d.h / d.w) } })] }),
      new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 40, after: 120 }, children: [new TextRun({ text: leg, italics: true, size: 15 })] })];
  };
  for (const x of largas) out.push(...img(x, 600));
  const porLinha = 3, larg = Math.floor(LARG / porLinha);
  for (let i = 0; i < celulares.length; i += porLinha) {
    const grupo = celulares.slice(i, i + porLinha);
    out.push(new Table({
      width: { size: larg * porLinha, type: WidthType.DXA }, columnWidths: Array(porLinha).fill(larg),
      rows: [new TableRow({ cantSplit: true, children: Array.from({ length: porLinha }, (_, k) => new TableCell({
        width: { size: larg, type: WidthType.DXA }, borders: semBordas, margins: { left: 60, right: 60 },
        children: grupo[k] ? img(grupo[k], 180) : [new Paragraph({ children: [] })],
      })) })],
    }));
  }
  return out;
}
const anexoC = [H1('Anexo C – Evidências (capturas de tela)'),
  P(`Capturas feitas durante a execução manual (Samsung Galaxy A51, Android 13, Expo Go) e da execução dos testes automáticos. Os originais estão no Google Drive, na pasta "Imagens teste Epdata" (${DRIVE}), com uma subpasta ctxx por caso. Algumas capturas foram salvas na pasta de outro caso; aqui cada uma aparece no caso a que pertence, identificado pelo conteúdo da tela e pela ordem dos horários. Uma mesma captura pode servir de evidência para mais de um caso.`)];
for (const c of casos) {
  const lista = capturas[c.caso] || [];
  anexoC.push(H2(`${c.caso} – ${c.titulo}`));
  anexoC.push(P(`**Status:** ${c.status}${c.defeito ? ` · **Defeito:** ${c.defeito}` : ''}. **Obtido:** ${c.resultado_obtido}`, { run: { size: 19 } }));
  if (lista.length) anexoC.push(...blocoImagens(lista));
  else anexoC.push(P(c.caso === 'CT-FUN-37' ? 'Inspeção de código; evidência em JSON (evidencias/CT-FUN-37/).' : c.status === 'Bloqueado' ? 'Não executado (bloqueado); sem captura.' : 'Sem captura de tela; resultado registrado pela testadora no diário de testes.', { run: { italics: true, size: 19 } }));
}


// Referências (final do documento)
const refP = (partes) => new Paragraph({ alignment: AlignmentType.LEFT, spacing: { after: 200, line: 240 }, children: partes.map(([t, o]) => new TextRun({ text: t, ...(o || {}) })) });
const referencias = [
  H1('Referências'),
  refP([['ASSOCIAÇÃO BRASILEIRA DE NORMAS TÉCNICAS. '], ['NBR 5891', { bold: true }], [': regras de arredondamento na numeração decimal. Rio de Janeiro: ABNT, 2014.']]),
  refP([['EPDATA. '], ['Análise e Projeto dos Testes', { bold: true }], [': EPD-PRJ-001 v2.0 (Trabalho 2). Itacoatiara: UFAM/ICET, 2026.']]),
  refP([['EPDATA. '], ['Plano de Teste de Software', { bold: true }], [': EPD-PT-001 v2.0 (Trabalho 1). Itacoatiara: UFAM/ICET, 2026.']]),
  refP([['GRAHAM, Dorothy; VAN VEENENDAAL, Erik; EVANS, Isabel; BLACK, Rex. '], ['Foundations of Software Testing', { bold: true }], [': ISTQB Certification. London: Cengage Learning, 2007.']]),
  refP([['INSTITUTE OF ELECTRICAL AND ELECTRONICS ENGINEERS. '], ['IEEE Std 829-2008', { bold: true }], [': IEEE Standard for Software and System Test Documentation. New York: IEEE, 2008. DOI: 10.1109/IEEESTD.2008.4578383. '], ['Modelo de documentação adotado neste relatório (Test Summary Report, Test Log e Anomaly Report).', { italics: true }]]),
  refP([['INTERNATIONAL ORGANIZATION FOR STANDARDIZATION; INTERNATIONAL ELECTROTECHNICAL COMMISSION; INSTITUTE OF ELECTRICAL AND ELECTRONICS ENGINEERS. '], ['ISO/IEC/IEEE 29119-3:2021', { bold: true }], [': Software and systems engineering – Software testing – Part 3: Test documentation. Geneva: ISO, 2021.']]),
];

// ---------- documento ----------
const cabecalho = new Header({ children: [new Paragraph({ alignment: AlignmentType.RIGHT, border: { bottom: { style: BorderStyle.SINGLE, size: 4, color: '8EA9C1', space: 4 } },
  children: [new TextRun({ text: `${ID_DOC} v${VERSAO} – Relatório de Resumo de Testes – Ciclo 1`, size: 16, color: '555555' })] })] });
const rodape = new Footer({ children: [new Paragraph({ alignment: AlignmentType.CENTER,
  children: [new TextRun({ size: 16, color: '555555', children: ['Página ', PageNumber.CURRENT, ' de ', PageNumber.TOTAL_PAGES] })] })] });
const retrato = { page: { size: A4, margin: MARGEM } };

const doc = new Document({
  creator: 'Karen (Test Lead)', title: `${ID_DOC} – Relatório de Resumo de Testes – Ciclo 1`, description: 'Test Summary Report (IEEE 829) do Ciclo 1 do EpData',
  features: { updateFields: true },
  styles: {
    default: { document: { run: { font: FONTE, size: 22 }, paragraph: { spacing: { after: 120, line: 288 } } } },
    paragraphStyles: [
      { id: 'Heading1', name: 'Heading 1', basedOn: 'Normal', next: 'Normal', quickFormat: true, run: { font: FONTE, size: 30, bold: true, color: '1F3864' }, paragraph: { spacing: { before: 360, after: 160 }, keepNext: true, keepLines: true, outlineLevel: 0 } },
      { id: 'Heading2', name: 'Heading 2', basedOn: 'Normal', next: 'Normal', quickFormat: true, run: { font: FONTE, size: 25, bold: true, color: '2F5496' }, paragraph: { spacing: { before: 240, after: 120 }, keepNext: true, keepLines: true, outlineLevel: 1 } },
      { id: 'Heading3', name: 'Heading 3', basedOn: 'Normal', next: 'Normal', quickFormat: true, run: { font: FONTE, size: 22, bold: true, color: '2F5496' }, paragraph: { spacing: { before: 200, after: 80 }, keepNext: true, keepLines: true, outlineLevel: 2 } },
    ],
  },
  numbering: { config: [
    { reference: 'marcadores', levels: [
      { level: 0, format: LevelFormat.BULLET, text: '•', alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 567, hanging: 283 } } } },
      { level: 1, format: LevelFormat.BULLET, text: '–', alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 1134, hanging: 283 } } } }] },
    { reference: 'numeros', levels: [{ level: 0, format: LevelFormat.DECIMAL, text: '%1.', alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 567, hanging: 340 } } } }] },
  ] },
  sections: [
    { properties: retrato, children: capa },
    { properties: retrato, headers: { default: cabecalho }, footers: { default: rodape },
      children: [...s1, ...s2, ...s3, ...s4, ...s5, ...s6, ...s7, ...s8, ...s9] },
    { properties: { page: { size: { ...A4, orientation: PageOrientation.LANDSCAPE }, margin: MARGEM } }, headers: { default: cabecalho }, footers: { default: rodape }, children: anexoA },
    { properties: retrato, headers: { default: cabecalho }, footers: { default: rodape }, children: [...anexoB, quebra(), ...anexoC, quebra(), ...referencias] },
  ],
});

fs.writeFileSync(SAIDA, await Packer.toBuffer(doc));
console.log(`gerado: ${SAIDA}`);
console.log(`figuras: ${fig}; imagens encontradas: ${fig - faltando.length}; sem arquivo local: ${faltando.length}`);
