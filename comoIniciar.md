# Como executar o EpData

Este documento apresenta o passo a passo para instalar, configurar e executar o **EpData** pela primeira vez, além de orientar como iniciar o sistema nas próximas utilizações.

O projeto utiliza:
- **Frontend:** React Native com Expo.
- **Backend:** Node.js com Express.
- **Banco de dados:** SQLite.

O sistema permite que o aplicativo seja executado no celular por meio do Expo Go, enquanto o backend funciona no computador. Para que essa comunicação aconteça, ambos precisam estar conectados à mesma rede Wi-Fi.

---

## 1. Pré-requisitos

Antes de executar o projeto, é necessário instalar algumas ferramentas.

### 1.1. Node.js e npm

O Node.js é responsável por executar o backend e o inicializador do projeto. O npm é utilizado para instalar as dependências.

**Windows:**

1. Acesse https://nodejs.org/.
2. Baixe a versão LTS.
3. Execute o instalador e siga as instruções.
4. Após a instalação, abra o PowerShell ou Prompt de Comando.

**Linux (Ubuntu/Debian):**

Instale o Node.js e o npm utilizando o gerenciador de pacotes ou uma distribuição Node.js LTS.

```bash
sudo apt update
sudo apt install nodejs npm
```

Recomenda-se utilizar uma versão LTS compatível com as dependências do projeto.

### 1.2. Expo Go

O Expo Go permite executar o aplicativo diretamente no celular, sem precisar gerar um APK.

- **Android:** disponível na Google Play Store.
- **iOS:** disponível na App Store.

Instale o aplicativo antes de iniciar o frontend.

### 1.3. Git

O Git é necessário para clonar o repositório.

Caso ainda não esteja instalado:

**Windows:** https://git-scm.com/downloads

**Linux:**

```bash
sudo apt install git
```

### 1.4. Verificando as instalações

Abra um terminal e execute:

```bash
node -v
npm -v
git --version
```

Se os comandos retornarem os números das versões instaladas, as ferramentas estão disponíveis.

---

## 2. Obtendo o projeto

Abra o terminal e escolha um diretório onde deseja armazenar o projeto.

Execute:

```bash
git clone https://github.com/hisokarenn/EpData.git
```

Entre na pasta do projeto:

```bash
cd EpData
```

A estrutura principal deverá ser semelhante a:

```text
EpData/
│
├── backend/
│   ├── server.js
│   ├── package.json
│   └── ...
│
├── frontend/
│   ├── src/
│   │   └── config/
│   │       └── api.js
│   ├── package.json
│   └── ...
│
├── iniciar.js
├── package.json
└── comoIniciar.md
```

---

## 3. Configurando a conexão Wi-Fi

**Atenção:** esta etapa é importante para que o aplicativo instalado no celular consiga se comunicar com o backend executado no computador.

O celular e o computador precisam estar conectados à mesma rede Wi-Fi.

### 3.1. Verificando o IP do computador

O endereço IP identifica o computador dentro da rede local.

**Windows:**

1. Abra o Prompt de Comando ou PowerShell.
2. Execute:

```powershell
ipconfig
```

3. Localize o adaptador correspondente à rede Wi-Fi.
4. Procure a informação **Endereço IPv4**.

Exemplo:

```text
Adaptador de Rede sem Fio Wi-Fi:

Endereço IPv4: 192.168.1.10
```

Nesse exemplo, o IP do computador é `192.168.1.10`.

**Linux:**

1. Abra o terminal.
2. Execute:

```bash
hostname -I
```

O comando apresenta os endereços IP disponíveis no computador.

Outra opção é:

```bash
ip -4 addr show
```

Procure a interface de rede Wi-Fi, geralmente identificada por nomes como `wlan0` ou `wlp2s0`, e localize o endereço IPv4.

Exemplo:

```text
inet 192.168.1.10/24
```

Nesse exemplo, o IP do computador é `192.168.1.10`.

**Importante:** se aparecerem vários endereços IP, utilize o endereço IPv4 da interface Wi-Fi que está conectada à mesma rede do celular. Evite utilizar endereços de interfaces virtuais, Docker ou VPN.

### 3.2. Verificando o IP do celular

O procedimento depende do sistema operacional do aparelho.

**Android:**

1. Abra as configurações do celular.
2. Entre em Wi-Fi ou Internet.
3. Selecione a rede Wi-Fi conectada.
4. Abra os detalhes da rede.
5. Localize a informação Endereço IP.

Exemplo:

```text
Endereço IP: 192.168.1.15
```

**iPhone (iOS):**

1. Abra os Ajustes.
2. Entre em Wi-Fi.
3. Localize a rede conectada.
4. Toque no ícone de informações (ⓘ).
5. Procure a seção Endereço IPv4.
6. Consulte o campo Endereço IP.

Exemplo:

```text
Endereço IP: 192.168.1.15
```

### 3.3. Como saber se estão na mesma rede?

Compare os endereços IPv4 do computador e do celular.

Exemplo de dispositivos na mesma rede:

| Dispositivo | Endereço IP |
|---|---|
| Computador | 192.168.1.10 |
| Celular | 192.168.1.15 |

Nesse exemplo, os dispositivos provavelmente estão na mesma sub-rede, considerando uma máscara de rede comum `/24` (`255.255.255.0`).

Exemplo de dispositivos em redes diferentes:

| Dispositivo | Endereço IP |
|---|---|
| Computador | 192.168.1.10 |
| Celular | 192.168.0.15 |

Nesse caso, os dispositivos podem estar em sub-redes diferentes.

**Observação:** não basta comparar apenas os três primeiros números em todos os cenários. A confirmação depende também da máscara de sub-rede e da configuração do roteador.

---

## 4. Executando o sistema

O EpData possui um inicializador automático localizado na raiz do projeto, chamado `iniciar.js`.

Esse arquivo é responsável por verificar as dependências, preparar as configurações e iniciar o backend e o frontend.

Não é necessário iniciar cada serviço manualmente.

### 4.1. Primeira execução

Após clonar o repositório e entrar na pasta `EpData`, execute:

```bash
npm run iniciar
```

O inicializador realizará as seguintes etapas:

**Etapa 1 — Verificação das dependências**

- Verifica se os diretórios do frontend e backend existem.
- Verifica os arquivos `package.json`.
- Instala as dependências necessárias caso ainda não estejam instaladas.
- Utiliza `npm ci` quando existe `package-lock.json`, ou `npm install` quando não existe.

**Etapa 2 — Configuração do sistema**

- Cria o arquivo `backend/.env` caso ele não exista.
- Preserva as configurações já existentes no backend.
- Identifica o endereço IP local do computador.
- Atualiza automaticamente o arquivo `frontend/.env` com o endereço da API.

**Etapa 3 — Inicialização do backend**

- Verifica se já existe um serviço respondendo na porta configurada.
- Caso não exista, inicia o backend.
- Aguarda o servidor ficar disponível antes de continuar.

**Etapa 4 — Inicialização do frontend**

- Inicia o Expo.
- Apresenta o QR Code no terminal.
- Permite abrir o aplicativo utilizando o Expo Go.

### 4.2. Configuração da chave Gemini

O arquivo `backend/.env` também pode conter a chave de API do Gemini.

Caso seja necessário utilizar o chatbot, configure a chave:

```env
GEMINI_API_KEY=sua_chave_aqui
```

A chave deve ser obtida pelo serviço Google AI Studio.

A ausência dessa chave pode impedir o funcionamento das funcionalidades de inteligência artificial, mas não necessariamente das demais funcionalidades do sistema.

**Importante:** não compartilhe sua chave de API nem a envie para o GitHub.

---

## 5. Configuração automática do endereço IP

O frontend utiliza a variável de ambiente `EXPO_PUBLIC_API_URL` para identificar onde o backend está disponível.

O arquivo responsável por consumir essa variável é:

```text
frontend/src/config/api.js
```

Seu conteúdo utiliza:

```javascript
export const API_URL = process.env.EXPO_PUBLIC_API_URL;
```

O inicializador atualiza automaticamente o arquivo:

```text
frontend/.env
```

Exemplo:

```env
EXPO_PUBLIC_API_URL=http://192.168.1.10:3000/api
```

Nesse exemplo:

- `192.168.1.10` representa o IP do computador.
- `3000` representa a porta do backend.
- `/api` representa o caminho utilizado pela API.

Não é necessário alterar manualmente o arquivo `api.js`.

Sempre que o inicializador for executado, ele tentará identificar o IP atual do computador e atualizar o endereço utilizado pelo frontend.

Isso é importante porque o IP pode mudar quando o computador se conecta a outra rede Wi-Fi ou quando o roteador atribui um novo endereço.

---

## 6. Utilizações seguintes

Depois da primeira execução, não é necessário repetir a instalação manualmente.

Sempre que desejar utilizar o EpData novamente:

1. Ligue o computador.
2. Conecte o computador à rede Wi-Fi.
3. Conecte o celular à mesma rede Wi-Fi.
4. Abra o terminal.
5. Entre na pasta do projeto.
6. Execute:

```bash
npm run iniciar
```

O inicializador verificará as dependências existentes, atualizará o endereço IP da API e iniciará os serviços.

Não é necessário clonar o repositório novamente ou instalar todas as dependências a cada utilização.

---

## 7. Acessando o aplicativo pelo celular

Após executar o inicializador:

1. Aguarde o backend iniciar.
2. Aguarde o Expo apresentar o QR Code.
3. Abra o aplicativo Expo Go no celular.
4. Escaneie o QR Code apresentado no terminal.
5. Aguarde o carregamento do aplicativo.

O celular utilizará o endereço IP do computador para realizar as requisições ao backend.

**Atenção:** mantenha o terminal aberto enquanto estiver utilizando o sistema, pois ele mantém os serviços em execução.

Para encerrar o sistema, pressione:

```text
CTRL + C
```

---

## 8. Solução de problemas

### 8.1. O aplicativo não consegue se conectar ao backend

Verifique:

- O computador e o celular estão na mesma rede Wi-Fi?
- O endereço IP configurado no `frontend/.env` está correto?
- O backend está em execução?
- A porta 3000 está disponível?
- O firewall está bloqueando as conexões?

Também confirme se o backend está escutando em `0.0.0.0`, permitindo conexões de outros dispositivos da rede local.

### 8.2. O Expo Go não consegue carregar o aplicativo

Verifique:

- Se o Expo está em execução no computador.
- Se o celular está conectado à mesma rede Wi-Fi.
- Se o QR Code foi gerado corretamente.
- Se o firewall está permitindo as conexões necessárias do Expo.

Se a rede bloquear a comunicação entre dispositivos, experimente outra rede Wi-Fi.

### 8.3. Firewall do Windows

O Firewall do Windows pode bloquear conexões externas ao backend.

Caso seja solicitado, permita o acesso do Node.js em redes privadas.

Se necessário, verifique as regras de entrada para a porta TCP 3000.

### 8.4. Firewall do Linux

Em distribuições que utilizam UFW, verifique o estado:

```bash
sudo ufw status
```

Se estiver ativo e bloqueando a comunicação, permita a porta do backend na rede local:

```bash
sudo ufw allow 3000/tcp
```

A porta utilizada pelo Expo também precisa estar acessível conforme o modo de conexão utilizado.

### 8.5. O IP do computador mudou

Se o computador foi conectado a outra rede Wi-Fi, o endereço IP pode ter mudado.

Basta executar novamente:

```bash
npm run iniciar
```

O inicializador atualizará o endereço da API no frontend.

### 8.6. O backend não inicia

Verifique:

- Se as dependências do backend foram instaladas.
- Se o arquivo `backend/.env` está configurado corretamente.
- Se a porta do backend já está sendo utilizada por outro programa.
- Se existem erros apresentados no terminal.

### 8.7. A rede Wi-Fi não permite comunicação entre dispositivos

Algumas redes possuem isolamento de clientes, também conhecido como AP Isolation ou Client Isolation.

Esse recurso impede que dispositivos conectados ao mesmo Wi-Fi se comuniquem diretamente.

Se o celular e o computador estiverem na mesma rede, mas não conseguirem se conectar, verifique se esse recurso está ativado no roteador.

Redes Wi-Fi públicas, corporativas e de convidados podem apresentar essa restrição.

---

## 9. Resumo dos comandos

| Ação | Comando |
|---|---|
| Clonar o repositório | `git clone https://github.com/hisokarenn/EpData.git` |
| Entrar na pasta | `cd EpData` |
| Verificar Node.js | `node -v` |
| Verificar npm | `npm -v` |
| Verificar IP no Windows | `ipconfig` |
| Verificar IP no Linux | `hostname -I` |
| Iniciar o EpData | `npm run iniciar` |
| Encerrar o sistema | `CTRL + C` |

---

## 10. Considerações finais

O inicializador foi desenvolvido para simplificar a execução do EpData, permitindo que novos usuários utilizem o sistema sem precisar iniciar manualmente o frontend e o backend.

O mesmo comando de inicialização pode ser utilizado tanto no Windows quanto no Linux:

```bash
npm run iniciar
```

A configuração automática do endereço IP reduz a necessidade de alterações manuais quando o computador muda de rede.

Para o funcionamento correto, é fundamental que o celular e o computador estejam conectados à mesma rede Wi-Fi e que a comunicação entre os dispositivos não esteja bloqueada pelo roteador ou firewall.

**Com essas configurações, o usuário poderá iniciar o EpData e acessar o aplicativo pelo celular utilizando o Expo Go.**
