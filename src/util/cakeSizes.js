// Medidas inventadas de ejemplo para verificar el diseño.
// Puedes editar `diameter` en cada tamaño desde aquí o en tu panel/datos.
export const CAKE_SIZES = [
  {
    id: 'small',
    label: 'Pequeña',
    diameter: '16 cm', // Espacio para colocar tu diámetro real
    multiplier: 0.75,
    portionsPerCake: 8,
  },
  {
    id: 'medium',
    label: 'Media',
    diameter: '22 cm', // Espacio para colocar tu diámetro real
    multiplier: 1,
    portionsPerCake: 12,
  },
  {
    id: 'large',
    label: 'Grande',
    diameter: '28 cm', // Espacio para colocar tu diámetro real
    multiplier: 1.35,
    portionsPerCake: 18,
  },
];

export const getSizeConfig = (cake, sizeId) => {
  const customDiameters = cake?.diameters || {};
  const base = CAKE_SIZES.find((s) => s.id === sizeId) || CAKE_SIZES[1];
  return {
    ...base,
    diameter: customDiameters[base.id] ?? base.diameter,
  };
};

export const getCakeSizePrice = (cake, sizeId) => {
  const cfg = getSizeConfig(cake, sizeId);
  const customPrice = cake?.sizePrices?.[sizeId];
  if (typeof customPrice === 'number') return customPrice;
  return Number((Number(cake.price || 0) * cfg.multiplier).toFixed(2));
};

export const getPortionPrice = (cake, sizeId = 'medium') => {
  if (typeof cake?.portionPrice === 'number') return cake.portionPrice;
  const cfg = getSizeConfig(cake, sizeId);
  const cakePrice = getCakeSizePrice(cake, sizeId);
  return Number(((cakePrice / cfg.portionsPerCake) * 1.15).toFixed(2));
};