// Textos das mensagens enviadas pelo bot.

const { STORE, CATALOG } = require("./config");

const formatPrice = (value) => `R$ ${value.toFixed(2).replace(".", ",")}`;

const cartTotal = (cart) =>
  cart.reduce((sum, { item, quantity }) => sum + item.price * quantity, 0);

const menu = () =>
  `Olá! Seja bem-vindo(a) à *${STORE.name}* 🍫\n\n` +
  `Sou o assistente virtual da doceria. Escolha uma opção do nosso cardápio:\n\n` +
  CATALOG.map((category, i) => `*${i + 1}* — ${category.emoji} ${category.name}`).join("\n") +
  `\n*${CATALOG.length + 1}* — 🕐 Horários e endereço` +
  `\n*${CATALOG.length + 2}* — 💬 Falar com um atendente\n\n` +
  `_Digite o número da opção desejada._`;

const categoryItems = (category) =>
  `${category.emoji} *${category.name}* — nossas delícias:\n\n` +
  category.items
    .map(
      (item, i) =>
        `*${i + 1}* — ${item.name}\n      ${formatPrice(item.price)} (${item.unit})`
    )
    .join("\n\n") +
  `\n\n_Digite o número do item desejado, ou *0* para voltar ao cardápio._`;

const askQuantity = (item) =>
  `*${item.name}* 🤎\n` +
  `Cada 1 = *${item.unit}* por *${formatPrice(item.price)}*\n\n` +
  `Digite a quantidade que você deseja _(apenas o número)_:`;

const addedToCart = (item, quantity, cart) =>
  `Adicionado ao seu pedido ✅\n` +
  `*${quantity}x ${item.name}* (${item.unit} cada) — ${formatPrice(item.price * quantity)}\n` +
  `💰 Total até agora: *${formatPrice(cartTotal(cart))}*\n\n` +
  `Deseja pedir mais alguma coisa?\n\n` +
  `*1* — 🛒 Sim, ver o cardápio novamente\n` +
  `*2* — ✅ Não, finalizar o pedido`;

const cartSummary = (cart) => {
  const lines = cart.map(
    ({ item, quantity }) =>
      `• ${quantity}x ${item.name} — ${formatPrice(item.price * quantity)}`
  );
  return `${lines.join("\n")}\n\n💰 *Total: ${formatPrice(cartTotal(cart))}*`;
};

const orderClosing = (cart) =>
  `Pedido registrado com sucesso! 🎉\n\n` +
  `🧾 *Resumo do seu pedido:*\n${cartSummary(cart)}\n\n` +
  `⏳ *Aguarde... alguém irá te atender em breve* para confirmar o pagamento, ` +
  `a data e a forma de entrega. 💛\n\n` +
  `_Obrigado pela preferência! Digite *menu* se quiser fazer um novo pedido._`;

const hoursAndAddress = () =>
  `🕐 *Horário de funcionamento*\n${STORE.hours}\n\n` +
  `📍 *Endereço*\n${STORE.address}\n\n` +
  `_Digite *menu* para voltar ao cardápio._`;

const humanHandoff = () =>
  `Sem problemas! 💬\n\n` +
  `⏳ *Aguarde... alguém irá te atender em breve.*\n\n` +
  `_Enquanto isso o assistente virtual ficará em silêncio. ` +
  `Digite *menu* quando quiser falar comigo de novo._`;

const invalidOption = () =>
  `Não entendi. 😅 Por favor, digite apenas o número de uma das opções, ` +
  `ou *menu* para recomeçar.`;

module.exports = {
  menu,
  categoryItems,
  askQuantity,
  addedToCart,
  orderClosing,
  hoursAndAddress,
  humanHandoff,
  invalidOption,
};
