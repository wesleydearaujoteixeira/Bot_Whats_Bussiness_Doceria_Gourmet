// Sessões em memória: cada contato tem uma sessão que guarda em qual etapa
// do atendimento ele está e o carrinho de pedido.

const { STORE } = require("./config");

const sessions = new Map();

const minutesToMs = (minutes) => minutes * 60 * 1000;

function createSession() {
  return {
    state: null,
    cart: [],
    category: null,
    item: null,
    lastActive: Date.now(),
    mutedUntil: 0,
  };
}

function hasExpired(session, now) {
  return now - session.lastActive > minutesToMs(STORE.sessionTimeoutMinutes);
}

function getSession(contactId) {
  const now = Date.now();
  let session = sessions.get(contactId);

  if (!session || hasExpired(session, now)) {
    session = createSession();
    sessions.set(contactId, session);
  }

  session.lastActive = now;
  return session;
}

function resetOrder(session) {
  session.cart = [];
  session.category = null;
  session.item = null;
}

// Silencia o bot pelo tempo de pausa configurado, para o atendente humano
// assumir a conversa sem o bot responder no meio.
function pauseForHuman(session) {
  session.mutedUntil = Date.now() + minutesToMs(STORE.humanPauseMinutes);
}

function isPausedForHuman(session) {
  return Date.now() < session.mutedUntil;
}

function resumeBot(session) {
  session.mutedUntil = 0;
}

module.exports = {
  getSession,
  resetOrder,
  pauseForHuman,
  isPausedForHuman,
  resumeBot,
};
