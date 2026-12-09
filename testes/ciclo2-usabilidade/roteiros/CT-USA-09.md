### CT-USA-09 – Qualidade das mensagens de erro de validação

* **Requisitos:** RNF01, RF03, RN01, RN02 · IT-09
* **Prioridade:** Alta
* **Tipo:** Manual (inspeção / lista de verificação)
* **Pré-condições:** Arquivos D04 a D08 e a entrada manual inválida do CT-FUN-03 disponíveis.
* **Entradas:** `D04`, `D05`, `D06`, `D07a` e `D07c`, `D08a` a `D08d` e `"abc"` na entrada manual.

#### Passos
1. Provocar cada rejeição e copiar o texto exato da mensagem.
2. Avaliar cada mensagem na tabela da seção 5.5:
   * **(a)** diz o motivo;
   * **(b)** linguagem do usuário, sem termos técnicos;
   * **(c)** orienta como corrigir;
   * **(d)** indica linha ou coluna (desejável).

#### Resultado Esperado
Todas as rejeições atendem a (a), (b) e (c); nenhuma exibe erro técnico (stack trace, JSON, código de exceção). Se aparecer o aviso `"AxiosError"`, anote se é o overlay de desenvolvimento do Expo Go.

#### Registro
* **Mensagens que falharam:** Nas capturas disponíveis, as mensagens de importação explicam a rejeição e citam valores não numéricos ou formato aceito; a entrada manual `abc` informa que aceita inteiros/decimais e orienta separadores. O aviso `AxiosError: Request failed with status code 422` aparece na faixa inferior do Expo Go (overlay de desenvolvimento), separado da mensagem do app.
* **Status:** Aprovado.
* **Evidência:** `evidencias/ct-usa-09/resultados de cada erro/` (D04, D05, D06, D07a, D07c, D08a–D08d e abc em inserção manual).
* **Defeito:** Nenhum defeito de mensagem do app atribuído com a evidência disponível.