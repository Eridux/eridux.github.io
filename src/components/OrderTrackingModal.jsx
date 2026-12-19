import { useState } from 'react';
import { X, Search, Truck } from 'lucide-react';
import {
  useOrders,
  PAYMENT_STATUS_LABELS,
  DELIVERY_STATUS_LABELS,
} from '../context/OrdersContext';

export const OrderTrackingModal = () => {
  const { orders, isTrackingOpen, setIsTrackingOpen } = useOrders();
  const [codeInput, setCodeInput] = useState('');

  if (!isTrackingOpen) return null;

  const found = codeInput.trim()
    ? orders.find((o) => String(o.code) === codeInput.trim().replace('#', ''))
    : null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-xs">
      <div className="w-full max-w-md rounded-3xl bg-white p-5 shadow-2xl">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-bold text-neutral-900">Rastrear pedido</h2>
          <button
            type="button"
            onClick={() => setIsTrackingOpen(false)}
            className="rounded-full p-1.5 text-neutral-500 hover:bg-neutral-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="relative mb-4">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-neutral-400" />
          <input
            type="text"
            placeholder="Ingresa tu código de 4 dígitos (ej. 4821)"
            value={codeInput}
            onChange={(e) => setCodeInput(e.target.value)}
            className="w-full rounded-xl border border-neutral-300 py-2 pl-9 pr-3 text-sm outline-none focus:border-rose-500"
          />
        </div>

        {!codeInput.trim() ? (
          <p className="py-6 text-center text-xs text-neutral-500">
            Escribe el código que recibiste al confirmar tu pedido.
          </p>
        ) : !found ? (
          <p className="py-6 text-center text-xs text-red-600">
            No encontramos un pedido con el código #{codeInput.trim()}.
          </p>
        ) : (
          <div className="space-y-3 rounded-2xl border border-neutral-200 bg-neutral-50 p-4 text-sm">
            <div className="flex items-center justify-between">
              <span className="font-bold text-neutral-900">Pedido #{found.code}</span>
              <span className="rounded-full bg-rose-100 px-2.5 py-0.5 text-[11px] font-bold text-rose-700">
                {PAYMENT_STATUS_LABELS[found.paymentStatus] || found.paymentStatus}
              </span>
            </div>
            <div className="text-xs text-neutral-600">
              Cliente: <strong>{found.customerName}</strong>
            </div>
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs font-semibold text-neutral-700">
                <span className="flex items-center gap-1.5">
                  <Truck className="h-4 w-4 text-rose-600" />
                  {DELIVERY_STATUS_LABELS[found.deliveryStatus] || found.deliveryStatus}
                </span>
                <span>{found.deliveryProgress || 0}%</span>
              </div>
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-neutral-200">
                <div
                  className="h-full rounded-full bg-rose-600 transition-all duration-700"
                  style={{ width: `${found.deliveryProgress || 0}%` }}
                />
              </div>
              {found.deliveryStatus === 'en_camino' && (
                <p className="text-[11px] text-neutral-500">
                  Tiempo estimado de llegada: ~{found.etaMinutes || 10} min
                </p>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};