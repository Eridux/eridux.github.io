// Configura tus datos aquí:
export const BUSINESS_PHONE = "+584125796291"; // Código de país (58) + número sin el 0
export const BUSINESS_EMAIL = "mr.daniel.8.1.17@gmail.com";

export const formatOrderMessage = (cart, totalUSD, dollarRate) => {
  const totalBs = (totalUSD * dollarRate).toFixed(2);
  let text = `¡Hola! Me gustaría hacer el siguiente pedido en Tortas Dalia:\n\n`;

  cart.forEach((item) => {
    text += `• ${item.quantity}x ${item.name} ($${item.price.toFixed(2)} c/u)\n`;
  });

  text += `\n*Total USD:* $${totalUSD.toFixed(2)}`;
  text += `\n*Total Bs (Tasa ${dollarRate.toFixed(2)}):* Bs. ${totalBs}`;
  text += `\n\n¿Tienen disponibilidad para entrega?`;

  return text;
};

export const getWhatsAppLink = (cart, totalUSD, dollarRate) => {
  const message = encodeURIComponent(formatOrderMessage(cart, totalUSD, dollarRate));
  return `https://wa.me/${BUSINESS_PHONE}?text=${message}`;
};

export const getMailtoLink = (cart, totalUSD, dollarRate) => {
  const subject = encodeURIComponent("Nuevo Pedido - Tortas Dalia");
  const body = encodeURIComponent(formatOrderMessage(cart, totalUSD, dollarRate));
  return `mailto:${BUSINESS_EMAIL}?subject=${subject}&body=${body}`;
};
