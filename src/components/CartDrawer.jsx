import { useState } from 'react';
import {
  X,
  Trash2,
  Plus,
  Minus,
  MessageCircle,
  Mail,
  UserCheck,
  MapPin,
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import {
  BUSINESS_PHONES,
  BUSINESS_EMAILS,
  getWhatsAppLink,
  getMailtoLink,
} from '../util/contact';
import { DeliveryMapModal } from './DeliveryMapModal';

export const CartDrawer = () => {
  const {
    cart,
    isCartOpen,
    setIsCartOpen,
    removeFromCart,
    updateQuantity,
    totalUSD,
    dollarRate,
  } = useCart();

  // Primera opción = Yanina en ambos canales
  const [selectedPhone, setSelectedPhone] = useState(BUSINESS_PHONES[0]);
  const [selectedEmail, setSelectedEmail] = useState(BUSINESS_EMAILS[0]);
  const [delivery, setDelivery] = useState(null);
  const [isMapOpen, setIsMapOpen] = useState(false);

  if (!isCartOpen) return null;

  const deliveryFee = delivery ? delivery.feeUSD : 0;
  const grandTotalUSD = totalUSD + deliveryFee;
  const totalBs = (grandTotalUSD * dollarRate).toFixed(2);

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-sm">
      <div className="bg-white w-full max-w-md h-full flex flex-col shadow-2xl">
        {/* Header */}
        <div className="p-5 border-b border-dalia-blush flex items-center justify-between bg-dalia-cream">
          <h2 className="text-xl font-serif font-bold text-dalia-wine">Tu Pedido</h2>
          <button
            type="button"
            onClick={() => setIsCartOpen(false)}
            className="text-dalia-wine hover:bg-dalia-blush p-2 rounded-full transition"
            aria-label="Cerrar carrito"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Lista de productos */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {cart.length === 0 ? (
            <div className="text-center text-dalia-dark/60 py-16">
              Tu carrito está vacío. ¡Agrega una deliciosa torta!
            </div>
          ) : (
            cart.map((item) => (
              <div
                key={item.id}
                className="flex gap-3 p-3 rounded-xl border border-dalia-blush bg-dalia-cream/40"
              >
                <img
                  src={item.image}
                  alt={item.name}
                  className="w-16 h-16 rounded-lg object-cover"
                />
                <div className="flex-1">
                  <h4 className="font-semibold text-sm text-dalia-wine">{item.name}</h4>
                  <p className="text-xs text-dalia-dark/70 mb-2">
                    ${item.price.toFixed(2)} c/u
                  </p>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 bg-white border border-dalia-blush rounded-lg px-2 py-1">
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.id, -1)}
                        aria-label="Restar cantidad"
                      >
                        <Minus className="w-3 h-3 text-dalia-wine" />
                      </button>
                      <span className="text-xs font-bold">{item.quantity}</span>
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.id, 1)}
                        aria-label="Sumar cantidad"
                      >
                        <Plus className="w-3 h-3 text-dalia-wine" />
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeFromCart(item.id)}
                      className="text-red-500 hover:text-red-700 p-1"
                      aria-label="Eliminar producto"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer / Checkout */}
        {cart.length > 0 && (
          <div className="p-5 border-t border-dalia-blush bg-dalia-cream space-y-4">
            {/* Selector de ubicación para delivery */}
            <button
              type="button"
              onClick={() => setIsMapOpen(true)}
              className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-white border border-dalia-petal/50 hover:border-dalia-wine text-xs font-medium text-dalia-wine transition shadow-xs"
            >
              <span className="flex items-center gap-1.5">
                <MapPin className="w-4 h-4" />
                {delivery
                  ? `Ubicación fijada (${delivery.distanceKm} km)`
                  : 'Elegir ubicación para delivery'}
              </span>
              <span className="font-bold">
                {delivery ? `$${delivery.feeUSD.toFixed(2)}` : 'Calcular'}
              </span>
            </button>

            {/* Totales */}
            <div className="space-y-1">
              {delivery && (
                <div className="flex justify-between text-xs text-dalia-dark/70">
                  <span>Subtotal tortas + Delivery:</span>
                  <span>
                    ${totalUSD.toFixed(2)} + ${deliveryFee.toFixed(2)}
                  </span>
                </div>
              )}
              <div className="flex justify-between text-lg font-bold text-dalia-dark">
                <span>Total USD:</span>
                <span>${grandTotalUSD.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-sm text-dalia-wine font-medium">
                <span>Total Bs (Tasa {dollarRate.toFixed(2)}):</span>
                <span>Bs. {totalBs}</span>
              </div>
            </div>

            {/* Bloque WhatsApp */}
            <div className="p-3 rounded-2xl bg-white border border-dalia-blush shadow-xs space-y-2.5">
              <div className="flex items-center justify-between text-[11px] font-medium text-dalia-dark/70 px-0.5">
                <span className="flex items-center gap-1">
                  <UserCheck className="w-3.5 h-3.5 text-emerald-600" />
                  Atiende por WhatsApp
                </span>
                <div className="inline-flex rounded-lg bg-dalia-cream p-0.5 border border-dalia-blush">
                  {BUSINESS_PHONES.map((phone) => {
                    const active = selectedPhone.id === phone.id;
                    return (
                      <button
                        key={phone.id}
                        type="button"
                        onClick={() => setSelectedPhone(phone)}
                        className={`px-2.5 py-1 rounded-md text-xs font-semibold transition ${
                          active
                            ? 'bg-emerald-600 text-white shadow-xs'
                            : 'text-dalia-dark/70 hover:text-dalia-wine'
                        }`}
                      >
                        {phone.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <a
                href={getWhatsAppLink(
                  cart,
                  totalUSD,
                  dollarRate,
                  selectedPhone.number,
                  delivery
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 bg-gradient-to-r from-emerald-600 to-emerald-500 hover:from-emerald-700 hover:to-emerald-600 text-white font-semibold py-3 rounded-xl transition shadow-sm"
              >
                <MessageCircle className="w-5 h-5" />
                Pedir por WhatsApp · {selectedPhone.label}
              </a>
            </div>

            {/* Bloque Correo */}
            <div className="p-3 rounded-2xl bg-white border border-dalia-blush shadow-xs space-y-2.5">
              <div className="flex items-center justify-between text-[11px] font-medium text-dalia-dark/70 px-0.5">
                <span className="flex items-center gap-1">
                  <UserCheck className="w-3.5 h-3.5 text-dalia-wine" />
                  Atiende por Correo
                </span>
                <div className="inline-flex rounded-lg bg-dalia-cream p-0.5 border border-dalia-blush">
                  {BUSINESS_EMAILS.map((mail) => {
                    const active = selectedEmail.id === mail.id;
                    return (
                      <button
                        key={mail.id}
                        type="button"
                        onClick={() => setSelectedEmail(mail)}
                        className={`px-2.5 py-1 rounded-md text-xs font-semibold transition ${
                          active
                            ? 'bg-dalia-wine text-white shadow-xs'
                            : 'text-dalia-dark/70 hover:text-dalia-wine'
                        }`}
                      >
                        {mail.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <a
                href={getMailtoLink(
                  cart,
                  totalUSD,
                  dollarRate,
                  selectedEmail.address,
                  delivery
                )}
                className="flex items-center justify-center gap-2 bg-gradient-to-r from-dalia-wine to-dalia-berry hover:opacity-95 text-white font-semibold py-3 rounded-xl transition shadow-sm"
              >
                <Mail className="w-5 h-5" />
                Pedir por Correo · {selectedEmail.label}
              </a>
            </div>
          </div>
        )}
      </div>

      <DeliveryMapModal
        isOpen={isMapOpen}
        onClose={() => setIsMapOpen(false)}
        onConfirm={(data) => setDelivery(data)}
        initialLocation={delivery}
      />
    </div>
  );
};