// Lista de números de WhatsApp (código de país 58 + número sin el + ni el 0)
export const BUSINESS_PHONES = [
  { id: 'wa1', label: 'WhatsApp 1', number: '584125796291' },
  { id: 'wa2', label: 'WhatsApp 2', number: '584128837733' },
];

// Lista de correos
export const BUSINESS_EMAILS = [
  { id: 'mail1', label: 'Correo 1', address: 'mr.daniel.8.1.17@gmail.com' },
  { id: 'mail2', label: 'Correo 2', address: 'yaninacquintero@gmail.com' },
];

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

export const getWhatsAppLink = (cart, totalUSD, dollarRate, phoneNumber) => {
  const message = encodeURIComponent(formatOrderMessage(cart, totalUSD, dollarRate));
  return `https://wa.me/${phoneNumber}?text=${message}`;
};

export const getMailtoLink = (cart, totalUSD, dollarRate, emailAddress) => {
  const subject = encodeURIComponent('Nuevo Pedido - Tortas Dalia');
  const body = encodeURIComponent(formatOrderMessage(cart, totalUSD, dollarRate));
  return `mailto:${emailAddress}?subject=${subject}&body=${body}`;
};