// Dados da doceria e configurações do bot.

const BOT = {
  // Número do WhatsApp da doceria, com DDI (usado para gerar o código de pareamento).
  // Conta registrada no formato antigo, sem o nono dígito.
  number: "558586792114",
  // Id interno novo do WhatsApp (@lid) observado na conta da doceria,
  // usado para reconhecer o chat "mensagem para você mesmo" no modo de teste.
  selfLid: "135386210775249@lid",
};

const STORE = {
  name: "Doce Encanto",
  hours: "Terça a sábado, das 10h às 19h. Domingos, das 10h às 14h.",
  address: "Rua dos Doces, 123 - Centro, Fortaleza/CE",
  // Tempo (em minutos) que o bot fica em silêncio após encerrar o pedido
  // ou o cliente pedir um atendente (para o atendimento humano acontecer)
  humanPauseMinutes: 30,
  // Tempo (em minutos) de inatividade até a conversa reiniciar do menu
  sessionTimeoutMinutes: 15,
};

// Cardápio por categorias. Preços em reais (número), para o bot calcular o total.
const CATALOG = [
  {
    name: "Doces",
    emoji: "🍬",
    items: [
      { name: "Brigadeiros Gourmet", price: 36, unit: "caixa c/ 12" },
      { name: "Macarons Franceses", price: 48, unit: "caixa c/ 6" },
      { name: "Bombons Artesanais", price: 62, unit: "caixa c/ 9" },
    ],
  },
  {
    name: "Brownies",
    emoji: "🍫",
    items: [
      { name: "Brownie Tradicional", price: 12, unit: "unidade" },
      { name: "Brownie com Nozes", price: 14, unit: "unidade" },
      { name: "Brownie Recheado (Ninho ou Nutella)", price: 16, unit: "unidade" },
    ],
  },
  {
    name: "Salgados Especiais",
    emoji: "🥟",
    items: [
      { name: "Coxinha Gourmet de Frango", price: 90, unit: "cento (mini)" },
      { name: "Empadinha de Camarão", price: 110, unit: "cento (mini)" },
      { name: "Mini Quiche de Alho-Poró", price: 100, unit: "cento (mini)" },
    ],
  },
  {
    name: "Tortas & Bolos",
    emoji: "🎂",
    items: [
      { name: "Torta Fina de Frutas", price: 145, unit: "serve 12 fatias" },
      { name: "Bolo de Pote", price: 15, unit: "unidade" },
      { name: "Bolo Personalizado (a partir de)", price: 120, unit: "sob consulta" },
    ],
  },
];

module.exports = { BOT, STORE, CATALOG };
