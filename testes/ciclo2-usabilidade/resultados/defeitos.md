# Registro de defeitos — Ciclo 2

## DEF-09 — Orientação fixa em retrato

- **Data/autor:** 07/12/2026 por Aila Moreira
- **Contexto:** CT-USA-04; Android via Expo.
- **Requisitos:** RNF01, RF01.
- **Descrição:** o app não permite paisagem. Esperava-se preservar os dados e reorganizar o layout ao girar.
- **Reprodução:** abrir o app e exibir dados/resultados; girar o dispositivo para paisagem.
- **Severidade:** S3 – média.
- **Situação:** Novo.
- **Evidência:** `../evidencias/ct-usa-04/rotacao video.mp4`; `../evidencias/ct-usa-04/appjson.png`.

## DEF-10 — Alvos e contraste abaixo das referências de acessibilidade

- **Data/autor:** 07/12/2026 por Aila Moreira
- **Contexto:** CT-USA-11; Android/Accessibility Scanner; versão/commit do build não documentados.
- **Requisitos:** RNF01.
- **Descrição:** relatórios identificam alvos de toque de 44 dp e 40 × 41 dp e combinações de texto/fundo com contraste entre 2,41:1 e 4,28:1. O esperado é alvo mínimo de 48 dp e contraste de 4,5:1 para texto normal.
- **Reprodução:** abrir as telas do módulo e executar o Accessibility Scanner; consultar as capturas e relatórios anexos.
- **Severidade:** S3 – média.
- **Situação:** Novo.
- **Evidência:** `../evidencias/ct-usa-11/report1.txt` a `report4.txt`; `screen1.png` a `screen4.png`.

## Observação sobre CT-USA-09

As capturas mostram o texto `AxiosError: Request failed with status code 422` na faixa do overlay de desenvolvimento do Expo Go, separado do alerta funcional do aplicativo. O roteiro pede identificar esse contexto. Não foi registrado como defeito funcional.