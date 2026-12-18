import { getGoogleMapsLink } from './delivery';

// Primera opción = Yanina | Segunda opción = Daniel
export const BUSINESS_PHONES = [
  { id: 'yanina', label: 'Yanina', number: '584128837733' },
  { id: 'daniel', label: 'Daniel', number: '584125796291' },
];

export const BUSINESS_EMAILS = [
  { id: 'yanina', label: 'Yanina', address: 'yaninacquintero@gmail.com' },
  { id: 'daniel', label: 'Daniel', address: 'mr.daniel.8.1.17@gmail.com' },
];

export const formatOrderMessage = (cart, totalUSD, dollarRate, delivery = null) => {
  const deliveryFee = delivery ? delivery.feeUSD : 0;
  const grandTotalUSD = totalUSD + deliveryFee;
  const grandTotalBs = (grandTotalUSD * dollarRate).toFixed(2);

  let text = `¡Hola! Me gustaría hacer el siguiente pedido en Tortas Dalia:\n\n`;

  cart.forEach((item) => {
    text += `• ${item.quantity}x ${item.name} ($${item.price.toFixed(2)} c/u)\n`;
  });

  if (delivery) {
    text += `\n*Subtotal:* $${totalUSD.toFixed(2)}`;
    text += `\n*Delivery (${delivery.distanceKm} km):* $${deliveryFee.toFixed(2)}`;
    text += `\n*Ubicación en Google Maps:* ${getGoogleMapsLink(delivery.lat, delivery.lng)}`;
  }

  text += `\n\n*Total USD:* $${grandTotalUSD.toFixed(2)}`;
  text += `\n*Total Bs (Tasa ${dollarRate.toFixed(2)}):* Bs. ${grandTotalBs}`;
  text += `\n\n¿Tienen disponibilidad para entrega?`;

  return text;
};

export const getWhatsAppLink = (cart, totalUSD, dollarRate, phoneNumber, delivery = null) => {
  const message = encodeURIComponent(
    formatOrderMessage(cart, totalUSD, dollarRate, delivery)
  );
  return `https://wa.me/${phoneNumber}?text=${message}`;
};

export const getMailtoLink = (cart, totalUSD, dollarRate, emailAddress, delivery = null) => {
  const subject = encodeURIComponent('Nuevo Pedido - Tortas Dalia');
  const body = encodeURIComponent(
    formatOrderMessage(cart, totalUSD, dollarRate, delivery)
  );
  return `mailto:${emailAddress}?subject=${subject}&body=${body}`;
};