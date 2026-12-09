### CT-USA-10 – Feedback de estado durante o processamento

* **Requisitos:** RNF01, RF02, RNF02 · IT-09
* **Prioridade:** Média
* **Tipo:** Manual (baseado em experiência)
* **Pré-condições:** D19 sem cabeçalho no dispositivo. O D02 não serve aqui, porque tem só 100 linhas e o processamento é rápido demais para observar o indicador.
* **Entradas:** `D19` (≈ 5 MB).

#### Passos
1. Gravar a tela e importar o D19.
2. Observar até a exibição dos resultados e medir o tempo até o indicador de progresso aparecer.
3. Importar de novo e tocar duas vezes no botão de confirmação durante o envio; conferir no log do backend quantas requisições chegaram.

#### Resultado Esperado
Indicador de progresso em até 1 s e permanece até os resultados; o toque duplo não gera envio duplicado; a interface não parece travada.

#### Registro
* **Tempo até o indicador:** Para carregar o arquivo csv, foram necessários 15 segundos.
* **Requisições no toque duplo:** Não ocorreu envio duplicado.
* **Status:** Aprovado.
* **Evidência:** `evidencias/ct-usa-10/tempo de carregamento.mp4`, `evidencias/ct-usa-10/toque duplo.mp4` e `evidencias/ct-usa-10/D19.csv`.
* **Defeito:** Não apresentou defeitos.