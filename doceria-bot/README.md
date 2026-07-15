# 🍫 Doceria Bot — Atendimento automático no WhatsApp

Bot de atendimento para a **Doce Encanto**. Quando o cliente clica em **Encomendar**
no site e envia a mensagem no WhatsApp, o bot responde automaticamente com um menu
de 3 opções e conduz a encomenda sozinho.

Projeto **independente do site** (DoceriaGourmet) — pode rodar em qualquer máquina
ou servidor.

## Como funciona

```
Cliente (site) ──clica "Encomendar"──▶ WhatsApp da doceria
                                            │
                                            ▼
                                     🤖 doceria-bot
                                            │
                     ┌──────────────────────┼──────────────────────┐
                     ▼                      ▼                      ▼
              1. Fazer encomenda    2. Horários/endereço    3. Falar com atendente
                     │
              escolhe o doce → quantidade → confirmação → pedido anotado
```

- Usa a biblioteca [whatsapp-web.js](https://wwebjs.dev/): o bot se conecta como
  um "Aparelho conectado" do WhatsApp (igual ao WhatsApp Web), via QR code.
- A conversa de cada cliente é uma sessão com estados (menu → produto → quantidade
  → confirmação). Após 15 minutos sem resposta, volta ao menu.
- Se o cliente escolher **3 (atendente)**, o bot fica em silêncio por 30 minutos
  naquela conversa para o atendimento humano acontecer sem interferência.
- Pedidos confirmados aparecem no console com `🧾 NOVO PEDIDO`.

## Requisitos

- Node.js 18 ou superior
- Um número de WhatsApp para a doceria (pode ser o WhatsApp normal ou Business)

## Instalação e uso

```bash
npm install
npm start
```

Na primeira execução, um **QR code** aparece no terminal. Escaneie com o celular
da doceria em **WhatsApp > Configurações > Aparelhos conectados > Conectar aparelho**.
A sessão fica salva na pasta `.wwebjs_auth/`, então nas próximas vezes basta
`npm start` (sem QR code).

O bot precisa ficar rodando para responder. Em produção, use `pm2`:

```bash
npm install -g pm2
pm2 start src/index.js --name doceria-bot
```

## Personalização

- **Horários, endereço e tempos de espera**: `src/config.js` (objeto `STORE`)
- **Cardápio e preços**: `src/config.js` (lista `PRODUCTS`) — mantenha igual ao
  site em `DoceriaGourmet/src/components/Products.jsx`
- **Textos das mensagens**: `src/messages.js`
- **Fluxo da conversa**: `src/flows.js`

⚠️ Não esqueça de colocar o número real da doceria no site, em
`DoceriaGourmet/src/constants.js` (`WHATSAPP_NUMBER`) — hoje está com um número
de exemplo. Deve ser o mesmo número conectado ao bot.

## Aviso importante

O `whatsapp-web.js` é uma biblioteca **não oficial** (automatiza o WhatsApp Web).
É gratuita e muito usada, mas o WhatsApp não dá garantias — em casos raros a conta
pode ser sinalizada. Para um negócio em escala, o caminho oficial é a
[WhatsApp Business Cloud API](https://developers.facebook.com/docs/whatsapp/cloud-api)
da Meta (exige cadastro de empresa e tem custo por conversa). Para começar e para
portfólio, esta solução é a mais prática.
