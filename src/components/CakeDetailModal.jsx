import { useEffect, useState } from 'react';
import { X, ShoppingBag, BookmarkCheck, Ruler } from 'lucide-react';
import { CakeDetailMotionVideo } from './CakeDetailMotionVideo';
import {
  CAKE_SIZES,
  getCakeSizePrice,
  getPortionPrice,
  getSizeConfig,
} from '../util/cakeSizes';

export const CakeDetailModal = ({ cake, dollarRate, onClose, onAddToCart }) => {
  const [selectedSize, setSelectedSize] = useState('medium');
  const [customDiameters, setCustomDiameters] = useState({
    small: '16 cm',
    medium: '22 cm',
    large: '28 cm',
  });
  const [orderMode, setOrderMode] = useState('whole'); // 'whole' | 'portion'

  useEffect(() => {
    if (!cake) return;
    setSelectedSize('medium');
    setOrderMode('whole');
    setCustomDiameters({
      small: cake.diameters?.small || '16 cm',
      medium: cake.diameters?.medium || '22 cm',
      large: cake.diameters?.large || '28 cm',
    });
  }, [cake]);

  if (!cake) return null;

  const cakeWithSizes = { ...cake, diameters: customDiameters };
  const activeSizeCfg = getSizeConfig(cakeWithSizes, selectedSize);
  const wholePrice = getCakeSizePrice(cakeWithSizes, selectedSize);
  const portionPrice = getPortionPrice(cakeWithSizes, selectedSize);

  const unitPrice = orderMode === 'portion' ? portionPrice : wholePrice;
  const priceBs = (unitPrice * (dollarRate || 0)).toFixed(2);

  const handleConfirm = () => {
    onAddToCart({
      ...cake,
      cartItemId: `${cake.id}-${selectedSize}-${orderMode}`,
      price: unitPrice,
      orderMode,
      sizeId: selectedSize,
      sizeLabel: activeSizeCfg.label,
      diameter: activeSizeCfg.diameter,
      isReservationOnly: orderMode === 'portion',
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="relative flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Cerrar detalles"
          className="absolute right-3 top-3 z-20 rounded-full bg-black/60 p-2 text-white hover:bg-black/80"
        >
          <X className="h-5 w-5" />
        </button>

        <CakeDetailMotionVideo
          imageSrc={cake.image}
          videoUrl={cake.videoUrl}
          alt={cake.name}
          className="h-60 w-full shrink-0"
        />

        <div className="flex-1 space-y-5 overflow-y-auto p-5">
          <div>
            <h2 className="text-xl font-bold text-neutral-900">{cake.name}</h2>
            {cake.description && (
              <p className="mt-1 text-sm text-neutral-600">{cake.description}</p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-2 rounded-2xl bg-neutral-100 p-1">
            <button
              type="button"
              onClick={() => setOrderMode('whole')}
              className={`flex items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-semibold transition ${
                orderMode === 'whole'
                  ? 'bg-white text-neutral-900 shadow-xs'
                  : 'text-neutral-600 hover:text-neutral-900'
              }`}
            >
              <ShoppingBag className="h-4 w-4" />
              Torta completa
            </button>
            <button
              type="button"
              onClick={() => setOrderMode('portion')}
              className={`flex items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-semibold transition ${
                orderMode === 'portion'
                  ? 'bg-white text-rose-700 shadow-xs'
                  : 'text-neutral-600 hover:text-neutral-900'
              }`}
            >
              <BookmarkCheck className="h-4 w-4" />
              Porción (Reserva)
            </button>
          </div>

          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
              Tamaño
            </p>
            <div className="grid grid-cols-3 gap-2">
              {CAKE_SIZES.map((s) => {
                const active = selectedSize === s.id;
                const diam = customDiameters[s.id] ?? s.diameter;
                const p = getCakeSizePrice({ ...cake, diameters: customDiameters }, s.id);
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setSelectedSize(s.id)}
                    className={`rounded-2xl border p-3 text-left transition ${
                      active
                        ? 'border-rose-500 bg-rose-50 text-rose-900'
                        : 'border-neutral-200 bg-white text-neutral-700 hover:border-neutral-300'
                    }`}
                  >
                    <div className="text-sm font-bold">{s.label}</div>
                    <div className="text-xs text-neutral-500">{diam}</div>
                    <div className="mt-1 text-xs font-semibold">${p.toFixed(2)}</div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-2 rounded-2xl border border-neutral-200 bg-neutral-50 p-3.5">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-neutral-700">
              <Ruler className="h-4 w-4 text-rose-600" />
              Diámetro editable por tamaño
            </div>
            <div className="grid grid-cols-3 gap-2">
              {CAKE_SIZES.map((s) => (
                <label key={s.id} className="text-[11px] font-medium text-neutral-600">
                  {s.label}
                  <input
                    type="text"
                    value={customDiameters[s.id] ?? ''}
                    onChange={(e) =>
                      setCustomDiameters((prev) => ({
                        ...prev,
                        [s.id]: e.target.value,
                      }))
                    }
                    className="mt-1 w-full rounded-xl border border-neutral-300 bg-white px-2.5 py-1.5 text-xs text-neutral-900 outline-none focus:border-rose-500"
                  />
                </label>
              ))}
            </div>
          </div>

          {orderMode === 'portion' && (
            <div className="rounded-2xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
              Las porciones se registran <strong>únicamente como reserva</strong> (sin cobro
              directo de torta completa) hasta completar el cupo para hornear.
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-neutral-100 pt-4">
            <div>
              <div className="text-xs text-neutral-500">
                {orderMode === 'portion' ? 'Reserva porción' : `Torta ${activeSizeCfg.label}`}
              </div>
              <div className="text-2xl font-extrabold text-neutral-900">
                ${unitPrice.toFixed(2)}{' '}
                <span className="text-sm font-semibold text-neutral-500">
                  (Bs. {priceBs})
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleConfirm}
              className="flex items-center gap-2 rounded-2xl bg-rose-600 px-5 py-3 text-sm font-bold text-white hover:bg-rose-700"
            >
              <ShoppingBag className="h-4 w-4" />
              {orderMode === 'portion' ? 'Reservar porción' : 'Agregar al carrito'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};