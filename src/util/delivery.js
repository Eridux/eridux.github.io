// Punto de partida para calcular la distancia (no se muestra como pin en el mapa)
export const STORE_LOCATION = {
  lat: 10.216893,
  lng: -67.947321,
};

export const DELIVERY_BASE_FEE = 1.5; // Tarifa mínima en USD
export const DELIVERY_PER_KM = 0.5;   // Adicional por km extra después de 2 km

export const calculateDistanceKm = (lat1, lng1, lat2, lng2) => {
  const toRad = (value) => (value * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Number((R * c).toFixed(2));
};

export const calculateDeliveryFee = (distanceKm) => {
  if (!distanceKm || distanceKm <= 0) return 0;
  const extraKm = Math.max(0, distanceKm - 2);
  return Number((DELIVERY_BASE_FEE + extraKm * DELIVERY_PER_KM).toFixed(2));
};

export const getGoogleMapsLink = (lat, lng) => {
  return `https://www.google.com/maps?q=${lat},${lng}`;
};