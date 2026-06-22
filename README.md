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

## 🚀 Como rodar o projeto

### Pré-requisitos

- [Node.js](https://nodejs.org/) v18+
- [Expo CLI](https://docs.expo.dev/get-started/installation/)
- Aplicativo **Expo Go** instalado no celular (Android ou iOS)
- Chave de API do [Google Gemini](https://aistudio.google.com/)

> ⚠️ O celular e o computador precisam estar na **mesma rede Wi-Fi** para o frontend se comunicar com o backend.

---

### 1. Clonar o repositório

```bash
git clone https://github.com/seu-usuario/epdata.git
cd epdata
```

---

### 2. Configurar e iniciar o Backend

```bash
cd backend
npm install
```

Crie o arquivo `.env` na raiz do `backend/`:

```env
PORT=3000
NODE_ENV=development
CLIENT_URL=http://localhost:8081
GEMINI_API_KEY=sua_chave_api_aqui
```

Inicie o servidor:

```bash
# Produção
npm start

# Desenvolvimento (com hot reload)
npm run dev
```

O servidor estará disponível em `http://0.0.0.0:3000`.

---

### 3. Configurar e iniciar o Frontend

```bash
cd frontend
npm install
```

Crie o arquivo `.env` na raiz do `frontend/`:

```env
EXPO_PUBLIC_API_URL=http://SEU_IP_LOCAL:3000/api
```

> 💡 Para descobrir seu IP local: `ipconfig` (Windows) ou `ifconfig` / `ip a` (Linux/Mac). Exemplo: `192.168.1.110`.

Inicie o app:

```bash
npx expo start
```

Escaneie o QR Code exibido no terminal com o **Expo Go**.

## 📄 Licença

Este projeto está sob a licença **MIT**. Veja o arquivo [LICENSE](LICENSE) para mais detalhes.

## Autores
- Aila Karoline Santana Moreira
- Gustavo de Oliveira Pena
- Karen Vitória Rodrigues Pereira
