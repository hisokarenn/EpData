#!/usr/bin/env python3
"""Consolida a execução manual no celular (Ciclo 1) com a execução por API.

Entradas:
  - resultados/automacao/diario-execucao-api.csv  (execução por API de 08/12/2026, 18:48)
  - os dados abaixo: o resultado que a testadora registrou para cada caso no celular
    e o que cada captura de tela mostra (pastas ctxx do Google Drive)

Saídas:
  - resultados/diario-de-testes.csv                  (1 linha por caso; execução de referência = celular)
  - resultados/resumo-execucao.md
  - evidencias/INDICE-EVIDENCIAS.md
  - evidencias/CT-FUN-xx/evidencia-celular.md        (capturas do caso, com link e conteúdo)

Uso: python3 automacao/consolidar-execucao-celular.py   (a partir de testes/ciclo-1-funcionais)
"""
import csv
import os
from collections import Counter

CICLO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RES = os.path.join(CICLO, 'resultados')
EVID = os.path.join(CICLO, 'evidencias')

DRIVE_RAIZ = 'https://drive.google.com/drive/folders/1-VL19ofaxx4PlI6aLEimurO1U5re2Rov'
PASTA = {  # pasta ctxx no Drive -> id
    'ct01': '1tT9stQSZNjrAKnyAbeFPHj65Rs-wplF3', 'ct02': '1VOJOibEetNTJ6Sjm14jwcrU39tScgGta',
    'ct03': '1rYe3gxXvZpAWmRH2IJYHUkJPAxmPtMVi', 'ct04': '1Iq2wTLh_ZnHjP-bLd8NjuE1BTqWhOxUc',
    'ct05': '1oJHJkWhX9QW47LEpB0AQsVgj70uZ6oTA', 'ct06': '1_ol-X9sjsQzZsOG9l3y1lhLVrFYDr5Y0',
    'ct07': '1qoKQDxvHQkiGg9SOfJJlEnP3hnoZqQ3-', 'ct08': '1LBdwLu99jUhQqlm9xzKUiFh1blzeqb40',
    'ct09': '1BrrG047lJkCkyJlMASdwbYjkLD4aicZz', 'ct10': '1OxIljlY_ssGerLLLE7ktyrqQlsstckLE',
    'ct12': '1y7Ql3NmHIBb0LzhCLblmzHDfSUnZ8cbC', 'ct16': '1oAFXlmGlNAoBGQzhsUpmt4ozYXHbBEFU',
    'ct17': '14NCgj-iXW3nh6R4MeJo5N4WAcb-1VKKO', 'ct19': '1vCkkw2IdCgBrKddtajYoubIKdGZ7DSKD',
    'ct22': '1911jcCavi2xy7quBAkEyeIS_4O_41zAD', 'ct23': '176HO_JZn-5a-bt-0lQoHLXw2RI-YTFBu',
    'ct25': '1qcCYJVFrycVyIMzn6vF4nt48-jO1t53m', 'ct26': '1AB187NrKF4FfgU_aldKjJ1vxMF28eIxI',
    'ct27': '1cj_AZ5VQkvpSNFzA1xS63j1aYoBkxr03', 'ct28': '1SBp9Zgz9sP2KtJiAW6BXtSX8OMMl98av',
    'ct29': '1-XtG5RmokbkHSNAGhk8b7ni7uV9qmHPh', 'ct30': '1Wa0U591EfJTtyFRgGrqPEC3f54AaPlON',
    'ct31': '14KF3Upt-OwfYk0eoeIZArF0cjiRXfPGl',
}


def url_pasta(p):
    return f'https://drive.google.com/drive/folders/{PASTA[p]}'


def url_arq(i):
    return f'https://drive.google.com/file/d/{i}/view'


# (pasta no Drive, nome do arquivo, id, o que a captura mostra)
CAPTURAS = {
    'CT-FUN-01': [
        ('ct01', 'Screenshot_20261208_181219_Expo Go.jpg', '10J9vkq3kKWXkU7TM2GoDFlOll6G0_GCc', 'Inserção Manual: "Sucesso – Dataset Manual_08-12-2026 registrado e ativo no sistema!", 8 elementos'),
        ('ct01', 'Screenshot_20261208_181230_Expo Go.jpg', '190ltPORC6WannQBapjebSPt2bIdv8UTp', 'Detalhes do Dataset: 8 itens armazenados (2, 4, 4, 4, 5, 5, 7, 9)'),
        ('ct01', 'Screenshot_20261208_181310_Expo Go.jpg', '18S91W5Tq2VKh-gZr1JL-7tDe_kTkMnZi', 'Estatística Descritiva: dataset ativo, "8 elementos encontrados"; cálculos e "Deseja retirar amostra?" disponíveis'),
    ],
    'CT-FUN-02': [
        ('ct02', 'Screenshot_20261208_181534_Expo Go.jpg', '1rzP60gvzjeQgkZNy5fW2HA_03PZHerfT', 'Detalhes do Dataset: 6 itens (−3.5, 0, 2, 2.25, 10, 7.75) – a entrada digitada tem um valor a mais que o D12; sinais e casas decimais preservados'),
    ],
    'CT-FUN-03': [
        ('ct03', 'Screenshot_20261208_181611_Expo Go.jpg', '10RmRPMKS2vI76Pf6dmuE97hzIMkROb9d', 'Entrada "Abc": "Erro de Formatação – A inserção aceita apenas números inteiros e decimais…"'),
        ('ct03', 'Screenshot_20261208_181628_Expo Go.jpg', '1PTKFC1r5bxEL6DkKpNc3Mw9MU5i51kEk', 'Entrada "12a": mesma mensagem de Erro de Formatação'),
        ('ct03', 'Screenshot_20261208_181638_Expo Go.jpg', '1mnCj_Rk1CDUok7tjIQdB33hOgfXYanyY', 'Entrada "3..5": mesma mensagem de Erro de Formatação'),
        ('ct03', 'Screenshot_20261208_181646_Expo Go.jpg', '1x9v6ZpYbZ5Dy24rPz2X3cbvO14exiFSs', 'Entrada "--7": mesma mensagem de Erro de Formatação'),
    ],
    'CT-FUN-04': [
        ('ct04', 'Screenshot_20261208_181723_Expo Go.jpg', '1dPUqGAemQok9gTt1guJ8SgHzE--IuksA', 'Campo sem valores: "Erro de Formatação – Por favor, digite ou cole os dados antes de salvar."'),
        ('ct04', 'Screenshot_20261208_181732_Expo Go.jpg', '174uonvzRwx8_qnclCFUEUvKJo_rFDQqm', 'Segunda tentativa de salvar sem dados: mesma mensagem'),
    ],
    'CT-FUN-05': [
        ('ct05', 'Screenshot_20261208_181838_Expo Go.jpg', '1mUgwqTw2K9iXMiwvuAGWEdAmpCrr8P0L', 'Detalhes do Dataset: "1 elementos", valor armazenado 42'),
    ],
    'CT-FUN-06': [
        ('ct06', 'Screenshot_20261208_182439_Expo Go.jpg', '1DzkAkdZGYqTFRzaY4L69VxJunkusifQN', 'Importar D02.csv: "Erro no Upload – Base de dados não tratada detectada. Valor inválido encontrado: \'valores\'…"'),
    ],
    'CT-FUN-07': [
        ('ct07', 'Screenshot_20261208_182524_Expo Go.jpg', '1xv2wq8KOPvYTCNr_rlisrV2tnlJetl__', 'Importar D03.xlsx: "Erro no Upload – … Valor inválido encontrado: \'valores\' na linha 1."'),
    ],
    'CT-FUN-08': [
        ('ct08', 'Screenshot_20261208_182707_Expo Go.jpg', '1YMT5t0qMrZgPoTMlVfii625klgQy0rRV', 'Arquivo de formato não suportado: "Arquivo Inválido – Por favor, selecione apenas arquivos com extensão .csv ou .xlsx"'),
        ('ct08', 'Screenshot_20261208_182729_Expo Go.jpg', '1AV3zhNByzR-I1pF6HVghJIB62GB72xB5', 'Segunda tentativa com arquivo fora de .csv/.xlsx: mesma mensagem "Arquivo Inválido"'),
    ],
    'CT-FUN-09': [
        ('ct08', 'Screenshot_20261208_182851_Expo Go.jpg', '1mOl0O93PxlueAw3qjnmx_9dICldeiHOY', 'Importação rejeitada: "Valor inválido encontrado: \'valores\'" – a mensagem cita o cabeçalho, não as células vazias. Arquivada na pasta ct08; pela sequência de horários é a 1ª das três importações de D04, D05 e D06'),
    ],
    'CT-FUN-10': [
        ('ct08', 'Screenshot_20261208_183007_Expo Go.jpg', '1lQ5fK_lN5R9lLo7GMaBJksH9RFyfaecB', '1ª tentativa, com o cabeçalho: "Valor inválido encontrado: \'valores\'". Arquivada na pasta ct08; pela sequência de horários corresponde ao D05. A execução sem o cabeçalho, que aprovou o caso, não tem captura'),
    ],
    'CT-FUN-11': [
        ('ct09', 'Screenshot_20261208_183115_Expo Go.jpg', '12MMkJrbM-iomvunC1grDTzTRjIeog10R', '1ª tentativa, com o cabeçalho: "Valor inválido encontrado: \'valores\'". Arquivada na pasta ct09; pela sequência de horários corresponde ao D06. A execução sem o cabeçalho, que aprovou o caso, não tem captura'),
    ],
    'CT-FUN-12': [
        ('ct10', 'Screenshot_20261208_183145_Expo Go.jpg', '17MeNi80YKxQlGJDbKmY6ai1AnutO0Pib', 'D07a (sem coluna numérica): "Valor inválido encontrado: \'nome\'". Arquivada na pasta ct10; o conteúdo é o do D07a'),
        ('ct12', 'Screenshot_20261208_183202_Expo Go.jpg', '1MkcIlIMsCsunJZJLXDwSMq0Tpal7G2xc', 'D07b (vazio): "A base enviada não possui dados suficientes para análise estatística."'),
        ('ct12', 'Screenshot_20261208_183216_Expo Go.jpg', '1rs2U3NhwhNmAQ6WdZc0924FQmtm5E5Ts', 'D07c (só cabeçalho): "Base de dados não tratada detectada. Valor inválido encontrado: \'valores\'"'),
    ],
    'CT-FUN-13': [
        ('ct12', 'Screenshot_20261208_183318_Expo Go.jpg', '1rpIiVURc-7jBd55hkQT6YmT7fi7cq62T', 'D09: "Valor inválido encontrado: \'id\'" – arquivo rejeitado, sem opção de escolher a coluna "idade" ou "nota". Arquivada na pasta ct12'),
    ],
    'CT-FUN-16': [
        ('ct16', 'Captura de tela de 2026-12-08 20-04-25.png', '1W6f0zHSUQeiM0XN7y9KLo6_JKf_7HhU8', 'Terminal: npx jest CT-FUN-16 --verbose → FAIL, 2 failed / 2 total; passo 1: n = 100 (esperado 25); passos 2–3: n = 8 em 500 extrações (esperado 2)'),
    ],
    'CT-FUN-17': [
        ('ct17', 'Screenshot_20261208_184620_Expo Go.jpg', '16g2KCrjLJSk4bYUaO5MBQu2cThZmR0Yp', 'Dataset manual com 1 elemento, amostragem ligada: "Coleta ativa: Calculando sobre uma amostra de 0 elementos (25% do total)."'),
    ],
    'CT-FUN-19': [
        ('ct19', 'Captura de tela de 2026-12-08 20-06-37.png', '1Jr3aH7CxZ8N1NbEAlNdRH_hkM6Q3BMI7', 'Terminal: npx jest CT-FUN-19 --verbose → FAIL, 1 failed / 1 total; os 10 elementos contados 1000 vezes, n observado 10 (esperado 3)'),
    ],
    'CT-FUN-22': [
        ('ct22', 'Screenshot_20261208_185542_Expo Go.jpg', '1KBPBJfEBqctdx9YnxoCs2TMHCeL0Kice', 'População (Não Agrupados), D01: μ 5.0000; Mo 4.0000; Md 4.5000; σ² 4.0000; σ 2.0000; CV 40.0000%'),
    ],
    'CT-FUN-23': [
        ('ct23', 'Screenshot_20261208_185637_Expo Go.jpg', '1149waLH8_zKpSCKfFYQCkHNlt8KVqTyj', 'População, D11 (N = 5): μ 5.0000; Mo Amodal; Md 5.0000; σ² 8.0000; σ 2.8284'),
    ],
    'CT-FUN-25': [
        ('ct25', 'Screenshot_20261208_185840_Expo Go.jpg', '1t1nC2WYbq9tT6HFwBBWWlDkfGOoMBeU_', 'População, D13 (N = 6): μ 2.5000; Md 2.5000; Mo 2.0000, 3.0000'),
        ('ct25', 'Screenshot_20261208_185901_Expo Go.jpg', '1FF3QCANKmJhEaOclDvxOEstny2XDHQr0', 'População, D14 (N = 5): μ 3.0000; Mo Amodal; Md 3.0000'),
    ],
    'CT-FUN-26': [
        ('ct26', 'Screenshot_20261208_185946_Expo Go.jpg', '1oVYse3ts1rZ9XR6y3WIU2RvcpXSRsZd4', 'População, D15: μ 5.0000; Mo 5.0000; Md 5.0000; σ² 0.0000; σ 0.0000; CV 0.0000%'),
    ],
    'CT-FUN-27': [
        ('ct27', 'Screenshot_20261208_190054_Expo Go.jpg', '11LY6jsVVmeGIvSsGFAsWH816IlSWzscv', 'População, D17 (N = 1): μ 42.0000; Mo Amodal (esperado 42); Md 42.0000; σ² 0.0000; σ 0.0000'),
    ],
    'CT-FUN-28': [
        ('ct28', 'Screenshot_20261208_190341_Expo Go.jpg', '14-BGWcD9bUZpGsHcKtMuEkz0HtJH3Ut2', 'População, D16 (N = 4): μ e Md 1000000010.0000 (o último 0 quebra para a linha de baixo); Mo Amodal; σ² 22.5000; σ 4.7434'),
        ('ct28', 'Screenshot_20261208_190408_Expo Go.jpg', '1l188P5S_IgA7jOJJxnMEq2QlRCe7lz_J', 'Amostra, D16 (n = 4): X̄ e Md 1000000010.0000; s² 30.0000; s 5.4772'),
    ],
    'CT-FUN-29': [
        ('ct29', 'Screenshot_20261208_190524_Expo Go.jpg', '1MEBCjRIcCEaMdtsL_LyaF2ONORvlW0HI', 'População, D12 (N = 5): μ 3.3000; Mo Amodal; Md 2.2500; σ² 24.5850; σ 4.9583'),
    ],
    'CT-FUN-30': [
        ('ct30', 'Screenshot_20261208_190803_Expo Go.jpg', '1LvuBzVGwD-HoUgda3dq5nCFoMa1yAjhG', 'Amostra, D11 (n = 5): s² 10.0000; s 3.1623; fórmula s² = ∑(xᵢ − X̄)² / (n − 1)'),
        ('ct30', 'Screenshot_20261208_190811_Expo Go.jpg', '1Xi4bvACcAWes-tug63b1X8sY6Fh4TyZ7', 'População, D11 (N = 5): σ² 8.0000; σ 2.8284; fórmula σ² = ∑(xᵢ − μ)² / N'),
        ('ct30', 'Screenshot_20261208_190931_Expo Go.jpg', '118Hm58UTXtsTzr1zblRPwp5UuE_BpmBD', 'Amostra, D01 (n = 8): s² 4.5714; s 2.1381'),
    ],
    'CT-FUN-31': [
        ('ct31', 'Screenshot_20261208_191029_Expo Go.jpg', '14D0K1kbDmCIrEx2JCZk3k5qy8nZKZE8Y', 'Amostra, D12 (n = 5): s² 30.7312; s 5.5436'),
    ],
}
# Capturas que servem também a outros casos (mesma tela)
REUSO = {
    'CT-FUN-29': [('CT-FUN-31', 'Amostra, D12: s 5.5436 (passo amostral do CT-FUN-29)')],
    'CT-FUN-02': [('CT-FUN-29', 'D12 digitado com N = 5 e média 3.3000: sinais e decimais preservados')],
    'CT-FUN-32': [('CT-FUN-22', 'Tela de resultado com fórmula só para média (μ = ∑x/N) e variância (σ²); sem fórmula para Md, Mo e σ')],
    'CT-FUN-33': [('CT-FUN-30', 'σ² com divisor N → 8.0000 e s² com divisor n − 1 → 10.0000, iguais aos valores exibidos')],
}

# Execução manual: status e resultado obtido registrados pela testadora (arquivo
# "caso de teste epdata funcional.txt") + conteúdo das capturas.
# 'nota' registra onde o status final difere do anotado e por quê.
CEL = {
    'CT-FUN-01': ('Aprovado', 'Dataset salvo e ativo com 8 elementos (2, 4, 4, 4, 5, 5, 7, 9), na ordem digitada; sem erro; Calculadora e amostragem disponíveis.', ''),
    'CT-FUN-02': ('Aprovado', 'Valores negativos e decimais aceitos e preservados (−3.5, 0, 2.25, 10, 7.75). A captura do ct02 mostra 6 itens porque foi digitado um valor "2" a mais que o D12; com o D12 exato (CT-FUN-29) a tela mostra N = 5 e média 3.3000.', ''),
    'CT-FUN-03': ('Aprovado', '"Abc", "12a", "3..5" e "--7" rejeitados com "Erro de Formatação – A inserção aceita apenas números inteiros e decimais…"; nenhum dataset criado.', ''),
    'CT-FUN-04': ('Aprovado', 'Salvar com o campo vazio e só com espaços: "Por favor, digite ou cole os dados antes de salvar."; nenhum dataset criado.', ''),
    'CT-FUN-05': ('Aprovado', 'Valor 42 aceito; Detalhes do Dataset mostra "1 elementos".', ''),
    'CT-FUN-06': ('Reprovado', 'D02.csv rejeitado: "Erro no Upload – Base de dados não tratada detectada. Valor inválido encontrado: \'valores\'". Retirando a linha "valores" o arquivo é aceito.', ''),
    'CT-FUN-07': ('Reprovado', 'D03.xlsx rejeitado: "Valor inválido encontrado: \'valores\' na linha 1". Retirando a linha "valores" o arquivo é aceito.', ''),
    'CT-FUN-08': ('Aprovado', 'Arquivos fora de .csv/.xlsx recusados no seletor: "Arquivo Inválido – Por favor, selecione apenas arquivos com extensão .csv ou .xlsx"; nenhum dataset carregado.', ''),
    'CT-FUN-09': ('Reprovado', 'D04 rejeitado, mas com "Valor inválido encontrado: \'valores\'" (cabeçalho), sem mensagem sobre células vazias.',
                  'Anotado como "aprovado" na execução manual. O arquivo foi de fato rejeitado, mas o resultado esperado exige mensagem sobre as células vazias, e a captura mostra a mensagem sobre o cabeçalho. Status final: Reprovado (DEF-01). Sem o cabeçalho o D04 é aceito com N = 97 (DEF-04, diagnóstico pela API).'),
    'CT-FUN-10': ('Aprovado', 'Executado com o D05 sem a linha de cabeçalho "valores": o arquivo foi rejeitado por causa dos valores nulos (NaN, null, NA) e nenhum dataset foi carregado. Com o cabeçalho, o mesmo arquivo é rejeitado pelo cabeçalho (DEF-01).',
                  ''),
    'CT-FUN-11': ('Aprovado', 'Executado com o D06 sem a linha de cabeçalho "valores": o arquivo foi rejeitado por causa dos valores não numéricos (12a, abc, 1O0) e nenhum dataset foi carregado. Com o cabeçalho, o mesmo arquivo é rejeitado pelo cabeçalho (DEF-01).',
                  ''),
    'CT-FUN-12': ('Aprovado', 'D07a: "Valor inválido encontrado: \'nome\'"; D07b: "A base enviada não possui dados suficientes para análise estatística."; D07c: "Base de dados não tratada detectada…"; app não travou, nenhum dataset carregado.', ''),
    'CT-FUN-13': ('Reprovado', 'D09 rejeitado: "Valor inválido encontrado: \'id\'". O sistema só aceita datasets numéricos; não há escolha da coluna "idade" ou "nota".', ''),
    'CT-FUN-14': ('Reprovado', 'D10a e D10b rejeitados: o sistema só aceita datasets numéricos e recusa o arquivo pela linha de cabeçalho com letras; não há mensagem clara sobre separador decimal/delimitador.', ''),
    'CT-FUN-15': ('Reprovado', 'Com "Deseja retirar amostra?" ligado, só aparece "Coleta ativa: Calculando sobre uma amostra de 25 elementos (25% do total)". Não há tela que mostre quais valores foram sorteados, então não dá para conferir 25 valores entre 1 e 100.', ''),
    'CT-FUN-16': ('Reprovado', 'Execução automática (Jest): FAIL, 2 de 2 testes. D02: n = 100 (esperado 25); D01: n = 8 nas 500 extrações (esperado 2).', ''),
    'CT-FUN-17': ('Reprovado', 'Com 1 valor inserido manualmente a tela mostra "amostra de 0 elementos (25% do total)" (esperado n = 1).', ''),
    'CT-FUN-18': ('Reprovado', 'A amostra não é exibida: só aparece a mensagem "amostra de 25 elementos (25% do total)", então não há como comparar duas extrações consecutivas.', ''),
    'CT-FUN-19': ('Reprovado', 'Execução automática (Jest): FAIL, 1 de 1 teste. Os 10 elementos contados 1000 vezes (intervalo esperado 242–358); n observado 10 (esperado 3).', ''),
    'CT-FUN-20': ('Aprovado', 'Sem dataset carregado, a Calculadora mostra o aviso "Nenhum dataset ativo" com caminho para a Home; sem erro técnico, app não travou.', ''),
    'CT-FUN-21': ('Aprovado', 'A Calculadora abre pelo menu (aba "Análise" / "Estatística Descritiva"); voltar retorna ao menu sem erro.', ''),
    'CT-FUN-22': ('Aprovado', 'D01 populacional: média 5.0000; mediana 4.5000; moda 4.0000; σ² 4.0000; σ 2.0000.', ''),
    'CT-FUN-23': ('Aprovado', 'D11 populacional (N = 5): média 5.0000; mediana 5.0000; moda "Amodal"; σ² 8.0000; σ 2.8284.', ''),
    'CT-FUN-24': ('Reprovado', 'A amostra extraída não é exibida (só a mensagem "amostra de 25 elementos (25% do total)"); não há 25 valores para conferir na planilha.', ''),
    'CT-FUN-25': ('Aprovado', 'D13: modas 2.0000 e 3.0000, média e mediana 2.5000. D14: moda "Amodal", média e mediana 3.0000.', ''),
    'CT-FUN-26': ('Aprovado', 'D15: média, mediana e moda 5.0000; σ² e σ 0.0000; sem erro.', ''),
    'CT-FUN-27': ('Reprovado', 'D17 (N = 1): média e mediana 42.0000, moda "Amodal" (esperado 42), σ² e σ 0.0000. Com a amostragem ligada a tela mostra "amostra de 0 elementos".', ''),
    'CT-FUN-28': ('Aprovado', 'D16 populacional: média e mediana 1000000010.0000, σ² 22.5000, σ 4.7434; amostral: s² 30.0000, s 5.4772.', ''),
    'CT-FUN-29': ('Aprovado', 'D12 populacional (N = 5): média 3.3000; mediana 2.2500; moda "Amodal"; σ² 24.5850; σ 4.9583; amostral s 5.5436.', ''),
    'CT-FUN-30': ('Aprovado', 'D11: s 3.1623 e σ 2.8284; D01: s² 4.5714; todos com 4 casas.', ''),
    'CT-FUN-31': ('Aprovado', 'D12 amostral: s² 30.7312 (NBR 5891).', ''),
    'CT-FUN-32': ('Reprovado', 'Só 2 das 5 medidas têm fórmula na tela: média (μ = ∑x/N) e variância (σ²). Mediana, moda e desvio padrão aparecem sem fórmula.', ''),
    'CT-FUN-33': ('Aprovado', 'Fórmula populacional com divisor N → 8.0000; amostral com divisor n − 1 → 10.0000; iguais aos valores exibidos.', ''),
    'CT-FUN-34': ('Bloqueado', 'Não executado na versão exigida (Android 11). O fluxo principal rodou sem falhas no Samsung Galaxy A51 com Android 13, que não é a versão mínima do caso.',
                  'Anotado como "aprovado" na execução manual. O caso exige um aparelho com Android 11 (DV-01); o único aparelho usado tem Android 13. Status final: Bloqueado. Além disso, o passo 3 (importar D02) falha pelo DEF-01, como no CT-FUN-06.'),
    'CT-FUN-35': ('Bloqueado', 'Não executado: nenhum aparelho iOS disponível (o caso exige iOS 15, DV-04).',
                  'Anotado como "aprovado" na execução manual, mas a execução foi feita só em Android 13. Um caso de iOS não pode ser aprovado sem um iPhone. Status final: Bloqueado. Pelo DEF-07, o app não instala em iOS 15.0.'),
    'CT-FUN-36': ('Bloqueado', 'Não executado nas versões mais recentes (DV-02 e DV-05): Android 13 não é a versão mais recente e não houve aparelho iOS.',
                  'Anotado como "aprovado" na execução manual. O caso pede a versão mais recente de Android e de iOS; o aparelho usado tem Android 13 e não houve iOS. Status final: Bloqueado.'),
    'CT-FUN-37': ('Reprovado', 'Inspeção (não depende do celular): minSdk 24 (esperado 30) e iOS 15.1 (esperado 15.0).', ''),
}

DEFEITOS = {
    'DEF-01': ('Importação rejeita CSV/XLSX com linha de cabeçalho', 'S2 – Alta'),
    'DEF-02': ('Amostragem aleatória simples (RF04) não implementada', 'S1 – Crítica'),
    'DEF-03': ('Tamanho da amostra com arredondamento comum em vez de ⌈0,25 × N⌉', 'S3 – Média'),
    'DEF-04': ('Células vazias são ignoradas em silêncio na importação', 'S2 – Alta'),
    'DEF-05': ('Medidas incorretas com um único valor (N = 1)', 'S1 – Crítica'),
    'DEF-06': ('Mediana, moda e desvio padrão exibidos sem fórmula', 'S3 – Média'),
    'DEF-07': ('Versões mínimas de SO diferentes do RNF06', 'S2 – Alta'),
    'DEF-08': ('Arquivo com várias colunas: sem escolha de coluna e colunas misturadas', 'S2 – Alta'),
}

TIPO = {'CT-FUN-16': 'Automatizado (Jest)', 'CT-FUN-19': 'Automatizado (Jest)', 'CT-FUN-37': 'Inspeção'}
DEF_FINAL = {'CT-FUN-17': 'DEF-02, DEF-03', 'CT-FUN-27': 'DEF-05, DEF-03'}
JEST_EVID = {
    'CT-FUN-16': 'evidencias/CT-FUN-16/execucao-2026-12-09T00-03-59-036Z.json',
    'CT-FUN-19': 'evidencias/CT-FUN-19/execucao-2026-12-09T00-05-23-998Z.json',
}

AMBIENTE = {
    'dispositivo': 'Samsung Galaxy A51',
    'so': 'Android 13; Expo Go (SDK 54)',
    'rede': 'Wi-Fi (mesma rede do computador com o backend)',
    'executor': 'Karen (Test Lead) – execução manual',
    'data': '2026-12-08, 15h00–19h30',
    'commit': '8289705 (branch ciclo1-Teste; frontend com atualização local de patch: expo 54.0.37, expo-file-system 19.0.24)',
}


def capturas_do_caso(caso):
    itens = [(p, n, i, d) for (p, n, i, d) in CAPTURAS.get(caso, [])]
    extra = []
    for origem, desc in REUSO.get(caso, []):
        for (p, n, i, _d) in CAPTURAS.get(origem, [])[:1]:
            extra.append((p, n, i, f'{desc} (captura do {origem})'))
    return itens, extra


def main():
    api = list(csv.DictReader(open(os.path.join(RES, 'automacao', 'diario-execucao-api.csv'), encoding='utf-8')))
    linhas = []
    for r in api:
        caso = r['caso']
        status, obtido, nota = CEL[caso]
        caps, extra = capturas_do_caso(caso)
        evid = []
        if caps:
            evid.append(f'Drive {caps[0][0]}: ' + '; '.join(n for (_p, n, _i, _d) in caps))
        for (p, n, _i, _d) in extra:
            evid.append(f'Drive {p}: {n}')
        if caso in JEST_EVID:
            evid.append(JEST_EVID[caso])
        if not caps and not extra and caso not in JEST_EVID:
            evid.append('Sem captura (registro da testadora)' if caso != 'CT-FUN-37' else r['evidencia'])
        evid.append(f'evidencias/{caso}/evidencia-celular.md')
        tipo = TIPO.get(caso, 'Manual (celular)')
        obs = []
        if nota:
            obs.append(nota)
        if tipo == 'Manual (celular)':
            obs.append(f'Execução complementar por API (2026-12-08 18:48): {r["status"]}; {r["evidencia"]}.')
        if caso in ('CT-FUN-10', 'CT-FUN-11'):
            obs.append('Divergência: o arquivo da massa tem a linha de cabeçalho "valores", que o app rejeita (DEF-01); o caso foi executado com essa linha removida, para verificar a validação dos valores inválidos (RN02).')
        if caso == 'CT-FUN-28':
            obs.append('Na tela, o último dígito de 1000000010.0000 quebra para a linha de baixo no cartão da média e da mediana. O valor está completo e correto; é só uma observação visual, sem defeito registrado.')
        if caso in ('CT-FUN-16', 'CT-FUN-19'):
            obs.append('Executado no terminal contra o backend local (http://localhost:3999/api); captura do terminal no Drive.')
        linha = dict(r)
        linha.update({
            'tipo': tipo,
            'data_hora': '2026-12-09T00:03:59Z' if caso == 'CT-FUN-16' else '2026-12-09T00:05:23Z' if caso == 'CT-FUN-19' else r['data_hora'] if caso == 'CT-FUN-37' else AMBIENTE['data'],
            'build_commit': AMBIENTE['commit'],
            'dispositivo': 'Computador (Jest)' if caso in JEST_EVID else 'Nenhum (inspeção de código)' if caso == 'CT-FUN-37' else AMBIENTE['dispositivo'],
            'sistema_operacional': 'Linux, Node v24.19.0' if caso in JEST_EVID or caso == 'CT-FUN-37' else AMBIENTE['so'],
            'rede': 'http://localhost:3999/api' if caso in JEST_EVID else '—' if caso == 'CT-FUN-37' else AMBIENTE['rede'],
            'executor': 'Karen (Test Lead) – Jest' if caso in JEST_EVID else 'automacao/executar-ciclo1.mjs (inspeção)' if caso == 'CT-FUN-37' else AMBIENTE['executor'],
            'status': status,
            'resultado_obtido': obtido,
            'defeito': DEF_FINAL.get(caso, r['defeito']) if status != 'Aprovado' else '',
            'evidencia': ' | '.join(evid),
            'observacoes': ' '.join(obs),
        })
        linhas.append(linha)

    campos = list(api[0].keys())
    with open(os.path.join(RES, 'diario-de-testes.csv'), 'w', encoding='utf-8', newline='') as f:
        w = csv.DictWriter(f, fieldnames=campos)
        w.writeheader()
        w.writerows(linhas)

    escrever_evidencias(linhas)
    escrever_resumo(linhas)
    print(Counter(l['status'] for l in linhas))


def escrever_evidencias(linhas):
    idx = ['# Índice de evidências – Ciclo 1', '',
           f'Capturas da execução manual no celular (Samsung Galaxy A51, Android 13, Expo Go) e dos testes automáticos: pasta **Imagens teste Epdata** no Google Drive ({DRIVE_RAIZ}), uma subpasta `ctxx` por caso.',
           'Os arquivos `execucao-*.json` de cada pasta `CT-FUN-xx/` são a execução complementar por API (08/12/2026, 18:48) e, nos CT-FUN-16 e 19, a execução do Jest.', '',
           'Algumas capturas foram arquivadas em uma pasta ctxx diferente do caso a que pertencem. A coluna "Caso" abaixo indica o caso correto, identificado pelo conteúdo da tela e pela ordem dos horários.', '',
           '| Caso | Status | Capturas (pasta no Drive → arquivo) | O que mostram | Arquivo local |',
           '|---|---|---|---|---|']
    for l in linhas:
        caso = l['caso']
        caps, extra = capturas_do_caso(caso)
        todas = caps + extra
        if todas:
            arqs = '<br>'.join(f'[{p}/{n}]({url_arq(i)})' for (p, n, i, _d) in todas)
            desc = '<br>'.join(d for (_p, _n, _i, d) in todas)
        else:
            arqs, desc = '—', 'Sem captura; resultado registrado pela testadora' if caso != 'CT-FUN-37' else 'Inspeção de código (JSON local)'
        idx.append(f'| {caso} | {l["status"]} | {arqs} | {desc} | [CT-FUN-{caso[-2:]}/](CT-FUN-{caso[-2:]}/) |')

        pasta = os.path.join(EVID, caso)
        os.makedirs(pasta, exist_ok=True)
        md = [f'# {caso} – {l["titulo"]}', '',
              f'**Status:** {l["status"]}' + (f' · **Defeito:** {l["defeito"]}' if l['defeito'] else ''), '',
              f'**Ambiente:** {l["dispositivo"]} · {l["sistema_operacional"]} · {l["data_hora"]}', '',
              f'**Resultado esperado:** {l["resultado_esperado"]}', '',
              f'**Resultado obtido:** {l["resultado_obtido"]}', '']
        if l['observacoes']:
            md += [f'**Observações:** {l["observacoes"]}', '']
        md += ['## Capturas', '']
        if todas:
            md += [f'- [{p}/{n}]({url_arq(i)}) – {d}' for (p, n, i, d) in todas]
        else:
            md += ['- Nenhuma captura para este caso.']
        locais = sorted(x for x in os.listdir(pasta) if x.endswith('.json'))
        if locais:
            md += ['', '## Registros locais (JSON)', ''] + [f'- [{x}]({x})' for x in locais]
        with open(os.path.join(pasta, 'evidencia-celular.md'), 'w', encoding='utf-8') as f:
            f.write('\n'.join(md) + '\n')
    idx += ['', '**Execuções repetidas do Jest.** As pastas CT-FUN-16/ e CT-FUN-19/ guardam um JSON por execução. As de 08/12 18:48 e de 09/12 00:01 a 00:05 (UTC) deram Reprovado, com o mesmo resultado. A de 23:57 (UTC) deu Bloqueado porque o backend estava desligado. As capturas de tela correspondem às execuções 2026-12-09T00-03-59-036Z (CT-FUN-16) e 2026-12-09T00-05-23-998Z (CT-FUN-19).']
    with open(os.path.join(EVID, 'INDICE-EVIDENCIAS.md'), 'w', encoding='utf-8') as f:
        f.write('\n'.join(idx) + '\n')


def escrever_resumo(linhas):
    c = Counter(l['status'] for l in linhas)
    execs = c['Aprovado'] + c['Reprovado']
    alta = [l for l in linhas if l['prioridade'] == 'Alta']
    alta_exec = sum(1 for l in alta if l['status'] != 'Bloqueado')
    pr = 100 * c['Aprovado'] / execs
    fmt = lambda x: f'{x:.1f}'.replace('.', ',')
    out = ['# Resumo de execução – Ciclo 1 (Testes Funcionais)', '',
           'Projeto de testes de origem: EPD-PRJ-001 (Trabalho 2), seção 4.1 – casos CT-FUN-01 a CT-FUN-37.',
           'Registro de cada execução: [diario-de-testes.csv](diario-de-testes.csv) · defeitos: [defeitos.md](defeitos.md) · evidências: [../evidencias/INDICE-EVIDENCIAS.md](../evidencias/INDICE-EVIDENCIAS.md).', '',
           '## Ambiente efetivamente utilizado', '',
           '| Item | Valor |', '|---|---|',
           f'| Dispositivo | {AMBIENTE["dispositivo"]} |',
           f'| Sistema e app | {AMBIENTE["so"]} |',
           f'| Rede | {AMBIENTE["rede"]} |',
           '| Servidor | backend/server.js no computador da equipe (Node v24.19.0, Linux) |',
           f'| Build / commit | {AMBIENTE["commit"]} |',
           f'| Período da execução manual | {AMBIENTE["data"]} (capturas entre 18h12 e 19h10) |',
           '| Execução automática | CT-FUN-16 e 19 em Jest, 08/12/2026 20h04 e 20h06, horário local (UTC 00:03 e 00:05 de 09/12) |',
           '| Execução complementar | Script `automacao/executar-ciclo1.mjs` pela API, 08/12/2026 18:48 ([automacao/diario-execucao-api.csv](automacao/diario-execucao-api.csv)) |',
           f'| Executora | {AMBIENTE["executor"]} |', '',
           '## Totais', '', '| Status | Quantidade |', '|---|---|',
           f'| Aprovado | {c["Aprovado"]} |', f'| Reprovado | {c["Reprovado"]} |', f'| Bloqueado | {c["Bloqueado"]} |',
           f'| **Total** | **{len(linhas)}** |', '',
           f'Executados: {execs} de {len(linhas)} · Pass rate (aprovados ÷ executados): **{fmt(pr)}%** · Prioridade Alta executados: {alta_exec} de {len(alta)}', '',
           '## Critérios de saída do Ciclo 1 (EPD-PT-001, Quadro 15)', '',
           '| Critério | Meta | Obtido | Situação |', '|---|---|---|---|',
           f'| CT executados | 37 | {execs} | Não atingido |',
           f'| Pass rate | ≥ 95% | {fmt(pr)}% | Não atingido |',
           f'| CT de prioridade Alta executados | 100% | {fmt(100 * alta_exec / len(alta))}% | Não atingido |',
           '| Defeitos S1 e S2 em aberto | 0 | 6 (DEF-01, DEF-02, DEF-04, DEF-05, DEF-07, DEF-08) | Não atingido |', '',
           '## Resultado por caso', '',
           '| Caso | Requisitos | Prioridade | Tipo | Status | Defeito | Evidência |', '|---|---|---|---|---|---|---|']
    for l in linhas:
        caps, extra = capturas_do_caso(l['caso'])
        ev = f'{len(caps + extra)} captura(s)' if caps or extra else ('JSON' if l['caso'] == 'CT-FUN-37' else '—')
        out.append(f'| {l["caso"]} | {l["requisitos"]} | {l["prioridade"]} | {l["tipo"]} | {l["status"]} | {l["defeito"] or "—"} | [{ev}](../evidencias/{l["caso"]}/evidencia-celular.md) |')
    out += ['', '## Status anotado na execução manual × status final', '',
            'Nestes casos o status final é diferente do anotado durante a execução no celular, pelo critério de julgamento do roteiro (o obtido tem de corresponder ao resultado esperado do EPD-PRJ-001):', '',
            '| Caso | Anotado | Final | Motivo |', '|---|---|---|---|']
    for l in linhas:
        nota = CEL[l['caso']][2]
        if nota:
            out.append(f'| {l["caso"]} | Aprovado | {l["status"]} | {nota} |')
    casos_def = {}
    for l in linhas:
        for d in filter(None, (x.strip() for x in l['defeito'].split(','))):
            casos_def.setdefault(d, []).append(l['caso'])
    out += ['', '## Defeitos registrados', '',
            '| ID | Título | Severidade | Casos (status final) |', '|---|---|---|---|']
    for d, (tit, sev) in DEFEITOS.items():
        out.append(f'| {d} | {tit} | {sev} | {", ".join(casos_def.get(d, [])) or "—"} |')
    out += ['', 'Detalhes, reprodução e evidências: [defeitos.md](defeitos.md). Nos CT-FUN-34 a 36 (Bloqueados) o DEF-01 impediria o passo 3 mesmo com o aparelho certo.']
    with open(os.path.join(RES, 'resumo-execucao.md'), 'w', encoding='utf-8') as f:
        f.write('\n'.join(out) + '\n')


if __name__ == '__main__':
    main()
