// Ponto de entrada: conecta o cliente do WhatsApp e liga os eventos
// (pareamento, mensagens de clientes e modo de teste) ao fluxo do bot.

const { Client, LocalAuth } = require("whatsapp-web.js");
const qrcode = require("qrcode-terminal");
const { BOT } = require("./config");
const { handleMessage } = require("./flows");

// Caractere invisível no início das respostas do modo de teste, para o bot
// não processar as próprias mensagens de novo (evita loop infinito).
const BOT_MARK = "​";

const client = new Client({
  // Salva a sessão em .wwebjs_auth para não precisar escanear o QR toda vez
  authStrategy: new LocalAuth(),
  puppeteer: {
    headless: true,
    args: ["--no-sandbox", "--disable-setuid-sandbox"],
  },
});

// Pareamento por código digitado no celular (mais confiável que escanear o QR).
// Se a geração do código falhar, o QR é mostrado como alternativa.
let pairingCodeRequested = false;

async function showPairingCodeOrQr(qr) {
  if (pairingCodeRequested) return;
  pairingCodeRequested = true;

  try {
    const code = await client.requestPairingCode(BOT.number);
    console.log(`\n🔑 CÓDIGO DE PAREAMENTO: ${code}\n`);
    console.log("No celular da doceria:");
    console.log("  WhatsApp > Configurações > Aparelhos conectados > Conectar aparelho");
    console.log("  > 'Conectar com número de telefone' e digite o código acima.\n");
  } catch (error) {
    console.error("Falha ao gerar código de pareamento, usando QR:", error.message);
    qrcode.generate(qr, { small: true });
  }
}

// Ignora canais/newsletters, status e listas de transmissão
function isBroadcastChat(chatId) {
  return (
    chatId === "status@broadcast" ||
    chatId.endsWith("@newsletter") ||
    chatId.endsWith("@broadcast")
  );
}

async function handleCustomerMessage(message) {
  if (isBroadcastChat(message.from)) return;

  const chat = await message.getChat();
  if (chat.isGroup) return; // ignora grupos
  if (message.type !== "chat") return; // ignora áudios, figurinhas, mídia etc.

  console.log(`📩 ${message.from}: ${message.body}`);
  const reply = handleMessage(message.from, message.body);
  if (reply) {
    await client.sendMessage(message.from, reply);
  }
}

// O chat "mensagem para você mesmo" pode aparecer com o id tradicional
// (@c.us) ou com o id interno novo do WhatsApp (@lid)
function getSelfChatIds(message) {
  return [
    message.from,
    client.info && client.info.wid && client.info.wid._serialized,
    client.info && client.info.lid && client.info.lid._serialized,
    BOT.selfLid,
  ].filter(Boolean);
}

// Modo de teste: na conversa "Mensagem para você mesmo" do WhatsApp da doceria,
// o bot responde normalmente.
async function handleSelfTestMessage(message) {
  if (!message.fromMe) return; // mensagens de clientes chegam pelo evento "message"
  if (!getSelfChatIds(message).includes(message.to)) return; // só vale no chat consigo mesmo
  if (message.type !== "chat" || message.body.startsWith(BOT_MARK)) return;

  console.log(`🧪 TESTE (você mesmo): ${message.body}`);
  const reply = handleMessage("self-test", message.body);
  if (reply) {
    await client.sendMessage(message.to, BOT_MARK + reply);
  }
}

client.on("qr", showPairingCodeOrQr);

client.on("ready", () => {
  console.log("✅ Bot conectado! Aguardando mensagens de clientes...");
});

client.on("disconnected", (reason) => {
  console.log(`⚠️  Bot desconectado: ${reason}. Reiniciando...`);
  client.initialize();
});

client.on("message", async (message) => {
  try {
    await handleCustomerMessage(message);
  } catch (error) {
    console.error("Erro ao processar mensagem:", error);
  }
});

client.on("message_create", async (message) => {
  try {
    await handleSelfTestMessage(message);
  } catch (error) {
    console.error("Erro no modo de teste:", error);
  }
});

client.initialize();
