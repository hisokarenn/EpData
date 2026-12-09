### CT-USA-11 – Alvos de toque e contraste

* **Requisitos:** RNF01 · IT-09
* **Prioridade:** Baixa
* **Tipo:** Manual (inspeção / lista de verificação)
* **Pré-condições:** Telas do módulo abertas; Accessibility Scanner (Android) instalado; medidor de contraste (por exemplo o WebAIM Contrast Checker).
* **Entradas:** Telas de entrada de dados, resultados e fórmulas.

#### Passos
1. Medir a área de toque de botões e campos com o Accessibility Scanner.
2. Pegar a cor do texto e do fundo em um print e medir a razão de contraste.

#### Resultado Esperado
Alvos de toque de pelo menos 48 dp (Android); contraste de texto normal de pelo menos 4,5:1 (WCAG 2.1, nível AA).

#### Registro
* **Medições:** O Accessibility Scanner detectou alvos de 44 dp de altura na navegação inferior e um alvo de 40 × 41 dp. Foram reportadas razões de contraste de 3,24:1, 3,32:1, 2,41:1, 3,62:1, 3,49:1 e 4,28:1; todas abaixo de 4,5:1 para texto normal (a ferramenta sugere 3,0:1 em alguns textos grandes/ícones).
* **Status:** Reprovado — há alvos abaixo de 48 dp e textos abaixo da referência de contraste esperada.
* **Evidência:** `evidencias/ct-usa-11/report1.txt` a `report4.txt` e `screen1.png` a `screen4.png`. Exemplos: 44 dp (report1/2), 40 × 41 dp e 3,32:1 (report3), 4,28:1 (report4).
* **Defeito:** DEF-10 — alvos de toque menores que 48 dp e contraste insuficiente em elementos da interface (severidade S3 – média; requer revisão de acessibilidade).
