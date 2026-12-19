import { useState, useMemo } from 'react';
import { X, ShoppingBag, CalendarClock, Minus, Plus } from 'lucide-react';
import CakeDetailMotionVideo from './CakeDetailMotionVideo';
import {
  CAKE_SIZES,
  PORTION_CONFIG,
  getSizePrice,
  getPortionPrice,
} from '../util/cakeSizes';

export default function ProductDetailModal({
  product,
  isOpen,
  onClose,
  onAddToCart,
  customSizes = CAKE_SIZES,
}) {
  const [purchaseMode, setPurchaseMode] = useState('whole'); // 'whole' | 'portion'
  const [selectedSizeId, setSelectedSizeId] = useState(customSizes[0]?.id || 'small');
  const [portionsCount, setPortionsCount] = useState(1);

  const basePrice = Number(product?.price || 0);

  const selectedSize = useMemo(
    () => customSizes.find((s) => s.id === selectedSizeId) || customSizes[0],
    [customSizes, selectedSizeId]
  );

  const finalPrice = useMemo(() => {
    if (purchaseMode === 'portion') {
      return getPortionPrice(basePrice, portionsCount);
    }
    return getSizePrice(basePrice, selectedSizeId, customSizes);
  }, [purchaseMode, basePrice, portionsCount, selectedSizeId, customSizes]);

  if (!isOpen || !product) return null;

  const handleConfirm = () => {
    onAddToCart({
      ...product,
      cartItemId:
        purchaseMode === 'portion'
          ? `${product.id}-portion-${portionsCount}`
          : `${product.id}-${selectedSize.id}`,
      purchaseMode,
      isReservationOnly: purchaseMode === 'portion',
      selectedSize:
        purchaseMode === 'whole'
          ? {
              id: selectedSize.id,
              label: selectedSize.label,
              diameterCm: selectedSize.diameterCm,
            }
          : null,
      portionsCount: purchaseMode === 'portion' ? portionsCount : null,
      unitPrice: finalPrice,
      quantity: 1,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm">
      <div className="relative flex max-h-[92vh] w-full max-w-lg flex-col overflow-hidden rounded-3xl bg-white shadow-2xl">
        {/* Botón cerrar */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Cerrar detalle"
          className="absolute right-3 top-3 z-10 rounded-full bg-black/50 p-2 text-white transition hover:bg-black/70"
        >
          <X className="h-5 w-5" />
        </button>

        {/* Video silencioso en bucle de 8s */}
        <CakeDetailMotionVideo
          videoSrc={product.videoUrl}
          imageSrc={product.image}
          alt={product.name}
          className="h-60 w-full shrink-0 rounded-none"
        />

        {/* Contenido */}
        <div className="flex flex-1 flex-col gap-4 overflow-y-auto p-5">
          <div>
            <h2 className="text-xl font-bold text-neutral-900">{product.name}</h2>
            {product.description && (
              <p className="mt-1 text-sm text-neutral-600">{product.description}</p>
            )}
          </div>

          {/* Selector de modalidad: Torta completa vs Por porción */}
          <div className="grid grid-cols-2 gap-2 rounded-2xl bg-neutral-100 p-1">
            <button
              type="button"
              onClick={() => setPurchaseMode('whole')}
              className={`rounded-xl px-3 py-2 text-sm font-semibold transition ${
                purchaseMode === 'whole'
                  ? 'bg-white text-neutral-900 shadow-sm'
                  : 'text-neutral-600 hover:text-neutral-900'
              }`}
            >
              Torta completa
            </button>
            <button
              type="button"
              onClick={() => setPurchaseMode('portion')}
              className={`rounded-xl px-3 py-2 text-sm font-semibold transition ${
                purchaseMode === 'portion'
                  ? 'bg-white text-rose-600 shadow-sm'
                  : 'text-neutral-600 hover:text-neutral-900'
              }`}
            >
              Por porción (Reserva)
            </button>
          </div>

          {purchaseMode === 'whole' ? (
            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
                Selecciona el tamaño
              </p>
              <div className="grid grid-cols-3 gap-2">
                {customSizes.map((size) => {
                  const active = size.id === selectedSizeId;
                  const price = getSizePrice(basePrice, size.id, customSizes);
                  return (
                    <button
                      key={size.id}
                      type="button"
                      onClick={() => setSelectedSizeId(size.id)}
                      className={`rounded-2xl border p-2.5 text-left transition ${
                        active
                          ? 'border-rose-500 bg-rose-50 text-rose-700'
                          : 'border-neutral-200 bg-white text-neutral-700 hover:border-neutral-300'
                      }`}
                    >
                      <div className="text-sm font-bold">{size.label}</div>
                      <div className="text-[11px] opacity-80">{size.diameterCm} cm</div>
                      <div className="mt-1 text-xs font-semibold">${price.toFixed(2)}</div>
                    </button>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="space-y-3 rounded-2xl border border-amber-200 bg-amber-50 p-3.5">
              <div className="flex items-start gap-2 text-amber-800">
                <CalendarClock className="mt-0.5 h-4 w-4 shrink-0" />
                <p className="text-xs leading-relaxed">
                  La compra por porción es <strong>exclusiva para reserva</strong>. Se
                  confirma y prepara al completar el cupo de la torta entera (
                  {PORTION_CONFIG.totalPortionsPerCake} porciones).
                </p>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-neutral-800">
                  Cantidad de porciones
                </span>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() =>
                      setPortionsCount((c) => Math.max(PORTION_CONFIG.minPortions, c - 1))
                    }
                    className="rounded-full border border-neutral-300 bg-white p-1.5 text-neutral-700 hover:bg-neutral-100"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <span className="w-6 text-center text-base font-bold text-neutral-900">
                    {portionsCount}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setPortionsCount((c) => Math.min(PORTION_CONFIG.maxPortions, c + 1))
                    }
                    className="rounded-full border border-neutral-300 bg-white p-1.5 text-neutral-700 hover:bg-neutral-100"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Pie con precio y botón */}
          <div className="mt-auto flex items-center justify-between border-t border-neutral-100 pt-4">
            <div>
              <span className="block text-xs text-neutral-500">Total estimado</span>
              <span className="text-2xl font-extrabold text-neutral-900">
                ${finalPrice.toFixed(2)}
              </span>
            </div>
            <button
              type="button"
              onClick={handleConfirm}
              className="flex items-center gap-2 rounded-2xl bg-rose-600 px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-rose-700 active:scale-95"
            >
              <ShoppingBag className="h-4 w-4" />
              {purchaseMode === 'portion' ? 'Reservar porción' : 'Agregar al carrito'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}