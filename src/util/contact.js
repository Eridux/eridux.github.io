import { getGoogleMapsLink } from './delivery';

export const BUSINESS_PHONES = [
  { id: 'yanina', label: 'Yanina', number: '584128837733' },
  { id: 'daniel', label: 'Daniel', number: '584125796291' },
];

export const BUSINESS_EMAILS = [
  { id: 'yanina', label: 'Yanina', address: 'yaninacquintero@gmail.com' },
  { id: 'daniel', label: 'Daniel', address: 'mr.daniel.8.1.17@gmail.com' },
];

export const formatOrderMessage = (
  cart,
  totalUSD,
  dollarRate,
  delivery = null,
  paymentDetails = null
) => {
  const deliveryFee = delivery ? delivery.feeUSD : 0;
  const baseTotalUSD = totalUSD + deliveryFee;
  const discountUSD = paymentDetails?.discountUSD || 0;
  const grandTotalUSD = Math.max(0, baseTotalUSD - discountUSD);
  const grandTotalBs = (grandTotalUSD * dollarRate).toFixed(2);

  let text = `¡Hola! Me gustaría confirmar mi pedido en Tortas Dalia:\n\n`;

  if (paymentDetails?.orderCode) {
    text += `*Código de Pedido:* #${paymentDetails.orderCode}\n`;
  }
  if (paymentDetails?.customerName) {
    text += `*Cliente:* ${paymentDetails.customerName}\n\n`;
  }

  cart.forEach((item) => {
    const modeTag =
      item.orderMode === 'portion'
        ? `Porción (Reserva · ${item.sizeLabel || 'Media'} ${item.diameter || ''})`
        : `Torta ${item.sizeLabel || 'Media'} (${item.diameter || ''})`;
    text += `• ${item.quantity}x ${item.name} — ${modeTag} ($${Number(item.price).toFixed(2)} c/u)\n`;
  });

  text += `\n*Subtotal:* $${totalUSD.toFixed(2)}`;
  if (delivery) {
    text += `\n*Delivery (${delivery.distanceKm} km):* $${deliveryFee.toFixed(2)}`;
    text += `\n*Ubicación en Google Maps:* ${getGoogleMapsLink(delivery.lat, delivery.lng)}`;
  }

  if (paymentDetails) {
    const methodNames = {
      pago_movil: 'Pago Móvil (Bs)',
      binance: 'Binance Pay (USDT)',
      reserva: 'Reserva / Abono / Fiado',
    };
    text += `\n*Método de pago:* ${methodNames[paymentDetails.method] || paymentDetails.method}`;
    if (paymentDetails.hasPortionReservation) {
      text += `\n*Nota:* Incluye porción(es) en modalidad RESERVA (se arma la torta al completar cupo).`;
    }
    if (discountUSD > 0) {
      text += `\n*Descuento Binance:* -$${discountUSD.toFixed(2)}`;
    }
    if (paymentDetails.reference) {
      text += `\n*Referencia de pago:* ${paymentDetails.reference}`;
    }
    if (paymentDetails.dueDate) {
      text += `\n*Fecha de pago acordada:* ${paymentDetails.dueDate}`;
    }
  }

  text += `\n\n*Total final USD:* $${grandTotalUSD.toFixed(2)}`;
  text += `\n*Total Bs (Tasa ${dollarRate.toFixed(2)}):* Bs. ${grandTotalBs}`;
  text += `\n\nQuedo atento a su confirmación.`;

  return text;
};

export const getWhatsAppLink = (
  cart,
  totalUSD,
  dollarRate,
  phoneNumber,
  delivery = null,
  paymentDetails = null
) => {
  const message = encodeURIComponent(
    formatOrderMessage(cart, totalUSD, dollarRate, delivery, paymentDetails)
  );
  return `https://wa.me/${phoneNumber}?text=${message}`;
};

export const getMailtoLink = (
  cart,
  totalUSD,
  dollarRate,
  emailAddress,
  delivery = null,
  paymentDetails = null
) => {
  const subject = encodeURIComponent(
    paymentDetails?.orderCode
      ? `Pedido #${paymentDetails.orderCode} - Tortas Dalia`
      : 'Nuevo Pedido - Tortas Dalia'
  );
  const body = encodeURIComponent(
    formatOrderMessage(cart, totalUSD, dollarRate, delivery, paymentDetails)
  );
  return `mailto:${emailAddress}?subject=${subject}&body=${body}`;
};