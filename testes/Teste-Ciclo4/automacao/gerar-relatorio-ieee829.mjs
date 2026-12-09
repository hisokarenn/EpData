// Gera o Relatório de Resumo de Testes do Ciclo 4 (Regressão) no formato IEEE 829 (Test Summary Report), em .docx.
// Mesmo modelo do EPD-RRT-001 (Ciclo 1).
//
// Uso (a partir de testes/Teste-Ciclo4/automacao, depois de `node consolidar-ciclo4.mjs`):
//   node gerar-relatorio-ieee829.mjs
// Fonte: ../resultados/execucao-ciclo4.json (casos, passos, defeitos) e ../resultados/automacao/diario-rodada1-com-cabecalho.csv.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  Document, Packer, Paragraph, TextRun, HeadingLevel, AlignmentType, Table, TableRow, TableCell,
  WidthType, ShadingType, BorderStyle, Header, Footer, PageNumber, PageBreak,
  TableOfContents, PageOrientation, LevelFormat, VerticalAlign, ImageRun,
} from 'docx';

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const CICLO = path.resolve(AQUI, '..');
const SAIDA = path.join(CICLO, 'EPD-RRT-004_Relatorio_Resumo_Testes_Ciclo4_IEEE829.docx');

const ID_DOC = 'EPD-RRT-004';
const VERSAO = '1.0';
const DATA = '09/12/2026';

// ---------- dados ----------
const dados = JSON.parse(fs.readFileSync(path.join(CICLO, 'resultados', 'execucao-ciclo4.json'), 'utf-8'));
const casos = dados.casos;
const reg = casos.filter(c => c.caso.startsWith('CT-REG'));
const suite16 = casos.find(c => c.caso === 'CT-FUN-16');
const defeitos = dados.defeitos;
const T = dados.totais;
const DIR_CAPT = path.join(CICLO, 'evidencias', 'capturas-terminal');
const hist = dados.historico;
const oficial = hist.filter(h => h.classificacao.startsWith('Oficial'));
const hhmm = iso => { const d = new Date(iso); return `${String(d.getHours()).padStart(2, '0')}h${String(d.getMinutes()).padStart(2, '0')}`; };
const OF_INI = hhmm(oficial.map(h => h.inicio).sort()[0]);
const OF_FIM = hhmm(oficial.map(h => h.inicio).sort().at(-1));
const reg08 = casos.find(c => c.caso === 'CT-REG-08');
const fmtS = x => x.toFixed(2).replace('.', ',');
const T08 = `${reg08.tempos.map(fmtS).join(' s, ')} s (média ${fmtS(reg08.tempos.reduce((a, b) => a + b, 0) / reg08.tempos.length)} s)`;
const semLinks = s => String(s ?? '').replace(/\[([^\]]+)\]\(([^)]+)\)/g, '$1').replace(/`/g, '');

// ---------- estilo (igual ao EPD-RRT-001) ----------
const FONTE = 'Arial';
const COR_CAB = 'D9E2F3';
const COR_STATUS = { Aprovado: 'E2EFDA', Reprovado: 'FBE2D5', Bloqueado: 'FFF2CC' };
const A4 = { width: 11906, height: 16838 };
const MARGEM = { top: 1701, left: 1701, bottom: 1134, right: 1134 };
const LARG = A4.width - MARGEM.left - MARGEM.right;
const LARG_PAIS = A4.height - MARGEM.left - MARGEM.right;
const borda = { style: BorderStyle.SINGLE, size: 4, color: '8EA9C1' };
const bordas = { top: borda, bottom: borda, left: borda, right: borda };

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
const item = (t, nivel = 0) => new Paragraph({ numbering: { reference: 'marcadores', level: nivel }, alignment: AlignmentType.JUSTIFIED, children: runs(t) });
const num = t => new Paragraph({ numbering: { reference: 'numeros', level: 0 }, alignment: AlignmentType.JUSTIFIED, children: runs(t) });
const quebra = () => new Paragraph({ children: [new PageBreak()] });

function celula(texto, largura, o = {}) {
  const linhas = Array.isArray(texto) ? texto : [texto];
  return new TableCell({
    width: { size: largura, type: WidthType.DXA }, borders: bordas,
    margins: { top: 50, bottom: 50, left: 90, right: 90 }, verticalAlign: VerticalAlign.CENTER,
    shading: o.fill ? { fill: o.fill, type: ShadingType.CLEAR, color: 'auto' } : undefined,
    children: linhas.map(l => new Paragraph({ alignment: o.align || AlignmentType.LEFT, spacing: { before: 0, after: 0, line: 240 },
      children: runs(l, { size: o.size || 18, bold: o.bold }) })),
  });
}
function tabela(cab, linhas, larguras, o = {}) {
  const total = larguras.reduce((a, b) => a + b, 0);
  return new Table({
    width: { size: total, type: WidthType.DXA }, columnWidths: larguras,
    rows: [
      new TableRow({ tableHeader: true, cantSplit: true, children: cab.map((c, i) => celula(c, larguras[i], { fill: COR_CAB, bold: true, size: o.size })) }),
      ...linhas.map(l => new TableRow({ cantSplit: o.cantSplit ?? true, children: l.map((c, i) => celula(c, larguras[i], {
        size: o.size, fill: o.colStatus === i ? COR_STATUS[String(c).replace(/\*/g, '')] : (o.colRotulo === i ? 'F2F2F2' : undefined), bold: o.colRotulo === i,
      })) })),
    ],
  });
}
let nTab = 0;
const legenda = t => new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 60, after: 200 }, children: [new TextRun({ text: `Tabela ${++nTab} – ${t}`, italics: true, size: 18 })] });
const espaco = () => new Paragraph({ spacing: { before: 0, after: 80 }, children: [] });

// ---------- números ----------
const pct = (a, b) => (100 * a / b).toFixed(1).replace('.', ',') + '%';
const exec = T.executados;
const n = s => s.replace('CT-REG-', '');

// ---------- capa e pré-textuais ----------
const capa = [
  new Paragraph({ spacing: { before: 2400, after: 120 }, alignment: AlignmentType.CENTER, children: [new TextRun({ text: 'UNIVERSIDADE FEDERAL DO AMAZONAS – ICET', bold: true, size: 24 })] }),
  new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 1600 }, children: [new TextRun({ text: 'Teste, Verificação e Validação de Software – AV3', size: 22 })] }),
  new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 200 }, children: [new TextRun({ text: 'EpData – Calculadora Estatística', size: 28 })] }),
  new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 200 }, children: [new TextRun({ text: 'Relatório de Resumo de Testes – Ciclo 4 (Testes de Regressão)', bold: true, size: 40 })] }),
  new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 1800 }, children: [new TextRun({ text: 'Test Summary Report conforme IEEE Std 829', italics: true, size: 24 })] }),
  tabela(['Campo', 'Valor'], [
    ['Identificador', `${ID_DOC} v${VERSAO}`],
    ['Documentos de origem', 'EPD-PT-001 v2.0 (Plano de Teste) e EPD-PRJ-001 v2.0 (Análise e Projeto dos Testes), seção 4.4'],
    ['Casos cobertos', 'CT-REG-01 a CT-REG-08 e suíte de regressão (seção 4.4.1)'],
    ['Build testada', 'Commit 697e0df, branch ciclo4-Teste'],
    ['Responsável', 'Karen – Líder de Testes (Test Lead)'],
    ['Data', DATA],
  ], [2600, LARG - 2600], { colRotulo: 0, size: 20 }),
  quebra(),
  H1('Histórico de versões'),
  tabela(['Versão', 'Data', 'Responsável', 'Descrição'], [
    ['1.0', DATA, 'Karen (Test Lead)', 'Versão inicial: automação e execução dos CT-REG-01 a 08 (Jest + Newman), reexecução da suíte de regressão, capturas de tela da execução oficial e consolidação dos resultados do Ciclo 4.'],
  ], [1000, 1400, 2200, LARG - 4600]),
  espaco(),
  H1('Sumário'),
  new TableOfContents('Sumário', { hyperlink: true, headingStyleRange: '1-2' }),
  P('Se o sumário aparecer vazio, clique com o botão direito sobre ele e escolha "Atualizar campo".', { run: { italics: true, size: 18, color: '666666' } }),
  quebra(),
];

// ---------- 1 a 9 ----------
const s1 = [
  H1('1 Identificador do relatório'),
  P(`Este documento é o Relatório de Resumo de Testes **${ID_DOC} v${VERSAO}** do projeto EpData. Ele resume o Ciclo 4 (Testes de Regressão), definido no Plano de Teste EPD-PT-001 v2.0 e projetado na seção 4.4 do documento de Análise e Projeto dos Testes EPD-PRJ-001 v2.0. A estrutura segue o Test Summary Report da norma IEEE Std 829 e é a mesma do relatório do Ciclo 1 (EPD-RRT-001).`),
];

const s2 = [
  H1('2 Introdução'),
  H2('2.1 Propósito'),
  P('Registrar os resultados da execução dos oito casos de regressão do Ciclo 4 e da suíte de regressão. O relatório também verifica se as mudanças feitas desde o Ciclo 1 afetaram o que já funcionava, avalia o ciclo pelo critério do procedimento PT-08 e recomenda a próxima ação.'),
  H2('2.2 Escopo'),
  P('O ciclo reexecuta, por regressão, os fluxos principais (CSV, XLSX e entrada manual), a matriz de rejeições, o conjunto de ouro de cálculos, o reteste de defeitos corrigidos, o teste rápido de compatibilidade e a regressão de desempenho. A suíte de regressão da seção 4.4.1 acrescenta os 31 casos de prioridade Alta dos Ciclos 1 e 3. Os Ciclos 2 (usabilidade) e 3 (integração) não são executados neste relatório.'),
  tabela(['Caso', 'Título', 'Requisitos', 'Prior.'], reg.map(c => [c.caso, c.titulo, c.requisitos, c.prioridade]), [1300, 3100, LARG - 5300, 900]),
  legenda('Casos de teste do Ciclo 4'),
  H2('2.3 Documentos de referência'),
  P('Este relatório se baseia no Plano de Teste EPD-PT-001 v2.0, no projeto de testes EPD-PRJ-001 v2.0 (seção 4.4 e procedimentos PT-03 e PT-08) e no relatório do Ciclo 1 (EPD-RRT-001). A estrutura segue o modelo de documentação de testes da **IEEE Std 829-2008** (Test Summary Report, Test Log e Anomaly Report). As referências completas estão na seção Referências, no final do documento.'),
  H2('2.4 Termos e siglas'),
  tabela(['Termo', 'Significado'], [
    ['CT-REG-xx', 'Caso de teste de regressão do EPD-PRJ-001 (seção 4.4)'],
    ['Suíte de regressão', 'CT-REG-01 a 08 e os 31 casos de prioridade Alta dos Ciclos 1 e 3 (seção 4.4.1)'],
    ['RF / RN / RNF', 'Requisito funcional / regra de negócio / requisito não funcional'],
    ['DEF-xx', 'Relatório de anomalia (defeito), registrado no Ciclo 1 e reexaminado neste ciclo'],
    ['S1 a S4', 'Severidade do defeito, conforme o Quadro 11 do EPD-PT-001 (S1 = crítica, S4 = cosmética)'],
    ['Pass rate', 'Taxa de sucesso = casos aprovados ÷ casos executados'],
    ['Execução oficial', `Execução de 09/12/2026, ${OF_INI}–${OF_FIM}, um caso por vez, com captura de tela do terminal; bases sem a linha de cabeçalho`],
    ['Jest / Newman', 'Ferramentas de execução automatizada previstas no procedimento PT-03'],
  ], [2200, LARG - 2200], { colRotulo: 0 }),
];

const s3 = [
  H1('3 Resumo'),
  P(`Foram executados ${exec} dos ${T.total} casos de regressão: **${T.aprovados} aprovado**, **${T.reprovados} reprovados** e **${T.bloqueados} bloqueados**. A taxa de sucesso foi de **${pct(T.aprovados, exec)}**. Na suíte de regressão, o caso automático CT-FUN-16 foi reexecutado e reprovado, e os CT-INT do Ciclo 3 ficaram bloqueados. **Nenhum defeito novo e nenhuma regressão** foram encontrados: todas as falhas reproduzem defeitos já registrados no Ciclo 1, todos ainda abertos.`),
  P('**Itens testados.** Aplicativo EpData (código do frontend em Expo SDK 54 / React Native 0.81) e API do backend (Node.js/Express com SQLite), no commit `697e0df` da branch `ciclo4-Teste`. Desde a build do Ciclo 1 (`8289705`), o código do app (`backend/src`, `frontend/src`, `app.json`) não mudou; mudaram só arquivos de dependências.'),
  P('**Ambiente.** Execução automatizada em Jest 29.7 e Newman 6 contra o backend local, sem dispositivo. Os scripts reproduzem a ação do usuário com o próprio código do app (parse da entrada e formatação dos resultados) e com as mesmas requisições que o app envia. As fórmulas e o tamanho de amostra exibido foram verificados por inspeção das telas.'),
  tabela(['Item', 'Declarado no plano', 'Efetivamente utilizado'], [
    ['Build', 'Build candidata (Android 11+ e iOS 15+)', 'Commit 697e0df (código do app idêntico ao da build 8289705)'],
    ['Servidor', 'Staging', 'backend/server.js local, porta 3999 (Node.js v24.19.0, Linux x64), banco SQLite descartável'],
    ['Dispositivos', 'DV-01, DV-02, DV-04 e DV-05', 'Nenhum: execução por API e inspeção do código do app (ver a seção 4)'],
    ['Rede', 'Wi-Fi (CT-REG-08)', 'Loopback: cliente e servidor na mesma máquina'],
    ['Ferramentas', 'Jest, Supertest, Newman e Maestro (PT-03)', 'Jest 29.7 + jest-junit 16 e Newman 6; Supertest e Maestro não usados'],
    ['Massa de dados', 'Quadro 9 do EPD-PRJ-001', 'Massa do Ciclo 1 mais variantes sem cabeçalho do D02, D03, D04, D05, D06 e D19, com SHA-256 conferido a cada uso'],
    ['Período', '28/11 a 30/11 (cronograma)', `09/12/2026. Execução oficial ${OF_INI}–${OF_FIM} (com capturas) e Newman pela linha de comando às 11h59. 1ª rodada às 10h58 com as bases originais. Histórico completo na seção 6.5.`],
  ], [1700, 3300, LARG - 5000]),
  legenda('Ambiente declarado e ambiente utilizado'),
  P('**Conclusão em uma frase.** Não houve regressão: o núcleo de cálculo e as validações continuam corretos. Mas a build candidata não corrige nenhum defeito, então os fluxos ponta a ponta continuam reprovando pela amostragem (DEF-02, S1) e pelas fórmulas (DEF-06), e o Ciclo 4 fica **Reprovado** pelo critério do PT-08.'),
];

const s4 = [
  H1('4 Variações'),
  P('Esta seção registra as diferenças entre o que foi planejado (EPD-PT-001 e EPD-PRJ-001) e o que foi executado, com a justificativa de cada uma.'),
  tabela(['Variação', 'Casos', 'Justificativa e efeito'], [
    ['Bases sem a linha de cabeçalho', '01, 02, 04, 08', `Os originais (D02, D03, D04, D05, D06, D19) são recusados pelo DEF-01, e com eles os casos param na importação. A 1ª rodada (10h58) usou os originais. A **execução oficial** (${OF_INI}–${OF_FIM}) usou variantes sem a linha "valores", como no CT-FUN-10 e 11 do Ciclo 1. O D02 sem cabeçalho é o arquivo criado pela Test Lead, conferido contra o original. Cada caso reenvia o original como diagnóstico, sem alterar o status.`],
    ['Sem dispositivo; execução por API e inspeção', '01 a 05, 08', 'A execução reproduz o app pelo mesmo código de parse e formatação e pelas mesmas requisições, mas a interface não foi vista em aparelho.'],
    ['CT-REG-04, passo 2 não executado', '04', 'Repetir um arquivo de cada tipo pelo app, em Android e em iOS, exige os aparelhos. O passo 1 (Newman) foi executado inteiro e já reprova o caso.'],
    ['CT-REG-06 sem defeito "Resolvido"', '06', 'A pré-condição não foi atendida, e por isso o caso ficou **Bloqueado**. A lista de reteste (origem mais dois relacionados por defeito) já está pronta na evidência.'],
    ['CT-REG-07 sem os quatro dispositivos', '07', 'DV-01, 02, 04 e 05 não estavam disponíveis, e por isso o caso ficou **Bloqueado**. Foi verificada só a configuração da build (minSdk 24, iOS 15.1: DEF-07).'],
    ['CT-REG-08 sem linha de base e em loopback', '08', 'Não há evidência do CT-INT-06 (Ciclo 3), então o critério de "até 120% da linha de base" não pôde ser avaliado, e por isso o caso ficou **Bloqueado**. O tempo foi medido no servidor local, sem Wi-Fi e sem o app. O limite de 120 s foi cumprido com folga.'],
    ['Ciclo 3 inexistente no repositório', 'suíte', 'Os CT-INT-01 a 09 da suíte ficaram **Bloqueados**.'],
    ['Supertest e Maestro não usados', 'todos', 'Os scripts usam fetch contra o servidor em execução, como no Ciclo 1. Maestro exige emulador ou simulador com o app instalado, e eles não estavam disponíveis.'],
    ['Servidor local em vez de staging', 'todos', 'O backend da build candidata rodou numa pasta descartável, com banco novo. A URL é configurável (EPDATA_API_URL).'],
    ['Execuções invalidadas', 'todos', 'Às 11h48–11h52 os testes foram disparados sem a variável EPDATA_API_URL e procuraram o servidor na porta 3000, enquanto ele estava na 3999. Todos os casos que dependem do servidor ficaram Bloqueados por ECONNREFUSED. A falha é do ambiente de teste, não do sistema: essas execuções não entram nos totais, ficam registradas no histórico (seção 6.5) e o padrão dos scripts foi corrigido para a porta 3999. A execução oficial foi refeita em seguida, com captura de tela.'],
    ['Relatório JUnit por caso', '01 a 07', 'Na execução oficial, cada caso foi rodado sozinho (npm test -- CT-REG-0x) e cada execução sobrescreveu o mesmo arquivo JUnit; restou o do CT-REG-08 (junit-CT-REG-08.xml). Para os demais, a evidência é o JSON da execução e a captura de tela, que cita o nome desse JSON. A configuração foi corrigida para gravar um JUnit por caso.'],
    ['Newman executado duas vezes', '04', 'O CT-REG-04 executa a coleção Newman por dentro do Jest (11h55, newman-reg04.json). As capturas do Newman são de uma execução pela linha de comando (npm run newman, 11h59, junit-newman-reg04.xml), como no passo 2 do PT-03. As duas deram 42 asserções e 4 falhas, todas pelo D04.'],
  ], [2500, 1300, LARG - 3800]),
  legenda('Variações entre o planejado e o executado'),
];

const s5 = [
  H1('5 Avaliação de abrangência'),
  P('Os oito casos projetados foram implementados com os mesmos identificadores, requisitos, pré-condições, entradas, passos e resultados esperados do EPD-PRJ-001. Cada caso é um arquivo Jest que grava uma evidência por passo, com esperado, observado e status. A matriz abaixo liga cada requisito ao caso projetado, à forma de execução e ao resultado.'),
  tabela(['Requisito', 'Casos projetados', 'Execução', 'Resultado'], [
    ['RF01', 'CT-REG-03, 04', 'Jest; Jest + Newman', '2 Reprovados'],
    ['RF02', 'CT-REG-01, 02, 04', 'Jest; Jest + Newman', '3 Reprovados'],
    ['RF03', 'CT-REG-01, 02, 04', 'Jest; Jest + Newman', '3 Reprovados'],
    ['RF04', 'CT-REG-01 a 03 (+ CT-FUN-16)', 'Jest', '4 Reprovados'],
    ['RF06', 'CT-REG-01 a 03, 05, 07', 'Jest; inspeção (07)', '1 Aprovado, 3 Reprovados, 1 Bloqueado'],
    ['RF07', 'CT-REG-01 a 03', 'Jest + inspeção das telas', '3 Reprovados'],
    ['RN01', 'CT-REG-01 a 04', 'Jest; Jest + Newman', '4 Reprovados'],
    ['RN02', 'CT-REG-01, 02, 04', 'Jest; Jest + Newman', '3 Reprovados'],
    ['RN03', 'CT-REG-01 a 03 (+ CT-FUN-16)', 'Jest', '4 Reprovados'],
    ['RNF02', 'CT-REG-08', 'Jest', '1 Bloqueado'],
    ['RNF04', 'CT-REG-05', 'Jest', '1 Aprovado'],
    ['RNF06', 'CT-REG-07', 'Inspeção da build', '1 Bloqueado'],
    ['Defeitos resolvidos', 'CT-REG-06', 'Jest (pré-condição)', '1 Bloqueado'],
  ], [1600, 2900, 2200, LARG - 6700]),
  legenda('Matriz de rastreabilidade (requisito → caso → execução → resultado)'),
  P('Um caso que cobre mais de um requisito é contado em cada um deles.'),
  P('**Suíte de regressão (seção 4.4.1).** Os casos automáticos são reexecutados a cada build, e os manuais são selecionados por análise de impacto. O código do app não mudou entre `8289705` e `697e0df`, e nenhum defeito está "Resolvido". Por isso, nenhum caso manual foi selecionado, e os 21 casos manuais do Ciclo 1 mantêm o resultado do Ciclo 1. Os CT-REG-01 a 05 reexecutam, por automação, as verificações centrais desses casos.'),
  tabela(['Grupo da suíte', 'Tratamento', 'Resultado'], [
    ['CT-FUN-16 (automático)', 'Reexecutado com o script Jest do Ciclo 1', `${suite16.status} (DEF-02), igual ao Ciclo 1`],
    ['21 casos manuais do Ciclo 1 (CT-FUN-01, 03, 04, 06–12, 15, 22–24, 27, 28, 30, 32–35)', 'Não selecionados (sem impacto); resultado do Ciclo 1 mantido', '12 Aprovados, 7 Reprovados, 2 Bloqueados (Ciclo 1)'],
    ['CT-INT-01, 02, 09 (automáticos)', 'Sem script no repositório', 'Bloqueado'],
    ['CT-INT-03 a 08', 'Nunca executados (Ciclo 3 sem artefatos)', 'Bloqueado'],
  ], [3600, 2900, LARG - 6500]),
  legenda('Tratamento da suíte de regressão'),
  P('**O que não foi coberto.** A interface em dispositivo (CT-REG-07 e passo 2 do CT-REG-04), a comparação com a linha de base de desempenho (CT-REG-08), o reteste de correções (CT-REG-06) e os CT-INT do Ciclo 3. Os defeitos DEF-03, 05 e 08 não são exercitados por nenhum caso CT-REG.'),
  P('**Técnicas aplicadas.** Fluxo ponta a ponta (CT-REG-01 a 03), teste orientado a dados (matriz do CT-REG-04), regressão numérica com oráculo independente de 4 casas (CT-REG-05), análise de impacto pela matriz de rastreabilidade (suíte) e teste de desempenho (CT-REG-08).'),
];

const linhasCasos = casos.map(c => [c.caso, c.prioridade, c.status, c.obtido_curto, c.defeitos.join(', ') || '—']);
const s6 = [
  H1('6 Resumo dos resultados'),
  H2('6.1 Totais'),
  tabela(['Status', 'Quantidade', '% do total'], [
    ['Aprovado', String(T.aprovados), pct(T.aprovados, T.total)],
    ['Reprovado', String(T.reprovados), pct(T.reprovados, T.total)],
    ['Bloqueado', String(T.bloqueados), pct(T.bloqueados, T.total)],
    ['**Total**', `**${T.total}**`, '100%'],
  ], [3000, 2000, 2000], { colStatus: 0 }),
  legenda('Resultado da execução (CT-REG-01 a 08)'),
  item(`**Executados:** ${exec} de ${T.total} (${pct(exec, T.total)}).`),
  item(`**Taxa de sucesso (aprovados ÷ executados):** ${T.aprovados} ÷ ${exec} = **${pct(T.aprovados, exec)}**.`),
  item(`**Prioridade Alta:** ${T.alta.total} casos; ${T.alta.aprovados} aprovado (CT-REG-05), ${T.alta.reprovados} reprovados (CT-REG-01 a 04) e ${T.alta.bloqueados} bloqueados (CT-REG-06 e 07).`),
  item('**Prioridade Média:** 1 caso, o CT-REG-08, bloqueado (sem linha de base). As 3 medições cumpriram o limite absoluto de 120 s.'),
  item(`**Suíte de regressão:** CT-FUN-16 ${suite16.status.toLowerCase()}; CT-INT-01 a 09 bloqueados.`),
  H2('6.2 Distribuição por item de teste'),
  tabela(['Item', 'Casos', 'Aprovado', 'Reprovado', 'Bloqueado'], [
    ['IT-01 Entrada manual', 'CT-REG-03, 04', '0', '2', '0'],
    ['IT-02 Importação de arquivos', 'CT-REG-01, 02, 04', '0', '3', '0'],
    ['IT-03 Amostragem', 'CT-REG-01 a 03, CT-FUN-16', '0', '4', '0'],
    ['IT-05 Cálculos e precisão', 'CT-REG-01 a 03, 05', '1', '3', '0'],
    ['IT-06 Fórmulas', 'CT-REG-01 a 03', '0', '3', '0'],
    ['IT-07 Desempenho', 'CT-REG-08', '0', '0', '1'],
    ['IT-10 Plataformas', 'CT-REG-07', '0', '0', '1'],
  ], [3000, 2400, 1100, 1100, LARG - 7600]),
  legenda('Resultados por item de teste'),
  P('Nos CT-REG-01 a 03, os passos de importação e de cálculo populacional foram **aprovados**. O caso reprova pela amostragem (IT-03) e pelas fórmulas (IT-06).'),
  H2('6.3 Critério de avaliação do ciclo (PT-08)'),
  P('O procedimento PT-08 do EPD-PRJ-001 define: "Aprovado se 100% dos casos de prioridade Alta passarem e não houver regressão S1 ou S2".'),
  tabela(['Critério', 'Meta', 'Obtido', 'Situação'], [
    ['Casos de prioridade Alta aprovados', '100%', `${pct(T.alta.aprovados, T.alta.total)} (${T.alta.aprovados} de ${T.alta.total} CT-REG); CT-FUN-16 reprovado; CT-INT bloqueados`, 'Não atingido'],
    ['Regressão S1 ou S2', 'nenhuma', 'nenhuma: todas as falhas reproduzem defeitos já registrados', 'Atingido'],
    ['**Resultado do Ciclo 4**', '', '', '**Reprovado**'],
  ], [3000, 1100, 3300, LARG - 7400]),
  legenda('Critério de avaliação do Ciclo 4'),
  H2('6.4 Resultado por caso'),
  P('O registro completo de cada caso (resultado esperado, resultado obtido, evidência e observações) está no Anexo A. O detalhe passo a passo, com esperado e observado, está no Anexo C.'),
  tabela(['Caso', 'Prior.', 'Status', 'Obtido (resumo)', 'Defeito'], linhasCasos, [1250, 800, 1200, LARG - 4450, 1200], { colStatus: 2, size: 16 }),
  legenda('Status por caso (execução oficial)'),
  H2('6.5 Histórico de execuções'),
  P(`Todas as execuções gravadas em evidencias/ foram classificadas (lista completa em resultados/automacao/historico-execucoes.csv). Os totais deste relatório vêm só da **execução oficial** (${OF_INI}–${OF_FIM}), a mesma das capturas de tela.`),
  tabela(['Classificação', 'Execuções', 'Horários (local)'], [...new Set(hist.map(h => h.classificacao))].map(k => {
    const hs = hist.filter(h => h.classificacao === k);
    return [k, String(hs.length), [...new Set(hs.map(h => h.data_hora.slice(11)))].join(', ')];
  }), [4600, 1200, LARG - 5800]),
  legenda('Classificação das execuções do Ciclo 4'),
  P('A 1ª rodada, às 10h58, usou as bases originais, com a linha de cabeçalho, e mostrou que o DEF-01 parava os casos na importação. Com as bases sem cabeçalho, o status só mudou no CT-REG-08, que passou de Reprovado (D19 recusado) a Bloqueado (D19 processado corretamente, mas sem linha de base). As repetições anteriores à oficial tiveram o mesmo status da oficial em todos os casos.'),
  tabela(['Caso', '1ª rodada', 'Execução oficial', 'Defeitos (1ª → oficial)'], dados.primeira_rodada.map(p => {
    const v = casos.find(c => c.caso === p.caso);
    return [p.caso, p.status, v.status, `${p.defeitos.join(', ') || '—'} → ${v.defeitos.join(', ') || '—'}`];
  }), [1600, 1700, 1700, LARG - 5000]),
  legenda('1ª rodada (bases originais) × execução oficial'),
  H2('6.6 Anomalias'),
  P('Nenhuma anomalia nova foi registrada. As oito anomalias do Ciclo 1 continuam na situação **Novo**, e nenhuma foi corrigida nesta build. Cinco foram reproduzidas ou confirmadas no Ciclo 4, e três não são exercitadas pelos casos CT-REG. O relatório completo de cada anomalia está no Anexo B.'),
  tabela(['ID', 'Anomalia', 'Severidade', 'Situação no Ciclo 4', 'Casos do Ciclo 4'], defeitos.map(d => [d.id, d.titulo, d.Severidade, d.ciclo4.situacao, d.ciclo4.casos]),
    [900, 3000, 1300, 1700, LARG - 6900], { size: 16 }),
  legenda('Anomalias no Ciclo 4'),
  P('**Distribuição dos defeitos abertos:** 2 S1, 4 S2, 2 S3 e 0 S4, a mesma do Ciclo 1.'),
];

const s7 = [
  H1('7 Avaliação'),
  H2('7.1 Qualidade do sistema'),
  P('**Não houve regressão.** Tudo o que passava no Ciclo 1 continua passando:'),
  item('o conjunto de ouro do CT-REG-05 confirmou os 70 valores esperados, incluindo valores grandes (D16), o empate da NBR 5891 (30,7312), a bimodalidade (D13) e a dispersão zero (D15);'),
  item('a entrada manual, a validação de nulos e de não numéricos e a recusa de formatos não aceitos seguem corretas (CT-REG-03 e 04);'),
  item(`o processamento de 5 MB (D19, 1,7 milhão de valores) levou ${T08} no servidor, bem abaixo do limite de 120 s do RNF02 (CT-REG-08).`),
  P('**Pontos fracos.** São os mesmos do Ciclo 1:'),
  item('**Amostragem (DEF-02, S1):** a tela informa "amostra de 25 elementos", mas o cálculo usa o dataset inteiro (n = 100 e n = 8). O CT-FUN-16 confirma n = 8 nas 500 extrações.'),
  item('**Fórmulas (DEF-06):** só média e variância exibem fórmula.'),
  item('**Importação:** células vazias são ignoradas sem aviso (DEF-04: D04 aceito com N = 97), e arquivos com cabeçalho continuam recusados (DEF-01).'),
  P('**Observação para triagem.** O CT-REG-08 verifica só média e variância, mas a evidência mostra outra coisa com o D19, em que cada valor de 1 a 100 se repete 17.000 vezes: a moda exibida lista os 100 valores, enquanto o catálogo da massa espera "sem moda". Isso não altera o status do caso e fica registrado para a triagem.'),
  H2('7.2 Riscos residuais'),
  tabela(['Risco', 'Probabilidade', 'Impacto', 'Origem'], [
    ['O usuário toma medidas do dataset inteiro como se fossem de uma amostra', 'Alta', 'Alto', 'DEF-02'],
    ['O usuário não consegue importar planilhas comuns, que têm cabeçalho', 'Alta', 'Alto', 'DEF-01'],
    ['Dados com células vazias são aceitos sem aviso', 'Média', 'Alto', 'DEF-04'],
    ['Falhas de plataforma não detectadas (Android 11, iOS)', 'Média', 'Médio', 'CT-REG-07 bloqueado'],
    ['Piora de desempenho não detectada por falta de linha de base', 'Baixa', 'Médio', 'CT-REG-08 bloqueado'],
    ['Defeitos de N = 1 e de várias colunas fora da regressão automática', 'Média', 'Médio', 'DEF-05 e DEF-08 não exercitados'],
  ], [4400, 1500, 1300, LARG - 7200]),
  legenda('Riscos residuais'),
  H2('7.3 Adequação da suíte de testes'),
  P('A automação cumpriu o papel previsto para a regressão. Os oito casos rodam em cerca de 10 segundos, com evidência por passo, e podem ser repetidos a cada build candidata. Os fluxos ponta a ponta verificam todos os passos mesmo quando um passo falha, e com isso uma falha não esconde as outras. Na 1ª rodada, o DEF-01 parava os casos na importação. Só com as bases sem cabeçalho ficou visível que a importação e os cálculos populacionais estão corretos.'),
  P('**Limitações:** a execução não tem dispositivo, falta a linha de base do Ciclo 3, e o CT-REG-06 depende de haver defeitos resolvidos.'),
  H2('7.4 Recomendação'),
  P('O Ciclo 4 está **Reprovado** pelo critério do PT-08, sem regressão: a build candidata não corrige nenhum defeito. A recomendação é:'),
  num('corrigir primeiro o DEF-02 e o DEF-01, que reprovam os três fluxos ponta a ponta, e depois o DEF-05 e o DEF-04;'),
  num('executar o Ciclo 4 de novo sobre a build com as correções (`npm test`), quando o CT-REG-06 passará a ter defeitos para retestar, e voltar às bases originais com cabeçalho;'),
  num('executar o CT-REG-07 nos dispositivos (o aparelho Android 13 do Ciclo 1 pode cumprir o papel do DV-02) e registrar a linha de base do CT-INT-06 para o CT-REG-08;'),
  num('incluir o D17 (N = 1) no conjunto de ouro do CT-REG-05 e definir o critério de moda quando todos os valores têm a mesma frequência.'),
];

const s8 = [
  H1('8 Resumo das atividades'),
  tabela(['Etapa', 'Atividade', 'Data / período', 'Produto'], [
    ['1', 'Análise do projeto (seção 4.4) e das mudanças desde o Ciclo 1 (git diff)', DATA, 'Análise de impacto (suite-regressao.md)'],
    ['2', 'Implementação dos CT-REG-01 a 08 (Jest) e da coleção Newman', DATA, 'automacao/casos, automacao/newman'],
    ['3', '1ª rodada com as bases originais', `${DATA}, 10h58`, 'Evidências JSON e diário da 1ª rodada'],
    ['4', 'Geração das bases sem cabeçalho (D02, D03, D04, D05, D06, D19)', `${DATA}, 11h11`, 'massa-de-dados/ e catalogo.json'],
    ['5', 'Repetições com as bases sem cabeçalho (CT-REG-01 a 08 e CT-FUN-16)', `${DATA}, 11h12 e 11h47`, 'Evidências JSON (mesmo resultado da oficial)'],
    ['6', 'Execução invalidada (servidor não alcançado) e correção do padrão dos scripts', `${DATA}, 11h48–11h53`, 'Histórico de execuções; package.json'],
    ['7', 'Execução oficial, um caso por vez, com captura de tela; CT-FUN-16 da suíte', `${DATA}, ${OF_INI}–${OF_FIM}`, 'Evidências JSON, 9 capturas, JUnit do CT-REG-08 e do CT-FUN-16'],
    ['8', 'Newman pela linha de comando (CT-REG-04), com captura de tela', `${DATA}, 11h59`, '3 capturas, junit-newman-reg04.xml'],
    ['9', 'Consolidação e relatório', DATA, 'diário, resumo, defeitos e este documento'],
  ], [800, 3800, 2000, LARG - 6600]),
  legenda('Atividades do Ciclo 4'),
  P('**Recursos.** Uma Líder de Testes e um computador Linux com o backend e as ferramentas de automação (Node.js 24, Jest, Newman).'),
  P('**Artefatos.** Todos estão no repositório, em `testes/Teste-Ciclo4/`: diário (`resultados/diario-de-testes.csv`), resumo (`resultados/resumo-execucao.md`), anomalias (`resultados/defeitos.md`), suíte (`suite-regressao.md`), relatórios JUnit e Newman (`resultados/automacao/`, `resultados/newman/`), evidências JSON (`evidencias/`) e massa de dados (`massa-de-dados/`).'),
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

// ---------- Anexo A – Test Log (paisagem) ----------
const larA = [1000, 1250, 650, 2600, 3300, 950, 1500, LARG_PAIS - 11250];
const anexoA = [
  H1('Anexo A – Registro de teste (Test Log)'),
  P(`Um registro por caso da execução oficial (09/12/2026, ${OF_INI}–${OF_FIM}), com os campos exigidos: identificador, requisito, prioridade, resultado esperado, resultado obtido, status, evidência e defeito. Ambiente comum a todos: build 697e0df, backend local (http://localhost:3999/api, Node v24.19.0, Linux), sem dispositivo; execução automatizada por Karen (Test Lead).`, { run: { size: 20 } }),
  tabela(['Caso', 'Requisitos', 'Prior.', 'Resultado esperado', 'Resultado obtido', 'Status', 'Evidência', 'Defeito'],
    casos.map(c => [c.caso, c.requisitos, c.prioridade, c.resultado_esperado, c.resultado_obtido, c.status,
      `${c.tipo}. ${c.evidencia.split(';')[0].replace(/^evidencias\//, '')}${c.capturas.length ? `; captura ${c.capturas.map(x => x.arquivo).join(', ')}` : ''}`, c.defeitos.join(', ') || '—']),
    larA, { size: 15, colStatus: 5, cantSplit: false }),
];

// ---------- Anexo B – Anomaly Reports ----------
const anexoB = [H1('Anexo B – Relatórios de anomalia (Anomaly Reports)'),
  P('Formato do Anomaly Report da IEEE 829. As anomalias foram registradas no Ciclo 1 (08/12/2026) e reexaminadas neste ciclo. Todas estão na situação Novo. Os campos "Situação no Ciclo 4" e "Observado no Ciclo 4" trazem o que esta regressão mostrou.')];
for (const d of defeitos) {
  anexoB.push(H2(`${d.id} – ${d.titulo}`), tabela(['Campo', 'Valor'], [
    ['Identificador', d.id],
    ['Registro / reexame', '08/12/2026 (Ciclo 1) / 09/12/2026 (Ciclo 4), Karen (Test Lead)'],
    ['Contexto', `Build do Ciclo 4: 697e0df. Requisitos: ${semLinks(d.Requisitos)}. Casos do Ciclo 1: ${semLinks(d.Casos)}.`],
    ['Descrição', semLinks(d['Descrição'])],
    ['Como reproduzir', semLinks(d['Como reproduzir'])],
    ['Severidade', d.Severidade],
    ['Situação', 'Novo (aberto)'],
    ['Situação no Ciclo 4', `${d.ciclo4.situacao}${d.ciclo4.casos !== '—' ? ` (${d.ciclo4.casos})` : ''}`],
    ['Observado no Ciclo 4', d.ciclo4.obs],
    ['Local provável', semLinks(d['Local provável'])],
  ], [2000, LARG - 2000], { colRotulo: 0 }), espaco());
}

// ---------- Anexo C – evidências passo a passo ----------
const fmtObs = (o) => {
  if (o === null || o === undefined) return '—';
  if (typeof o === 'string') return o;
  if (o.exibido) {
    const e = o.exibido;
    const moda = String(e.moda).split(',').length > 4 ? `${String(e.moda).split(',').length} valores` : e.moda;
    return `${o.tempo_s !== undefined ? `${o.tempo_s} s; HTTP ${o.http}; N = ${o.N}; ` : `HTTP ${o.http}; `}média ${e.media}; mediana ${e.mediana}; moda ${moda}; variância ${e.variancia}; desvio ${e.desvioPadrao}${o.divergencias?.length ? `; divergências: ${o.divergencias.join('; ')}` : ''}`;
  }
  if (o.asserts_falhos) return `HTTP ${o.http}${o.mensagem ? ` – "${o.mensagem}"` : ''}${o.asserts_falhos.length ? `; asserções falhas: ${o.asserts_falhos.join(', ')}` : ''}`;
  if (o.presentes) return `presentes: ${o.presentes.join(', ')}; ausentes: ${o.ausentes.join(', ') || 'nenhuma'}`;
  if (o.texto_na_tela) return `tela: "${o.texto_na_tela}"; n usado no cálculo: ${o.n_usado_no_calculo}`;
  if (Array.isArray(o)) return o.map(x => `amostra ${x.amostra}: n = ${x.n}, ${x.distintos} distintos`).join('; ');
  if (o.distribuicao_de_n) return `${o.amostras} amostras; distribuição de n: ${JSON.stringify(o.distribuicao_de_n)}; amostras com valor acima da frequência: ${o.amostras_com_valor_acima_da_frequencia}`;
  if (o.servidor) return `servidor ${o.servidor.url} respondeu ${o.servidor.status}; datasets D02 e D01 criados`;
  return JSON.stringify(o);
};
const fmtEsp = (e) => {
  if (!e) return '—';
  if (typeof e === 'string') return e;
  return Object.entries(e).map(([k, v]) => `${{ media: 'média', mediana: 'mediana', moda: 'moda', variancia: 'variância', desvioPadrao: 'desvio' }[k] || k} ${Array.isArray(v) ? v.join(', ') : v}`).join('; ');
};
let fig = 0;
const figuraDe = {};
for (const c of casos) for (const x of c.capturas) figuraDe[`${c.caso}/${x.arquivo}`] = ++fig;
const jsonDe = (c, x) => (x.arquivo.startsWith('newman') ? 'junit-newman-reg04.xml (linha de comando, 11h59)' : path.basename(c.evidencia.split(';')[0]));
function imagem(c, x) {
  const buf = fs.readFileSync(path.join(DIR_CAPT, x.arquivo));
  const w = buf.readUInt32BE(16), h = buf.readUInt32BE(20);
  const larg = 600;
  return [
    new Paragraph({ alignment: AlignmentType.CENTER, keepNext: true, spacing: { before: 120, after: 0 }, children: [new ImageRun({ type: 'png', data: buf, transformation: { width: larg, height: Math.round(larg * h / w) } })] }),
    new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 40, after: 160 }, children: [new TextRun({ text: `Figura ${figuraDe[`${c.caso}/${x.arquivo}`]} – ${x.descricao}. Captura: capturas-terminal/${x.arquivo}; evidência da mesma execução: ${jsonDe(c, x)}.`, italics: true, size: 15 })] }),
  ];
}
const anexoC = [H1('Anexo C – Evidências'),
  P(`As evidências de cada caso são: (1) a **captura de tela do terminal** da execução oficial (09/12/2026, ${OF_INI}–${OF_FIM}), feita pela Test Lead; (2) o **registro JSON** gravado na mesma execução, cujo nome aparece na própria captura (linha "[CT-REG-0x] <status> · evidencias/..."); e (3) a transcrição de todos os passos verificados, com resultado esperado, observado e status, tirada desse JSON. As capturas originais estão em evidencias/capturas-terminal/.`),
  tabela(['Caso', 'Status', 'Figura(s)', 'Captura', 'Evidência da mesma execução'], casos.flatMap(c => c.capturas.map(x =>
    [c.caso, c.status, String(figuraDe[`${c.caso}/${x.arquivo}`]), x.arquivo, jsonDe(c, x)])), [1250, 1150, 850, 1900, LARG - 5150], { size: 15, colStatus: 1 }),
  legenda('Índice de evidências: caso → captura → registro da execução'),
];
for (const c of casos) {
  anexoC.push(H2(`${c.caso} – ${c.titulo}`));
  anexoC.push(P(`**Status:** ${c.status}${c.defeitos.length ? ` · **Defeito:** ${c.defeitos.join(', ')}` : ''} · **Massa:** ${c.massa_de_dados} · **Evidência:** ${c.evidencia.split(';')[0]}`, { run: { size: 19 } }));
  for (const x of c.capturas) anexoC.push(...imagem(c, x));
  anexoC.push(tabela(['#', 'Passo', 'Esperado', 'Observado', 'Status'],
    c.passos.map((p, i) => [String(i + 1), p.descricao, fmtEsp(p.esperado), fmtObs(p.observado), p.status]),
    [400, 2300, 2100, LARG - 5900, 1100], { size: 15, colStatus: 4, cantSplit: false }));
  if (c.observacoes.length) for (const o of c.observacoes) anexoC.push(P(`Observação: ${o}`, { run: { size: 17, italics: true } }));
  anexoC.push(espaco());
}

// ---------- Referências ----------
const refP = (partes) => new Paragraph({ alignment: AlignmentType.LEFT, spacing: { after: 200, line: 240 }, children: partes.map(([t, o]) => new TextRun({ text: t, ...(o || {}) })) });
const referencias = [
  H1('Referências'),
  refP([['ASSOCIAÇÃO BRASILEIRA DE NORMAS TÉCNICAS. '], ['NBR 5891', { bold: true }], [': regras de arredondamento na numeração decimal. Rio de Janeiro: ABNT, 2014.']]),
  refP([['EPDATA. '], ['Análise e Projeto dos Testes', { bold: true }], [': EPD-PRJ-001 v2.0 (Trabalho 2). Itacoatiara: UFAM/ICET, 2026.']]),
  refP([['EPDATA. '], ['Plano de Teste de Software', { bold: true }], [': EPD-PT-001 v2.0 (Trabalho 1). Itacoatiara: UFAM/ICET, 2026.']]),
  refP([['EPDATA. '], ['Relatório de Resumo de Testes – Ciclo 1', { bold: true }], [': EPD-RRT-001 v1.0. Itacoatiara: UFAM/ICET, 2026.']]),
  refP([['GRAHAM, Dorothy; VAN VEENENDAAL, Erik; EVANS, Isabel; BLACK, Rex. '], ['Foundations of Software Testing', { bold: true }], [': ISTQB Certification. London: Cengage Learning, 2007.']]),
  refP([['INSTITUTE OF ELECTRICAL AND ELECTRONICS ENGINEERS. '], ['IEEE Std 829-2008', { bold: true }], [': IEEE Standard for Software and System Test Documentation. New York: IEEE, 2008. DOI: 10.1109/IEEESTD.2008.4578383. '], ['Modelo de documentação adotado neste relatório (Test Summary Report, Test Log e Anomaly Report).', { italics: true }]]),
  refP([['INTERNATIONAL ORGANIZATION FOR STANDARDIZATION; INTERNATIONAL ELECTROTECHNICAL COMMISSION; INSTITUTE OF ELECTRICAL AND ELECTRONICS ENGINEERS. '], ['ISO/IEC/IEEE 29119-3:2021', { bold: true }], [': Software and systems engineering – Software testing – Part 3: Test documentation. Geneva: ISO, 2021.']]),
];

// ---------- documento ----------
const cabecalho = new Header({ children: [new Paragraph({ alignment: AlignmentType.RIGHT, border: { bottom: { style: BorderStyle.SINGLE, size: 4, color: '8EA9C1', space: 4 } },
  children: [new TextRun({ text: `${ID_DOC} v${VERSAO} – Relatório de Resumo de Testes – Ciclo 4`, size: 16, color: '555555' })] })] });
const rodape = new Footer({ children: [new Paragraph({ alignment: AlignmentType.CENTER,
  children: [new TextRun({ size: 16, color: '555555', children: ['Página ', PageNumber.CURRENT, ' de ', PageNumber.TOTAL_PAGES] })] })] });
const retrato = { page: { size: A4, margin: MARGEM } };

const doc = new Document({
  creator: 'Karen (Test Lead)', title: `${ID_DOC} – Relatório de Resumo de Testes – Ciclo 4`, description: 'Test Summary Report (IEEE 829) do Ciclo 4 (regressão) do EpData',
  features: { updateFields: true },
  styles: {
    default: { document: { run: { font: FONTE, size: 22 }, paragraph: { spacing: { after: 120, line: 288 } } } },
    paragraphStyles: [
      { id: 'Heading1', name: 'Heading 1', basedOn: 'Normal', next: 'Normal', quickFormat: true, run: { font: FONTE, size: 30, bold: true, color: '1F3864' }, paragraph: { spacing: { before: 360, after: 160 }, keepNext: true, keepLines: true, outlineLevel: 0 } },
      { id: 'Heading2', name: 'Heading 2', basedOn: 'Normal', next: 'Normal', quickFormat: true, run: { font: FONTE, size: 25, bold: true, color: '2F5496' }, paragraph: { spacing: { before: 240, after: 120 }, keepNext: true, keepLines: true, outlineLevel: 1 } },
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
console.log(`figuras: ${fig}; tabelas numeradas: ${nTab}; casos: ${casos.length}; passos no Anexo C: ${casos.reduce((s, c) => s + c.passos.length, 0)}; anomalias: ${defeitos.length}`);
