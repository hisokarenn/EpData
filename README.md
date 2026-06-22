# 📊 EpData

**EpData** é um aplicativo mobile de estatística descritiva desenvolvido com **React Native (Expo)** no frontend e **Node.js (Express)** no backend. Permite que estudantes e profissionais importem dados, realizem cálculos estatísticos completos, visualizem gráficos e exportem resultados — tudo pelo celular, com auxílio de um assistente de IA integrado.

## ✨ Funcionalidades

- **Entrada de dados** via digitação manual ou importação de arquivos `.csv` / `.xlsx` (até 5 MB)
- **Cálculos estatísticos** para dados amostrais e populacionais, agrupados e não agrupados:
  - Média, mediana, moda
  - Desvio padrão, variância, coeficiente de variação
  - Tabela de distribuição de frequências e tabela de dispersão
  - Diagrama de Ramos e Folhas
- **Visualização de gráficos**: Histograma e Ogiva gerado a partir dos dados calculados
- **Exportação de resultados** em CSV, XLSX, PDF e PNG/JPG (histograma e Ogiva)
- **Assistente de IA** (Google Gemini) para responder perguntas sobre o dataset carregado
- **Seção de Aprendizado** com aulas e apostilas em estatística


## 🏗️ Arquitetura

### Backend

Segue a arquitetura em camadas **MVC** e aplica três padrões de projeto GoF:

| Padrão | Onde é aplicado |
|---|---|
| **Singleton** | `DatabaseSingleton` — garante uma única conexão com o SQLite |
| **Strategy** | `CalculadoraEstatisticaContext` + 5 estratégias de cálculo estatístico |
| **Factory Method** | `ExportCreator` / `ConcreteExportCreator` — geração de arquivos CSV, XLSX, PDF e histograma |

### Frontend

Aplicativo React Native com navegação por abas (bottom tabs) e as seguintes telas:

- **Home** — listagem de datasets salvos
- **Ingestão Manual / CSV** — entrada e importação de dados
- **Calculadora** — configuração e disparo dos cálculos
- **Resultados** — exibição das medidas estatísticas (amostral e populacional)
- **Gráficos** — Histograma interativo
- **Tabelas** — Ramos e Folhas, Tabela de Dispersão, Tabela de Distribuição
- **Chatbot** — assistente de IA com contexto do dataset
- **Aprendizado** — Aulas e Apostilas


## 📄 Licença

Este projeto está sob a licença **MIT**. Veja o arquivo [LICENSE](LICENSE) para mais detalhes.

## Autores
- Aila Karoline Santana Moreira
- Gustavo de Oliveira Pena
- Karen Vitória Rodrigues Pereira
