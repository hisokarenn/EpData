### CT-USA-05 – Escala de fonte e densidade de tela do sistema

* **Requisitos:** RNF01 · IT-09
* **Prioridade:** Média
* **Tipo:** Manual (inspeção visual)
* **Plataforma:** Android com opção de tamanho de exibição e de fonte.
* **Pré-condições:** D01 carregado.
* **Entradas:** Fonte em escala 1,3× e tamanho de exibição "grande" e "pequeno".

#### Passos
1. Ajustar a fonte para 1,3× (nas configurações ou com `adb shell settings put system font_scale 1.3`).
2. Percorrer as telas do módulo com print.
3. Alterar o tamanho de exibição e repetir. Ao terminar, voltar a escala para 1.0.

#### Resultado Esperado
Sem truncamento nem sobreposição de texto; botões continuam acionáveis.

#### Registro
* **Resultado obtido:** O aplicativo foi avaliado usando a fonte em escala 1,3x no tamanho de exibição grande e apresentou bons resultados. O EpData também foi avaliado com escala menor e apresentou bons resultados, ambos testado no mesmo dispositivo.
* **Status:** Aprovado.
* **Evidência:** `evidencias/ct-usa-05/`.
* **Defeito:** Não apresentou defeitos.
