export const STORE_LOCATION = {
  lat: 10.216893,
  lng: -67.947321,
  name: 'Tortas Dalia',
};

const EARTH_RADIUS_KM = 6371;

const toRad = (deg) => (deg * Math.PI) / 180;

export const calculateDistanceKm = (lat1, lng1, lat2, lng2) => {
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Number((EARTH_RADIUS_KM * c).toFixed(2));
};

// Tarifa base de delivery + costo por km adicional
export const calculateDeliveryFeeUSD = (distanceKm) => {
  if (!Number.isFinite(distanceKm) || distanceKm <= 0) return 0;
  const baseFee = 1.5;
  const perKm = 0.5;
  const fee = baseFee + Math.max(0, distanceKm - 1) * perKm;
  return Number(fee.toFixed(2));
};

export const buildDeliveryInfo = (lat, lng) => {
  const distanceKm = calculateDistanceKm(
    STORE_LOCATION.lat,
    STORE_LOCATION.lng,
    lat,
    lng
  );
  const feeUSD = calculateDeliveryFeeUSD(distanceKm);
  return {
    lat,
    lng,
    distanceKm,
    feeUSD,
  };
};

export const getGoogleMapsLink = (lat, lng) =>
  `https://www.google.com/maps/dir/?api=1&origin=${STORE_LOCATION.lat},${STORE_LOCATION.lng}&destination=${lat},${lng}&travelmode=driving`;