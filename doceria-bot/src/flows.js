// Máquina de estados da conversa: decide a resposta do bot com base na
// etapa do atendimento em que o contato está (sessão) e no texto recebido.

const { CATALOG } = require("./config");
const msgs = require("./messages");
const {
  getSession,
  resetOrder,
  pauseForHuman,
  isPausedForHuman,
  resumeBot,
} = require("./sessions");

const STATES = {
  MENU: "MENU",
  CHOOSING_ITEM: "CHOOSING_ITEM",
  CHOOSING_QUANTITY: "CHOOSING_QUANTITY",
  ADD_MORE: "ADD_MORE",
  WITH_HUMAN: "WITH_HUMAN",
};

// Opções do menu que vêm depois das categorias do cardápio
const HOURS_OPTION = CATALOG.length + 1;
const HUMAN_OPTION = CATALOG.length + 2;

const MAX_QUANTITY = 500;

// Palavras-chave que voltam ao cardápio em qualquer etapa da conversa
const MENU_KEYWORDS = ["menu", "voltar"];
const GREETINGS = ["oi", "olá", "ola", "bom dia", "boa tarde", "boa noite"];

const normalize = (rawText) => (rawText || "").trim().toLowerCase();

function showMenu(session) {
  session.state = STATES.MENU;
  return msgs.menu();
}

function restartConversation(session) {
  resetOrder(session);
  resumeBot(session);
  return showMenu(session);
}

function startHumanHandoff(session) {
  session.state = STATES.WITH_HUMAN;
  pauseForHuman(session);
}

function logNewOrder(contactId, cart) {
  const summary = cart
    .map(({ item, quantity }) => `${quantity}x ${item.name}`)
    .join(", ");
  console.log(`🧾 NOVO PEDIDO de ${contactId}: ${summary}`);
}

function handleMenu(session, text) {
  const option = Number(text);

  if (option >= 1 && option <= CATALOG.length) {
    session.category = CATALOG[option - 1];
    session.state = STATES.CHOOSING_ITEM;
    return msgs.categoryItems(session.category);
  }
  if (option === HOURS_OPTION) {
    return msgs.hoursAndAddress();
  }
  if (option === HUMAN_OPTION) {
    startHumanHandoff(session);
    return msgs.humanHandoff();
  }
  return msgs.invalidOption();
}

function handleChoosingItem(session, text) {
  if (text === "0") return showMenu(session);

  const item = session.category && session.category.items[Number(text) - 1];
  if (!item) return msgs.invalidOption();

  session.item = item;
  session.state = STATES.CHOOSING_QUANTITY;
  return msgs.askQuantity(item);
}

function handleChoosingQuantity(session, text) {
  const quantity = Number(text);
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > MAX_QUANTITY) {
    return msgs.invalidOption();
  }

  const added = { item: session.item, quantity };
  session.cart.push(added);
  session.item = null;
  session.state = STATES.ADD_MORE;
  return msgs.addedToCart(added.item, added.quantity, session.cart);
}

function handleAddMore(session, text, contactId) {
  if (text === "1") return showMenu(session);

  if (text === "2") {
    logNewOrder(contactId, session.cart);

    // Encerra e silencia o bot para o atendente humano assumir a conversa
    startHumanHandoff(session);
    const reply = msgs.orderClosing(session.cart);
    resetOrder(session);
    return reply;
  }

  return msgs.invalidOption();
}

const stateHandlers = {
  [STATES.MENU]: handleMenu,
  [STATES.CHOOSING_ITEM]: handleChoosingItem,
  [STATES.CHOOSING_QUANTITY]: handleChoosingQuantity,
  [STATES.ADD_MORE]: handleAddMore,
};

function handleMessage(contactId, rawText) {
  const session = getSession(contactId);
  const text = normalize(rawText);

  const wantsMenu = MENU_KEYWORDS.includes(text);
  const isGreeting = GREETINGS.includes(text);

  // Atendimento humano em andamento: o bot fica em silêncio até a pausa acabar,
  // a não ser que o cliente digite "menu"/"voltar" para reativá-lo
  if (session.state === STATES.WITH_HUMAN && isPausedForHuman(session) && !wantsMenu) {
    return null;
  }

  if (wantsMenu || isGreeting) {
    return restartConversation(session);
  }

  // Primeira mensagem da conversa (ex.: a mensagem do botão "Encomendar" do site)
  if (!session.state) {
    return showMenu(session);
  }

  const handler = stateHandlers[session.state];
  if (!handler) return showMenu(session);

  return handler(session, text, contactId);
}

module.exports = { handleMessage };
