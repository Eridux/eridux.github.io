import { useState } from 'react';
import {
  X,
  Trash2,
  Plus,
  Minus,
  MapPin,
  MessageCircle,
  Mail,
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useOrders } from '../context/OrdersContext';
import {
  BUSINESS_PHONES,
  BUSINESS_EMAILS,
  getWhatsAppLink,
  getMailtoLink,
} from '../util/contact';
import {
  PAGO_MOVIL_INFO,
  BINANCE_PAY_INFO,
  calculateBinanceTotal,
} from '../util/payment';
import { ContactSelector } from './ContactSelector';
import { LocationPickerModal } from './LocationPickerModal';

export const CartDrawer = ({ dollarRate }) => {
  const {
    cart,
    isCartOpen,
    setIsCartOpen,
    updateQuantity,
    removeFromCart,
    clearCart,
    totalUSD,
    hasPortionReservation,
  } = useCart();
  const { createOrder } = useOrders();

  const [customerName, setCustomerName] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('pago_movil');
  const [reference, setReference] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [delivery, setDelivery] = useState(null);
  const [isMapOpen, setIsMapOpen] = useState(false);
  const [selectedPhoneId, setSelectedPhoneId] = useState('yanina');
  const [selectedEmailId, setSelectedEmailId] = useState('yanina');
  const [saving, setSaving] = useState(false);

  if (!isCartOpen) return null;

  const effectiveMethod = hasPortionReservation ? 'reserva' : paymentMethod;
  const deliveryFee = delivery ? delivery.feeUSD : 0;
  const baseTotalUSD = totalUSD + deliveryFee;
  const { discount: binanceDiscount, finalUSD: binanceFinalUSD } =
    calculateBinanceTotal(baseTotalUSD);

  const discountUSD = effectiveMethod === 'binance' ? binanceDiscount : 0;
  const grandTotalUSD =
    effectiveMethod === 'binance' ? binanceFinalUSD : baseTotalUSD;
  const grandTotalBs = (grandTotalUSD * (dollarRate || 0)).toFixed(2);

  const selectedPhone =
    BUSINESS_PHONES.find((p) => p.id === selectedPhoneId) || BUSINESS_PHONES[0];
  const selectedEmail =
    BUSINESS_EMAILS.find((e) => e.id === selectedEmailId) || BUSINESS_EMAILS[0];

  const handleConfirm = async (channel) => {
    if (cart.length === 0) return;
    setSaving(true);
    try {
      const paymentStatus =
        effectiveMethod === 'reserva'
          ? dueDate
            ? 'fiado'
            : 'reservado'
          : 'reservado';

      const created = await createOrder({
        customerName: customerName.trim() || 'Cliente',
        items: cart,
        subtotalUSD: totalUSD,
        delivery,
        discountUSD,
        totalUSD: grandTotalUSD,
        amountPaidUSD: 0,
        paymentMethod: effectiveMethod,
        paymentStatus,
        reference: reference.trim(),
        dueDate: effectiveMethod === 'reserva' ? dueDate : '',
        hasPortionReservation,
      });

      const details = {
        orderCode: created.code,
        customerName: created.customerName,
        method: effectiveMethod,
        discountUSD,
        reference: reference.trim(),
        dueDate,
        hasPortionReservation,
      };

      const url =
        channel === 'email'
          ? getMailtoLink(
              cart,
              totalUSD,
              dollarRate || 0,
              selectedEmail.address,
              delivery,
              details
            )
          : getWhatsAppLink(
              cart,
              totalUSD,
              dollarRate || 0,
              selectedPhone.number,
              delivery,
              details
            );

      window.open(url, '_blank', 'noopener,noreferrer');
      clearCart();
      setReference('');
      setDueDate('');
      setIsCartOpen(false);
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <div className="fixed inset-0 z-40 flex justify-end bg-black/50 backdrop-blur-xs">
        <div className="flex h-full w-full max-w-md flex-col bg-white shadow-2xl">
          <div className="flex items-center justify-between border-b border-neutral-200 px-5 py-4">
            <h2 className="text-lg font-bold text-neutral-900">Tu pedido</h2>
            <button
              type="button"
              onClick={() => setIsCartOpen(false)}
              className="rounded-full p-1.5 text-neutral-500 hover:bg-neutral-100"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="flex-1 space-y-4 overflow-y-auto p-5">
            {cart.length === 0 ? (
              <p className="py-12 text-center text-sm text-neutral-500">
                Tu carrito está vacío.
              </p>
            ) : (
              <>
                <div className="space-y-2.5">
                  {cart.map((item) => (
                    <div
                      key={item.cartItemId}
                      className="flex items-center justify-between gap-3 rounded-2xl border border-neutral-200 p-3"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-sm font-bold text-neutral-900">
                          {item.name}
                        </div>
                        <div className="text-[11px] text-neutral-500">
                          {item.orderMode === 'portion'
                            ? `Porción (Reserva · ${item.sizeLabel || 'Media'})`
                            : `${item.sizeLabel || 'Media'} · ${item.diameter || ''}`}
                        </div>
                        <div className="text-xs font-semibold text-rose-700">
                          ${Number(item.price).toFixed(2)} c/u
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.cartItemId, -1)}
                          className="rounded-lg border border-neutral-200 p-1 hover:bg-neutral-100"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="w-5 text-center text-xs font-bold">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.cartItemId, 1)}
                          className="rounded-lg border border-neutral-200 p-1 hover:bg-neutral-100"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => removeFromCart(item.cartItemId)}
                          className="ml-1 rounded-lg p-1 text-red-500 hover:bg-red-50"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                <input
                  type="text"
                  placeholder="Tu nombre"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="w-full rounded-xl border border-neutral-300 px-3 py-2 text-sm outline-none focus:border-rose-500"
                />

                <button
                  type="button"
                  onClick={() => setIsMapOpen(true)}
                  className="flex w-full items-center justify-between rounded-xl border border-neutral-300 px-3 py-2.5 text-xs font-semibold text-neutral-700 hover:bg-neutral-50"
                >
                  <span className="flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-rose-600" />
                    {delivery
                      ? `Delivery: ${delivery.distanceKm} km ($${delivery.feeUSD.toFixed(2)})`
                      : 'Seleccionar ubicación de delivery'}
                  </span>
                  <span className="text-rose-600">Mapa</span>
                </button>

                {hasPortionReservation ? (
                  <div className="rounded-2xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
                    Tu pedido incluye porciones, por lo que queda en modalidad{' '}
                    <strong>Reserva</strong> hasta completar la torta entera.
                  </div>
                ) : (
                  <div className="grid grid-cols-3 gap-1.5 rounded-xl bg-neutral-100 p-1">
                    {[
                      { id: 'pago_movil', label: 'Pago Móvil' },
                      { id: 'binance', label: `Binance -${BINANCE_PAY_INFO.discountPercent}%` },
                      { id: 'reserva', label: 'Reserva/Fiado' },
                    ].map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setPaymentMethod(m.id)}
                        className={`rounded-lg py-1.5 text-[11px] font-bold transition ${
                          paymentMethod === m.id
                            ? 'bg-white text-neutral-900 shadow-xs'
                            : 'text-neutral-600'
                        }`}
                      >
                        {m.label}
                      </button>
                    ))}
                  </div>
                )}

                {effectiveMethod === 'pago_movil' && (
                  <div className="rounded-xl bg-neutral-50 p-3 text-xs text-neutral-700 space-y-0.5">
                    <div><strong>Banco:</strong> {PAGO_MOVIL_INFO.bank}</div>
                    <div><strong>Tel:</strong> {PAGO_MOVIL_INFO.phone}</div>
                    <div><strong>CI:</strong> {PAGO_MOVIL_INFO.idNumber}</div>
                  </div>
                )}

                {effectiveMethod === 'binance' && (
                  <div className="rounded-xl bg-amber-50 p-3 text-xs text-amber-900 space-y-0.5">
                    <div><strong>Pay ID:</strong> {BINANCE_PAY_INFO.payId}</div>
                    <div><strong>Correo:</strong> {BINANCE_PAY_INFO.email}</div>
                    <div><strong>Ahorras:</strong> ${binanceDiscount.toFixed(2)}</div>
                  </div>
                )}

                {effectiveMethod === 'reserva' ? (
                  <label className="block text-xs font-semibold text-neutral-600">
                    Fecha acordada de pago (opcional)
                    <input
                      type="date"
                      value={dueDate}
                      onChange={(e) => setDueDate(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-neutral-300 px-3 py-2 text-xs outline-none focus:border-rose-500"
                    />
                  </label>
                ) : (
                  <input
                    type="text"
                    placeholder="Referencia de pago (últimos dígitos)"
                    value={reference}
                    onChange={(e) => setReference(e.target.value)}
                    className="w-full rounded-xl border border-neutral-300 px-3 py-2 text-xs outline-none focus:border-rose-500"
                  />
                )}

                <ContactSelector
                  selectedPhoneId={selectedPhoneId}
                  onSelectPhoneId={setSelectedPhoneId}
                  selectedEmailId={selectedEmailId}
                  onSelectEmailId={setSelectedEmailId}
                />
              </>
            )}
          </div>

          {cart.length > 0 && (
            <div className="space-y-3 border-t border-neutral-200 p-5">
              <div className="flex items-center justify-between text-sm">
                <span className="text-neutral-600">Total final</span>
                <div className="text-right">
                  <div className="text-lg font-extrabold text-neutral-900">
                    ${grandTotalUSD.toFixed(2)}
                  </div>
                  <div className="text-xs text-neutral-500">Bs. {grandTotalBs}</div>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => handleConfirm('whatsapp')}
                  className="flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 py-2.5 text-xs font-bold text-white hover:bg-emerald-700 disabled:opacity-60"
                >
                  <MessageCircle className="h-4 w-4" />
                  WhatsApp
                </button>
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => handleConfirm('email')}
                  className="flex items-center justify-center gap-1.5 rounded-xl bg-rose-600 py-2.5 text-xs font-bold text-white hover:bg-rose-700 disabled:opacity-60"
                >
                  <Mail className="h-4 w-4" />
                  Correo
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      <LocationPickerModal
        isOpen={isMapOpen}
        onClose={() => setIsMapOpen(false)}
        onSelectLocation={setDelivery}
        initialLocation={delivery}
      />
    </>
  );
};