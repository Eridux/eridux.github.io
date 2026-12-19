export const PAGO_MOVIL_INFO = {
  bank: '0102 - Banco de Venezuela',
  phone: '0412-8837733',
  idNumber: 'V-00000000',
  holder: 'Yanina Quintero',
};

export const BINANCE_PAY_INFO = {
  payId: 'TU_BINANCE_PAY_ID',
  email: 'yaninacquintero@gmail.com',
  discountPercent: 5,
};

export const calculateBinanceTotal = (amountUSD) => {
  const discount = Number(
    ((amountUSD * BINANCE_PAY_INFO.discountPercent) / 100).toFixed(2)
  );
  const finalUSD = Number((amountUSD - discount).toFixed(2));
  return { discount, finalUSD };
};